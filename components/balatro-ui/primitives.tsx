import React, { useId, useRef, useState } from 'react';
import {
  JimboBadge,
  JimboButton,
  JimboInset,
  JimboModal,
  JimboPanel,
  JimboTextInput,
  type JimboButtonProps,
} from 'jaml-ui/ui';
import { Check, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { BAL_TONES, BalSize, BalTone } from './tokens';

export { JimboBadge as Badge };

type JimboButtonTone = NonNullable<JimboButtonProps['tone']>;

function toJimboButtonTone(tone: BalTone): JimboButtonTone {
  if (tone === 'gold') return 'orange';
  if (tone === 'slate' || tone === 'purple') return 'grey';
  return tone;
}

/* ============================================================================
 * Tooltip & TooltipProvider — Zero-dep Balatro floating tooltip
 * ============================================================================ */
export const TooltipProvider: React.FC<{ delay?: number; children: React.ReactNode }> = ({
  children,
}) => <>{children}</>;

export interface TooltipProps {
  content: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  side = 'top',
  delay = 140,
  children,
}) => {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const show = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setOpen(false);
  };

  const posClass =
    side === 'bottom'
      ? 'top-full left-1/2 -translate-x-1/2 mt-1.5'
      : side === 'left'
      ? 'right-full top-1/2 -translate-y-1/2 mr-1.5'
      : side === 'right'
      ? 'left-full top-1/2 -translate-y-1/2 ml-1.5'
      : 'bottom-full left-1/2 -translate-x-1/2 mb-1.5';

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && content != null && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-[5050] w-max max-w-[300px] rounded-[6px] border-2 border-[var(--j-border-silver)] bg-[#142023]/98 px-2.5 py-1.5 text-[12px] leading-snug text-white shadow-[0_4px_0_rgba(0,0,0,0.55)] ${posClass}`}
        >
          {content}
        </span>
      )}
    </span>
  );
};

/* ============================================================================
 * BalButton — Thin adapter over jaml-ui/ui <JimboButton>
 * ============================================================================ */
export interface BalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: BalTone;
  size?: BalSize;
  block?: boolean;
  active?: boolean;
  disabledReason?: string;
}

export const BalButton: React.FC<BalButtonProps> = ({
  tone = 'orange' as BalTone,
  size = 'md' as BalSize,
  block = false,
  active = false,
  disabled,
  disabledReason,
  className = '',
  title,
  children,
  ...rest
}: BalButtonProps) => {
  const customToneAttr =
    tone === 'gold' || tone === 'slate' || tone === 'purple' ? tone : undefined;
  return (
    <JimboButton
      tone={toJimboButtonTone(tone)}
      size={size}
      fullWidth={block}
      disabled={disabled}
      title={disabled && disabledReason ? disabledReason : title}
      data-pressed={active ? '' : undefined}
      data-bal-tone={customToneAttr}
      className={className}
      {...rest}
    >
      {children}
    </JimboButton>
  );
};

/* ============================================================================
 * BalPanel — Thin adapter over jaml-ui/ui <JimboPanel> / <JimboInset>
 * ============================================================================ */
export interface BalPanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  rightSlot?: React.ReactNode;
  variant?: 'raised' | 'inset' | 'felt';
}

export const BalPanel: React.FC<BalPanelProps> = ({
  title,
  rightSlot,
  variant = 'raised',
  className = '',
  children,
  ...rest
}) => {
  const header =
    title != null || rightSlot != null ? (
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
        {title != null && (
          <h3 className="m-0 min-w-0 text-[17px] leading-tight tracking-wide text-white [text-shadow:1px_1px_0_rgba(0,0,0,0.8)]">
            {title}
          </h3>
        )}
        {rightSlot && (
          <div className="flex flex-wrap items-center gap-1.5 max-w-full">{rightSlot}</div>
        )}
      </div>
    ) : null;

  if (variant === 'inset') {
    return (
      <JimboInset className={`w-full min-w-0 max-w-full grid gap-2 p-2.5 ${className}`} {...rest}>
        {header}
        {children}
      </JimboInset>
    );
  }

  return (
    <JimboPanel
      data-felt={variant === 'felt' ? 'true' : undefined}
      className={`w-full min-w-0 max-w-full grid gap-2.5 p-3 ${className}`}
      {...rest}
    >
      {header}
      {children}
    </JimboPanel>
  );
};

/* ============================================================================
 * BalChipCounter — Compact Balatro readout on jaml-ui/ui <JimboInset>
 * ============================================================================ */
export interface BalChipCounterProps {
  leftLabel: string;
  leftValue: string | number;
  rightLabel: string;
  rightValue: string | number;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
}

export const BalChipCounter: React.FC<BalChipCounterProps> = ({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  footerLeft,
  footerRight,
}) => (
  <JimboInset className="w-full grid gap-1.5 p-2">
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
      <div className="rounded-[6px] bg-[var(--j-blue)] border-b-[3px] border-[var(--j-blue-deep)] px-2.5 py-1.5 text-right">
        <div className="text-[11px] uppercase tracking-wider text-white/85 leading-none">
          {leftLabel}
        </div>
        <div className="text-[20px] leading-tight text-white tabular-nums [text-shadow:1px_1px_0_rgba(0,0,0,0.65)]">
          {leftValue}
        </div>
      </div>
      <span className="px-0.5 text-[20px] leading-none text-[var(--j-red)] [text-shadow:1px_1px_0_rgba(0,0,0,0.8)]">
        ×
      </span>
      <div className="rounded-[6px] bg-[var(--j-red)] border-b-[3px] border-[var(--j-red-deep)] px-2.5 py-1.5 text-left">
        <div className="text-[11px] uppercase tracking-wider text-white/85 leading-none">
          {rightLabel}
        </div>
        <div className="text-[20px] leading-tight text-white tabular-nums [text-shadow:1px_1px_0_rgba(0,0,0,0.65)]">
          {rightValue}
        </div>
      </div>
    </div>
    {(footerLeft != null || footerRight != null) && (
      <div className="flex items-center justify-between text-[13px] tabular-nums">
        <span className="text-[var(--j-text-muted)]">{footerLeft}</span>
        <span className="text-[var(--j-gold)]">{footerRight}</span>
      </div>
    )}
  </JimboInset>
);

/* ============================================================================
 * BalCycle — Balatro left/right option stepper
 * ============================================================================ */
export interface BalCycleOption<T extends string | number> {
  value: T;
  label: string;
}

export interface BalCycleProps<T extends string | number> {
  label: string;
  options: readonly BalCycleOption<T>[];
  value: T;
  onChange: (next: T) => void;
  tone?: BalTone;
  pips?: boolean;
  loop?: boolean;
  disabled?: boolean;
}

export function BalCycle<T extends string | number>({
  label,
  options,
  value,
  onChange,
  tone = 'red',
  pips = false,
  loop = true,
  disabled = false,
}: BalCycleProps<T>) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const current = options[idx] ?? options[0];

  const step = (delta: -1 | 1) => {
    if (disabled || options.length === 0) return;
    let next = idx + delta;
    if (loop) next = (next + options.length) % options.length;
    else next = Math.max(0, Math.min(options.length - 1, next));
    if (options[next]) onChange(options[next].value);
  };

  return (
    <div className="grid gap-1 w-full min-w-0">
      {label && (
        <span className="text-[13px] text-[var(--j-text-muted)] text-center [text-shadow:1px_1px_0_var(--j-text-shadow)]">
          {label}
        </span>
      )}
      <div className="grid grid-cols-[32px_minmax(0,1fr)_32px] items-center gap-1.5 w-full min-w-0">
        <BalButton
          type="button"
          tone={tone}
          size="xs"
          disabled={disabled || (!loop && idx <= 0)}
          aria-label={`Previous ${label}`}
          onClick={() => step(-1)}
        >
          <ChevronLeft size={14} />
        </BalButton>
        <div className="min-w-0 truncate rounded-[6px] border-2 border-[var(--j-border)] bg-[var(--j-surface-inset)] px-2.5 py-1.5 text-center text-[15px] text-white">
          {current?.label ?? String(value)}
        </div>
        <BalButton
          type="button"
          tone={tone}
          size="xs"
          disabled={disabled || (!loop && idx >= options.length - 1)}
          aria-label={`Next ${label}`}
          onClick={() => step(1)}
        >
          <ChevronRight size={14} />
        </BalButton>
      </div>
      {pips && options.length > 1 && (
        <div className="flex justify-center gap-1 pt-0.5">
          {options.map((o, i) => (
            <span
              key={String(o.value)}
              className={`h-1.5 w-1.5 rounded-full ${
                i === idx ? 'bg-[var(--j-gold)]' : 'bg-white/25'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * BalSelect — Native accessible select styled with jaml-ui tokens
 * ============================================================================ */
export interface BalSelectItem<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface BalSelectProps<T extends string> {
  label?: string;
  items: readonly BalSelectItem<T>[];
  value: T;
  onChange: (val: T) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function BalSelect<T extends string>({
  label,
  items,
  value,
  onChange,
  placeholder,
  disabled = false,
}: BalSelectProps<T>) {
  const id = useId();
  return (
    <div className="grid gap-1 w-full min-w-0">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] tracking-wide text-[var(--j-text-muted)] [text-shadow:1px_1px_0_var(--j-text-shadow)]"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full min-w-0 min-h-[38px] rounded-[6px] border-2 border-[var(--j-border)] bg-[var(--j-surface-inset)] px-2.5 py-1.5 text-[15px] text-white focus:outline-none focus:border-[var(--j-focus)] disabled:opacity-50"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {items.map((item) => (
          <option key={item.value} value={item.value} disabled={item.disabled} className="bg-[#182426] text-white">
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ============================================================================
 * BalSlider — Range slider styled with jaml-ui tokens
 * ============================================================================ */
export interface BalSliderProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  tone?: BalTone;
  hideValue?: boolean;
  disabled?: boolean;
}

export const BalSlider: React.FC<BalSliderProps> = ({
  label,
  value,
  onChange,
  min = 1,
  max = 100,
  step = 1,
  tone = 'red',
  hideValue = false,
  disabled = false,
}) => {
  const id = useId();
  const accent = BAL_TONES[tone]?.face ?? '#fe5f55';
  return (
    <div className="grid gap-1 w-full min-w-0">
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <label htmlFor={id} className="text-[var(--j-text-muted)]">
          {label}
        </label>
        {!hideValue && <span className="tabular-nums text-white">{value}</span>}
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ accentColor: accent }}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer disabled:opacity-50"
      />
    </div>
  );
};

/* ============================================================================
 * BalSwitch — Balatro toggle switch
 * ============================================================================ */
export interface BalSwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: BalTone;
  disabled?: boolean;
}

export const BalSwitch: React.FC<BalSwitchProps> = ({
  label,
  checked,
  onChange,
  tone = 'red',
  disabled = false,
}) => {
  const face = BAL_TONES[tone]?.face ?? '#4bc292';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className="inline-flex items-center justify-between gap-2.5 text-left disabled:opacity-50 cursor-pointer"
    >
      <span className="text-[14px] text-white">{label}</span>
      <span
        style={{ backgroundColor: checked ? face : 'var(--j-surface-inset)' }}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-[var(--j-border)] p-0.5 transition-colors"
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
};

/* ============================================================================
 * BalTabs — Balatro tab bar
 * ============================================================================ */
export interface BalTabOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

export function BalTabs<T extends string>({
  tabs,
  value,
  onChange,
  tone = 'red',
  size = 'sm',
  className = '',
  compact = false,
}: {
  tabs: readonly BalTabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  tone?: BalTone;
  size?: BalSize;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="View Tabs"
      className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-1.5'} ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === value;
        return (
          <BalButton
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            tone={isActive ? tone : 'slate'}
            size={size}
            active={isActive}
            onClick={() => onChange(tab.value)}
          >
            {tab.label}
          </BalButton>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * BalInput — Thin adapter over jaml-ui/ui <JimboTextInput>
 * ============================================================================ */
export interface BalInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
  mono?: boolean;
}

export const BalInput: React.FC<BalInputProps> = ({
  label,
  error,
  mono = false,
  className = '',
  ...rest
}) => {
  const id = useId();
  return (
    <div className="grid gap-1 w-full min-w-0">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] tracking-wide text-[var(--j-text-muted)] [text-shadow:1px_1px_0_var(--j-text-shadow)]"
        >
          {label}
        </label>
      )}
      <JimboTextInput
        id={id}
        className={`w-full min-w-0 min-h-[38px] ${mono ? 'font-mono' : ''} ${
          error ? 'border-[var(--j-red)]' : ''
        } ${className}`}
        {...rest}
      />
      {error && <span className="text-[12px] text-[var(--j-red)]">{error}</span>}
    </div>
  );
};

/* ============================================================================
 * BalTextArea — Styled with jaml-ui CSS tokens
 * ============================================================================ */
export interface BalTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string | null;
  mono?: boolean;
}

export const BalTextArea: React.FC<BalTextAreaProps> = ({
  label,
  error,
  mono = true,
  className = '',
  ...rest
}) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1 w-full min-w-0">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] tracking-wide text-[var(--j-text-muted)] [text-shadow:1px_1px_0_var(--j-text-shadow)]"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`w-full rounded-[6px] border-[3px] bg-[var(--j-surface-inset)] px-2.5 py-2 text-[13px] text-[var(--j-text)] placeholder:text-[var(--j-text-muted)]/60 focus:outline-none ${
          mono ? 'font-mono' : ''
        } ${
          error
            ? 'border-[var(--j-red)]'
            : 'border-[var(--j-border)] focus:border-[var(--j-focus)]'
        } ${className}`}
        {...rest}
      />
      {error && <span className="text-[12px] text-[var(--j-red)]">{error}</span>}
    </div>
  );
};

/* ============================================================================
 * BalSeedChip — Copy-on-click monospace seed chip
 * ============================================================================ */
export const BalSeedChip: React.FC<{
  seed: string;
  score?: number;
  onCopy?: () => void;
}> = ({ seed, score, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(seed).catch(() => {});
    setCopied(true);
    onCopy?.();
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <BalButton tone={copied ? 'green' : 'blue'} size="xs" onClick={handleCopy}>
      <span className="font-mono tracking-widest">{seed}</span>
      {typeof score === 'number' && score > 0 && (
        <span className="text-[var(--j-gold)]">+{score}</span>
      )}
      {copied ? <Check size={12} /> : <Copy size={12} />}
    </BalButton>
  );
};

/* ============================================================================
 * BalDialog — Thin adapter over jaml-ui/ui <JimboModal>
 * ============================================================================ */
export const BalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, description, children }) => (
  <JimboModal open={open} onClose={onClose} title={title}>
    {description && (
      <p className="m-0 pb-2 text-[13px] text-[var(--j-text-muted)]">{description}</p>
    )}
    {children}
  </JimboModal>
);
