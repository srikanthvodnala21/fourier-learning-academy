# Interactive Fourier Learning Academy

An animation-first, fully interactive course that takes a complete beginner from *“what is a number?”* to Fourier series, the Fourier transform, the DFT, the FFT and the ways they power audio, images, medical imaging, wireless communication and radar.

Every idea is something you can **see, drag and change**. Formulas build up step by step, every symbol is explained, and every lesson ends with an experiment and a knowledge check. It runs entirely in the browser. There are no accounts or servers, and your progress stays on your own device.

![Home page](docs/screenshots/home-dark.png)

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Project architecture](#project-architecture)
- [Course modules](#course-modules)
- [Quality checks](#quality-checks)
- [Deploying to GitHub Pages](#deploying-to-github-pages)
- [Contributing](#contributing)
- [Future enhancements](#future-enhancements)
- [License](#license)

---

## Features

### A complete course: 9 modules, 86 lessons
Each standard lesson follows the same 13-step path, and a sticky “lesson path” shows where you are:

1. **What is it?**: a plain-language definition
2. **Why do we need it?**: the motivation
3. **Real-world analogy**
4. **See it**: an interactive visualization
5. **The maths, step by step**: an animated derivation you can play, step through or reveal in full
6. **The formula**, typeset with KaTeX
7. **Every symbol explained**
8. **Worked numerical example**
9. **Experiment**: guided tasks with the live widget
10. **Common mistakes**
11. **Where it is used**
12. **Knowledge check**: a quiz with an explanation for every answer
13. **Summary**

The applications module uses a case-study layout: introduction, live demo, worked cases, key formulas and a quiz.

### 57 live visualizations
These include the unit circle, Euler’s formula as a circle, power series and 3-D helix, and a Fourier series builder with the Gibbs phenomenon. You can draw your own shape and redraw it with epicycles, or watch the winding machine wrap a signal around a circle. There are also an FT explorer with magnitude and phase, sampling and aliasing, window functions and leakage, and a step-by-step FFT butterfly checked against a direct DFT. The advanced and applications modules add spectrograms, wavelets, the s-plane, filters, correlation and radar, OFDM, MRI k-space and JPEG DCT compression.

### Interactive laboratory
| Tool | What you can do |
|---|---|
| Wave generator | Mix sine, square, triangle and sawtooth waves; compare waveform shapes |
| Fourier series simulator | Up to 100 harmonics, a harmonic explorer and epicycles |
| Fourier transform explorer | Magnitude, phase and energy for many signals; the winding machine |
| DFT & FFT playground | Edit samples and see every DFT bin; step through butterflies; time O(N²) against O(N log N) |
| Audio Fourier analyzer | **Upload your own audio** (WAV, MP3, OGG, FLAC, M4A): waveform, live spectrum, spectrogram, frequency range selection, dominant frequencies with note names |
| Image frequency analyzer | **Upload your own image**: 2-D spectrum, low-, high- and band-pass filters, click a frequency to see its pattern, JPEG-style DCT compression |

Uploads are processed locally and never leave the device. Wrong file types, corrupt files, very large files and very long clips each produce a clear, friendly error message.

### Quizzes and assessment
- Multiple-choice and numeric questions (numeric answers accept a sensible tolerance)
- Instant feedback with an explanation, the correct answer and a “try again” option
- A module quiz with 10 questions drawn from that module’s lessons
- A module review page that collects every lesson summary
- A 30-question final assessment across the whole course

### Progress tracking (no login)
Completed lessons, best quiz scores, the last lesson visited and assessment results are saved in `localStorage`. A progress ring in the header, per-module counts in the sidebar and a progress page with a reset option show where you stand.

### Interface
- Dark and light themes. The first visit follows the system setting, and your choice is remembered.
- Responsive layout. On desktop the sidebar sticks and a lesson-path panel sits on the right; on mobile they become a drawer and a compact header.
- **Search** across lessons, topics and lab tools. Open it with `⌘K` / `Ctrl+K` or `/` and navigate with the arrow keys.
- Zoom and pan on graphs, using the buttons, the mouse wheel or drag.
- Smooth page and section transitions, plus a reduced-motion mode that respects the system setting.
- Lazy loading: course content, each page and every widget load on demand, and pages are prefetched while the browser is idle.
- Accessibility: a skip link, keyboard-operable controls, ARIA labels, `role="alert"` errors, visible focus rings and colour-safe palettes.
- Error boundaries around every widget, so one failing visualization never blanks the page. There is a friendly 404 page and no empty pages.

---

## Screenshots

| | |
|---|---|
| ![Home, light theme](docs/screenshots/home-light.png) **Home, light theme** | ![Unit circle lesson](docs/screenshots/lesson-unit-circle.png) **Lesson: the unit circle draws sine and cosine** |
| ![Fourier series and Gibbs](docs/screenshots/fourier-series-gibbs.png) **Fourier series builder and the Gibbs overshoot** | ![Derivation stepper](docs/screenshots/derivation-stepper.png) **Step-by-step derivation** |
| ![FFT butterfly](docs/screenshots/fft-butterfly.png) **FFT butterflies with twiddle factors** | ![Spectrogram](docs/screenshots/spectrogram.png) **STFT spectrogram and the time–frequency trade-off** |
| ![Audio analyzer](docs/screenshots/audio-analyzer.png) **Audio analyzer with an uploaded file** | ![Image analyzer](docs/screenshots/image-analyzer.png) **Image frequency analyzer** |
| ![Quiz](docs/screenshots/quiz.png) **Knowledge check with explanations** | ![Mobile](docs/screenshots/mobile-lesson.png) **Mobile layout** |

---

## Technology stack

| Area | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 with CSS-variable design tokens for both themes |
| Animation | Motion (`motion/react`), `requestAnimationFrame` canvases |
| Maths typesetting | KaTeX |
| 3-D | three.js (loaded only for the 3-D helix) |
| Icons | lucide-react |
| Routing | React Router (hash router, so it works on GitHub Pages without rewrites) |
| Tests | Vitest |

All signal processing (FFT, 2-D FFT, DCT, STFT, wavelets, windows, filters, numerical Fourier transforms) is implemented from scratch in `src/math` and covered by unit tests. No DSP library is used.

---

## Getting started

Requirements: **Node.js 20.19+ or 22.12+** and npm.

```bash
# install dependencies
npm install

# start the development server (http://localhost:5173)
npm run dev

# type-check and run the tests
npm run typecheck
npm test

# production build (outputs to dist/)
npm run build

# preview the production build locally (http://localhost:4173)
npm run preview
```

---

## Project architecture

```
src/
├── App.tsx                 routes; code-split pages with idle-time prefetch
├── main.tsx                entry point
├── index.css               Tailwind setup, theme tokens, lesson typography
├── components/
│   ├── layout/             AppLayout, Sidebar, SearchDialog (+ search index), Logo, ProgressRing
│   ├── lesson/             LessonView (13-step lesson & application layouts), Quiz, Stepper
│   └── ui/                 Plot (zoom/pan canvas plots), controls, TeX, RichText, WidgetFrame
├── content/
│   ├── catalog.ts          modules and lesson metadata (titles, levels, prerequisites)
│   ├── types.ts            LessonBody / ApplicationBody / Question types
│   ├── module1-…9-*.ts     lesson bodies, one lazily loaded chunk per module
│   ├── assessment.ts       final assessment questions
│   └── content.test.ts     validates every lesson, formula, quiz and widget reference
├── math/                   FFT, DFT, 2-D FFT, DCT, STFT, wavelets, windows, filters, series… (+ tests)
├── widgets/                57 interactive visualizations, grouped by module, lazily loaded via registry.ts
├── pages/                  Home, ModulePage, LessonPage, LabPage, ProgressPage, AssessmentPage, NotFound
├── store/progress.ts       localStorage progress store (useSyncExternalStore)
├── hooks/                  theme, animation clock, reduced-motion, canvas helpers
└── lib/                    audio decoding and image loading with validation
```

**Content and code are kept apart.** Lessons are typed data (`LessonBody`) that refer to widgets by id. `LessonView` renders any lesson into the 13-step layout. Adding a lesson means adding a catalog entry and a body, and the content tests then check it automatically.

**Performance.** The home page loads first. Each other page, each module’s content and each widget is a separate chunk. Canvases pause when they are off screen, and heavy computations such as the spectrogram, 2-D FFT and DCT are memoised.

**Content validation** (`src/content/content.test.ts`) renders every formula with KaTeX in strict mode. It also checks for unbalanced `$` delimiters, validates every quiz answer and explanation, confirms every widget id exists, and checks that every catalog lesson has a body.

---

## Course modules

| # | Module | Lessons | Highlights |
|---|---|---|---|
| 1 | Mathematical Foundations | 19 | numbers, algebra, functions, graphs, trigonometry, unit circle, complex numbers, Euler’s formula, calculus, series, vectors, orthogonality |
| 2 | Understanding Waves and Signals | 9 | analog/digital signals, periodic signals, sine and classic waveforms, amplitude/frequency/phase, wavelength, sampling, Nyquist, aliasing |
| 3 | Introduction to Fourier Mathematics | 5 | what Fourier analysis is, decomposition into frequencies, time vs frequency domain, superposition, orthogonality of sines |
| 4 | Fourier Series | 11 | coefficients and their derivation, square/triangle/sawtooth, even/odd, complex form, Gibbs, Parseval, epicycles |
| 5 | Fourier Transform | 10 | from series to transform, forward and inverse transform, magnitude and phase, time–frequency relationship, linearity, shifting, scaling, symmetry, convolution theorem, Parseval and energy |
| 6 | Discrete Fourier Transform | 6 | why the DFT, its definition, a step-by-step calculation, frequency bins, the inverse DFT, uses and limitations |
| 7 | Fast Fourier Transform | 6 | what the FFT is, O(N²) vs O(N log N), radix-2 Cooley–Tukey, bit reversal, butterflies and twiddle factors, inverse FFT in practice |
| 8 | Advanced Fourier Concepts | 9 | STFT and spectrograms, windows, leakage and resolution, zero padding, wavelets, Fourier vs wavelets, Laplace and Z-transforms, convolution and correlation, filtering |
| 9 | Real-World Applications | 11 | audio and music visualization, noise cancellation, speech recognition, image processing, JPEG, MRI, wireless/OFDM, radar, seismology and vibration, power systems, DSP and machine learning |

---

## Quality checks

```bash
npm run typecheck   # TypeScript, strict mode
npm test            # maths, content and quiz validation
npm run build       # production build
```

The release was also checked in a real browser:
- every route (107 in total, including lab tools and unknown URLs) was visited and showed no console errors, KaTeX errors or widget crashes
- valid and invalid audio and image uploads were tried
- quiz scoring and the persistence of progress across a reload were checked, along with theme persistence and keyboard search
- the FFT butterfly result was compared with a direct DFT (difference below 1e-14)
- a 375 px mobile viewport was checked for horizontal overflow

---

## Deploying to GitHub Pages

The app is fully static. `vite.config.ts` uses a relative `base: './'` and the router uses hash URLs (`/#/learn/...`), so it works from any repository sub-path with no extra configuration.

**Option A: GitHub Actions (recommended).** This repository includes `.github/workflows/deploy.yml`, which tests, builds and publishes `dist/` on every push to `main`.
1. Push the repository to GitHub.
2. Go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main`, or run the workflow manually from the **Actions** tab. The site appears at `https://<user>.github.io/<repository>/`.

**Option B: from your machine.**
```bash
npm run deploy      # builds, then publishes dist/ to the gh-pages branch
```
Then set **Settings → Pages → Source** to **Deploy from a branch** and choose `gh-pages` / root.

---

## Contributing

Contributions are welcome: new lessons, visualizations, quiz questions, translations, fixes.

1. Fork the repository and create a branch: `git checkout -b feature/my-change`.
2. `npm install`, then `npm run dev`.
3. Make your change:
   - **New lesson:** add metadata to `src/content/catalog.ts` and a `LessonBody` to the matching `src/content/moduleN-*.ts` file.
   - **New visualization:** add a component under `src/widgets/<area>/` and register its id in `src/widgets/registry.ts`. Use `WidgetFrame`, the shared controls and the theme palette so it fits both themes.
   - **Maths code:** add unit tests next to it in `src/math`.
4. Run `npm run typecheck && npm test && npm run build`. The content tests catch broken formulas, bad quiz answers and unknown widget ids.
5. Open a pull request that describes the change, with a screenshot for visual changes.

Guidelines: keep explanations beginner-friendly and accurate, explain every symbol you introduce, respect `prefers-reduced-motion`, keep controls keyboard-accessible, and never send user files anywhere.

---

## Future enhancements

- Microphone input for the audio analyzer (live spectrum)
- Exportable certificates and progress backup/restore as a file
- More languages for the course text
- Spaced-repetition review of missed quiz questions
- An offline-ready Progressive Web App
- More lab tools: a filter designer with frequency-response editing and a 2-D convolution playground
- Teacher mode with shareable lesson links that open a widget in a given state

---

## License

[MIT](LICENSE)
