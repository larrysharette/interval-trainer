---
name: Mic Tuner & Pitch Detection
overview: Add high-accuracy real-time pitch detection via Aubio YinFFT in an AudioWorklet + WASM pipeline, a standalone Tuner tab, and optional sing-to-answer mode in Ear and Interval training.
todos:
  - id: pitch-math
    content: Add lib/audio/pitch.ts — frequency↔note, cents, MIDI helpers (reuse noteToFrequency from notes.ts)
    status: completed
  - id: wasm-worklet
    content: Build AudioWorklet + Aubio WASM pitch processor in public/audio-worklets/ and public/wasm/
    status: pending
  - id: mic-manager
    content: Create MicManager + usePitchDetector hook for mic lifecycle and pitch stream
    status: pending
  - id: tuner-ui
    content: Build standalone Tuner tab with gauge, note readout, confidence, mic permission UI
    status: completed
  - id: ear-sing
    content: Add sing mode to Ear Training — match sung pitch to target note within tolerance
    status: pending
  - id: interval-sing
    content: Add sing mode to Interval Training — match sung pitch to expected second note
    status: pending
  - id: verify-tuner
    content: Manual test on Chrome/Edge + typecheck + build; document HTTPS requirement
    status: pending
isProject: false
---

# Mic Tuner & Pitch Detection — Implementation Plan

## Goal

Add microphone-based pitch detection with a guitar-tuner-style UI, using the **most accurate real-time stack** (Aubio **YinFFT** compiled to **WebAssembly**, running inside an **AudioWorklet**). Deliver all three surfaces:

1. **Standalone Tuner tab** — always-on mic + needle UI
2. **Ear Training sing mode** — sing the target note instead of clicking the grid
3. **Interval Training sing mode** — sing the second note of the interval to answer

## Why this stack (accuracy-first)

| Layer | Choice | Reason |
|-------|--------|--------|
| Pitch algorithm | Aubio **YinFFT** | Industry-standard; more robust than basic autocorrelation/YIN for voice |
| Runtime | **WebAssembly** | Near-native speed for FFT + pitch tracking |
| Thread | **AudioWorklet** | Sample-accurate, off main thread — no UI jank during analysis |
| Mic input | `getUserMedia` + `MediaStreamAudioSourceNode` | Standard browser API |

**Not chosen:** pure-JS `pitchy` (less accurate on voice), main-thread `AnalyserNode` FFT (blocks UI). **Fallback noted:** if voice accuracy is still insufficient after tuning YinFFT confidence thresholds, evaluate **CREPE** (TensorFlow.js) as a secondary offline/confirm pass — heavier, not phase 1.

```mermaid
flowchart LR
  subgraph browser [Browser]
    Mic[getUserMedia]
    Ctx[AudioContext]
    Worklet[PitchProcessor AudioWorklet]
    Wasm[Aubio YinFFT WASM]
    Main[Main thread React]
  end

  Mic --> Ctx
  Ctx --> Worklet
  Worklet --> Wasm
  Worklet -->|"postMessage frequency, confidence"| Main
  Main --> TunerUI[Tuner / Training UI]
```

---

## Current state

Existing audio in [`lib/audio/engine.ts`](lib/audio/engine.ts) handles **output** (oscillators). Mic/pitch is net-new. Tabs live in [`components/training/training-tabs.tsx`](components/training/training-tabs.tsx) — add a third **Tuner** tab. Note math exists in [`lib/audio/notes.ts`](lib/audio/notes.ts) (`noteToFrequency`, `noteToMidi`).

---

## 1. Pitch math utilities — `lib/audio/pitch.ts`

Extend existing note helpers (do not duplicate):

- `frequencyToMidi(freq)` → MIDI float (69 = A440)
- `midiToNoteName(midi)` → `{ note: NoteName, octave: number }`
- `frequencyToNote(freq)` → note name + octave + **cents** offset from nearest pitch class
- `centsFromTarget(freq, targetFreq)` → signed cents (−50..+50 for tuner needle)
- `isPitchStable(history, thresholdCents, minFrames)` — debounce helper for sing-to-answer
- `referencePitch` constant: A4 = 440 Hz (optional UI slider later)

**Tuner needle range:** −50 to +50 cents (clamp display; show "flat/sharp" labels outside).

---

## 2. WASM + AudioWorklet pitch engine

Static assets must live in [`public/`](public/) (Next.js serves them at `/`).

### Files to add

```
public/
  wasm/
    aubio.wasm              # compiled Aubio pitch module
  audio-worklets/
    pitch-processor.js      # AudioWorkletProcessor (no imports — worklet constraint)
```

### `pitch-processor.js` responsibilities

1. Receive WASM `ArrayBuffer` via `port.postMessage` during init (main thread fetches `/wasm/aubio.wasm`)
2. Instantiate Aubio **Pitch** object with **YinFFT** method:
   - `bufferSize`: 4096 (accuracy) or 2048 (lower latency) — start with **4096**
   - `hopSize`: 512
   - `sampleRate`: from `AudioContext.sampleRate`
3. In `process(inputs, outputs, parameters)`:
   - Read mono float samples from input channel
   - Feed Aubio pitch detector
   - Read `{ frequency, confidence }` — **suppress output when confidence < threshold** (~0.8 tunable)
4. `postMessage({ frequency, confidence, rms })` to main thread at ~30–60 Hz (throttle to avoid React flood)

### WASM source strategy

**Recommended:** Vendor a minimal Aubio WASM build (Emscripten) focused on pitch only, based on [aubiojs](https://github.com/qiuxiang/aubiojs) / Aubio C library. Add a `scripts/build-aubio-wasm.sh` (or documented manual step) — one-time setup.

**Alternative:** Adapt the [Toptal Rust pitch-detector AudioWorklet tutorial](https://www.toptal.com/developers/webassembly/webassembly-rust-tutorial-web-audio) if Emscripten toolchain is preferred over Aubio.

### Main-thread bridge — `lib/audio/pitch-detector.ts`

`PitchDetector` class:

- `async start()` — request mic permission, create/resume `AudioContext`, `audioWorklet.addModule('/audio-worklets/pitch-processor.js')`, fetch WASM, wire `AudioWorkletNode`, connect graph: `MediaStream → PitchNode → (optional silent destination)` 
- `stop()` — disconnect, stop tracks, close context
- `onPitch(callback)` — subscribe to `{ frequency, confidence, rms } | null`
- `setTargetFrequency(hz | null)` — for tuner comparison mode
- Handle **Safari**: `AudioContext` resume on user gesture; mono channel only

### React hook — `hooks/use-pitch-detector.ts`

- Wraps `PitchDetector` lifecycle (start on mount when enabled, stop on unmount)
- Exposes: `{ pitch, note, cents, confidence, isListening, error, startMic, stopMic }`
- **Single shared instance** via ref/context if multiple components need pitch (tuner + training) — avoid opening mic twice

---

## 3. Standalone Tuner tab

### shadcn components to install

```bash
npx shadcn@latest add switch progress alert
```

### UI — `components/tuner/`

| Component | Role |
|-----------|------|
| `tuner-section.tsx` | Full tab: mic toggle, gauge, readout |
| `tuner-gauge.tsx` | Horizontal or semicircular needle, −50..+50 cents; green zone ±10 cents |
| `pitch-readout.tsx` | Large detected note (e.g. **A4**), frequency Hz, confidence bar |
| `mic-permission-prompt.tsx` | Explains permission; "Enable microphone" button |

### Behavior

- **Free pitch mode** (default): show detected note + cents vs equal temperament (no target)
- Optional **target note selector** (dropdown of 12 notes × octaves 3–5) — needle shows cents from target
- States: `idle` | `listening` | `no_signal` | `permission_denied`
- Show confidence meter; hide needle when confidence low (silence/noise)

### Tab wiring

Update [`components/training/training-tabs.tsx`](components/training/training-tabs.tsx):

- Add `<TabsTrigger value="tuner">Tuner</TabsTrigger>`
- Mount `<TunerSection />` when active (same conditional pattern as other tabs)

---

## 4. Ear Training — sing mode

### UI changes — [`components/training/ear-training-section.tsx`](components/training/ear-training-section.tsx)

- Add input mode toggle: **Click** | **Sing** (`Switch` or `ToggleGroup`)
- When **Sing**:
  - Hide or de-emphasize answer grid (keep visible but optional for fallback)
  - Show embedded mini-tuner: target note, detected note, cents, "Hold steady…" prompt
  - Target frequency from `noteToFrequency(question.note, DEFAULT_OCTAVE)`

### Answer logic

- When detected pitch is within **±25 cents** of target for **≥400 ms** stable (use pitch history debounce) → treat as correct (same green feedback + 3s advance as click)
- Wrong attempts: optional — if user sings clearly wrong note (stable ±25 cents on a different pitch class) for 400ms, count as wrong guess (disable that note on grid if grid visible, increment wrong stats)
- **Easy mode in sing:** N/A for preview clicks — sing mode replaces grid interaction
- **Hard mode:** same tolerance, no hints

Reuse [`useTrainingGame`](hooks/use-training-game.ts) where possible — add optional `submitAnswer(answer)` / external answer callback, or parallel `useSingAnswer` hook that calls same stats/round flow.

---

## 5. Interval Training — sing mode

### Challenge

User identifies an **interval name**, but sings a **pitch**. Bridge: compare sung pitch to the **expected second note** of the current question.

### UI — [`components/training/interval-training-section.tsx`](components/training/interval-training-section.tsx)

- Same Click | Sing toggle
- Sing mode shows: "Sing the **second note** you heard"
- Mini-tuner with target = `question.second` at `question.secondOctave`

### Answer logic

- Target frequency: `noteToFrequency(question.second, question.secondOctave)`
- Match within ±25 cents for 400ms stable → correct (same as ear)
- Optional wrong detection: stable pitch matching a different interval's second note from same root → wrong (narrow grid buttons accordingly)

Melodic vs harmonic playback unchanged for question audio.

---

## 6. Shared sing infrastructure

### `hooks/use-sing-answer.ts`

Parameters: `{ targetFrequency, enabled, onCorrect, onWrong?, toleranceCents, holdMs }`

- Subscribes to `usePitchDetector`
- Tracks pitch history ring buffer
- Fires `onCorrect` when stable + in tune
- Returns `{ detectedNote, cents, confidence, isStable }` for UI

### Context — `components/tuner/pitch-detector-provider.tsx`

Optional React context so Tuner tab and Training tabs **share one mic stream** when switching tabs (stop/restart cleanly on tab change if simpler for v1).

**v1 recommendation:** Stop mic when leaving Tuner/training sing tab; restart on enter — simpler permission UX.

---

## 7. Next.js / deployment notes

- Mic requires **HTTPS** in production (Vercel provides this automatically)
- `AudioWorklet` module URL: `/audio-worklets/pitch-processor.js` — no bundler processing
- WASM MIME type served correctly from `public/wasm/`
- All pitch/tuner components: `"use client"`
- No SSR for mic APIs — gate render until `typeof window !== 'undefined'` or user clicks "Enable mic"

---

## 8. File tree (new)

```
public/
  wasm/aubio.wasm
  audio-worklets/pitch-processor.js

lib/audio/
  pitch.ts
  pitch-detector.ts
  mic-manager.ts

hooks/
  use-pitch-detector.ts
  use-sing-answer.ts

components/
  tuner/
    tuner-section.tsx
    tuner-gauge.tsx
    pitch-readout.tsx
    mic-permission-prompt.tsx
  training/
    sing-mode-toggle.tsx
    sing-tuner-panel.tsx

scripts/
  build-aubio-wasm.sh       # optional one-time WASM build docs
```

---

## 9. Implementation order

1. **pitch.ts** — math only, unit-testable
2. **WASM + worklet + PitchDetector** — verify in browser console / minimal test page
3. **Tuner tab** — validate accuracy with voice before training integration
4. **Ear sing mode** — simpler single-target matching
5. **Interval sing mode** — second-note target matching
6. **Polish** — confidence tuning, mobile Safari pass, error states

---

## 10. Verification

1. Tuner tab: enable mic, sing C4 reference — readout shows **C4**, cents near 0
2. Target mode: set target **G4**, sing G — needle centers green
3. Ear sing: random note plays, sing it — auto-advances on match
4. Interval sing: hear root + second, sing second note — correct interval registered
5. Tab switch: mic stops/starts without duplicate streams
6. `npm run typecheck && npm run build`
7. Test Chrome + Edge desktop; spot-check mobile Safari

---

## Key tuning parameters (adjust during testing)

| Parameter | Initial value |
|-----------|---------------|
| YinFFT buffer size | 4096 |
| Confidence threshold | 0.75–0.85 |
| In-tune tolerance | ±25 cents |
| Stable hold time | 400 ms |
| Pitch message throttle | ~30 fps to React |
