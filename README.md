# JackOS (JimboOS)

Balatro-themed desktop workspace featuring **JAML Search** (Monaco JAML editor, browser WASM SIMD seed search, and cooperative Search Party rooms) and **Wee Joker** AI assistant.

## Architecture

- **UI & Design System**: [`jaml-ui@^10.1.0`](https://www.npmjs.com/package/jaml-ui) (`Jimbo*` CSS-grid primitives, `m6x11plus` pixel font, WebGL Balatro felt shader, card/joker/voucher/tag/blind sprite sheets).
- **Seed Engine**: [`motely-wasm@^33.0.0`](https://www.npmjs.com/package/motely-wasm) (`JamlConfigLoader`, `MotelyJamlyzer`, browser SIMD search workers, and engine-derived JAML schema).
- **Cooperative Search Party**: Connects outbound over WebSocket (`PartySocket` → `wss://seedfinder.app/parties/main/<room>`) to lease seed batches and stream live top-scored finds alongside native `Motely.Party join` workers.
- **Server (`server.ts`)**: Express + Vite/static host providing Satori/`@resvg/resvg-wasm` Open Graph seed preview cards (`/api/og/seed`) and server-side Gemini endpoints.

## Commands

```bash
npm install
npm run dev      # Express + Vite dev server
npm run lint     # tsc --noEmit
npm run build    # Production Vite bundle -> dist/
npm start        # Run production server.ts
```
