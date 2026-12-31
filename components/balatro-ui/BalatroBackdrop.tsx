import React, { useEffect, useRef } from 'react';
import { BACKDROP_PRESETS, BackdropPreset, parseColorToRgb01 } from './tokens';

export interface BalatroBackdropProps {
  preset?: BackdropPreset;
  primary?: string | [number, number, number];
  secondary?: string | [number, number, number];
  dark?: string | [number, number, number];
  speed?: number;
  spinAmount?: number;
  pixelFilter?: number;
  contrast?: number;
  lighting?: number;
  transitionMs?: number;
  reducedMotion?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const VS_SOURCE = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FS_SOURCE = `
  precision mediump float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;
  uniform float u_spinAmount;
  uniform float u_pixelFilter;
  uniform float u_contrast;
  uniform float u_lighting;

  const float SPIN_ROTATION = -2.0;

  void main() {
    vec2 screenSize = u_resolution;
    float lenScreen = max(1.0, length(screenSize.xy));
    float pixel_size = lenScreen / max(64.0, u_pixelFilter);
    vec2 uv = (floor(gl_FragCoord.xy * (1.0 / pixel_size)) * pixel_size - 0.5 * screenSize.xy) / lenScreen;
    float uv_len = length(uv);

    float rot = (SPIN_ROTATION * 0.2) + 302.2;
    float new_pixel_angle = atan(uv.y, uv.x) + rot - 20.0 * (u_spinAmount * uv_len + (1.0 - u_spinAmount));

    vec2 mid = (screenSize.xy / lenScreen) / 2.0;
    uv = (vec2((uv_len * cos(new_pixel_angle) + mid.x), (uv_len * sin(new_pixel_angle) + mid.y)) - mid);

    uv *= 30.0;
    float speed = u_time;
    vec2 uv2 = vec2(uv.x, uv.y);

    for (int i = 0; i < 5; i++) {
      uv2 += sin(max(uv.x, uv.y)) + uv;
      uv += 0.5 * vec2(cos(5.1123314 + 0.353 * uv2.y + speed * 0.131121), sin(uv2.x - 0.113 * speed));
      uv -= 1.0 * cos(uv.x + uv.y) - 1.0 * sin(uv.x * 0.711 - uv.y);
    }

    float contrast_mod = (0.25 * u_contrast + 0.5 * u_spinAmount + 1.2);
    float paint_res = min(2.0, max(0.0, length(uv) * 0.035 * contrast_mod));
    float c1p = max(0.0, 1.0 - contrast_mod * abs(1.0 - paint_res));
    float c2p = max(0.0, 1.0 - contrast_mod * abs(paint_res));
    float c3p = 1.0 - min(1.0, c1p + c2p);
    float light = (u_lighting - 0.2) * max(c1p * 5.0 - 4.0, 0.0) + u_lighting * max(c2p * 5.0 - 4.0, 0.0);

    vec4 col1 = vec4(u_c1, 1.0);
    vec4 col2 = vec4(u_c2, 1.0);
    vec4 col3 = vec4(u_c3, 1.0);
    gl_FragColor = (0.3 / u_contrast) * col1 + (1.0 - 0.3 / u_contrast) * (col1 * c1p + col2 * c2p + vec4(c3p * col3.rgb, c3p)) + light;
  }
`;

function lerp3(
  cur: [number, number, number],
  tgt: [number, number, number],
  alpha: number,
): [number, number, number] {
  return [
    cur[0] + (tgt[0] - cur[0]) * alpha,
    cur[1] + (tgt[1] - cur[1]) * alpha,
    cur[2] + (tgt[2] - cur[2]) * alpha,
  ];
}

/**
 * Balatro WebGL CRT/spin background (matching jaml-ui JimboBackground shader)
 * with preset palette transitions and smooth GPU easing.
 */
export const BalatroBackdrop: React.FC<BalatroBackdropProps> = ({
  preset = 'menu',
  primary,
  secondary,
  dark,
  speed = 0.85,
  spinAmount = 0.32,
  pixelFilter = 250,
  contrast = 4.2,
  lighting = 0.42,
  transitionMs = 800,
  reducedMotion = false,
  className = '',
  style,
}) => {
  const pal = BACKDROP_PRESETS[preset];
  const targetRef = useRef({
    c1: parseColorToRgb01(primary, pal.primary),
    c2: parseColorToRgb01(secondary, pal.secondary),
    c3: parseColorToRgb01(dark, pal.dark),
    speed: reducedMotion ? 0 : speed,
    spinAmount,
    pixelFilter,
    contrast,
    lighting,
    transitionMs,
  });
  targetRef.current = {
    c1: parseColorToRgb01(primary, pal.primary),
    c2: parseColorToRgb01(secondary, pal.secondary),
    c3: parseColorToRgb01(dark, pal.dark),
    speed: reducedMotion ? 0 : speed,
    spinAmount,
    pixelFilter,
    contrast,
    lighting,
    transitionMs,
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VS_SOURCE);
    const fs = compile(gl.FRAGMENT_SHADER, FS_SOURCE);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(prog, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uC1 = gl.getUniformLocation(prog, 'u_c1');
    const uC2 = gl.getUniformLocation(prog, 'u_c2');
    const uC3 = gl.getUniformLocation(prog, 'u_c3');
    const uSpin = gl.getUniformLocation(prog, 'u_spinAmount');
    const uPix = gl.getUniformLocation(prog, 'u_pixelFilter');
    const uCon = gl.getUniformLocation(prog, 'u_contrast');
    const uLight = gl.getUniformLocation(prog, 'u_lighting');

    let curC1 = targetRef.current.c1;
    let curC2 = targetRef.current.c2;
    let curC3 = targetRef.current.c3;
    let phase = 0;
    let lastNow = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const t = targetRef.current;
      const tau = Math.max(0.02, t.transitionMs / 1000 / 3);
      const alpha = 1 - Math.exp(-dt / tau);
      curC1 = lerp3(curC1, t.c1, alpha);
      curC2 = lerp3(curC2, t.c2, alpha);
      curC3 = lerp3(curC3, t.c3, alpha);
      phase += dt * t.speed * 4.5;

      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }

      gl.uniform1f(uTime, phase);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform3fv(uC1, curC1);
      gl.uniform3fv(uC2, curC2);
      gl.uniform3fv(uC3, curC3);
      gl.uniform1f(uSpin, t.spinAmount);
      gl.uniform1f(uPix, t.pixelFilter * 3);
      gl.uniform1f(uCon, t.contrast);
      gl.uniform1f(uLight, t.lighting);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (buf) gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full block ${className}`}
      style={style}
    />
  );
};
