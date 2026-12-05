# Project plan and architecture

## Goals

1. Take a learner with no mathematical background to the point where they understand Fourier series, the Fourier transform, the DFT, the FFT, advanced spectral analysis and real-world uses.
2. Teach mainly through things the learner can see and change. Every lesson has at least one live, mathematically correct visualization.
3. Ship as a static site (no server, no login) that runs well on phones, tablets and desktops and deploys to GitHub Pages.

## Teaching model

Every lesson follows the same 13-step structure, rendered by one `LessonView` component:

| # | Step | Lesson field |
|---|------|--------------|
| 1 | What is this concept? | `what` |
| 2 | Why do we need it? | `why` |
| 3 | Real-world analogy | `analogy` |
| 4 | Visual explanation (animated widget) | `visual` |
| 5 | Animated mathematical explanation (step-by-step reveal) | `derivation` |
| 6 | Formula | `formulas` |
| 7 | Every symbol explained | `symbols` |
| 8 | Step-by-step numerical example | `example` |
| 9 | Interactive experiment (widget + tasks) | `experiment` |
| 10 | Common mistakes | `mistakes` |
| 11 | Practical applications | `applications` |
| 12 | Knowledge check (quiz) | `quiz` |
| 13 | Summary | `summary` |

Module 9 (applications) uses a variant of this structure: the problem, why Fourier helps, how it works, a live demonstration and where it is used in industry.

## Folder structure

```
src/
  math/          Pure, framework-free numerics. Unit-tested with Vitest.
    complex.ts       complex arithmetic
    signals.ts       waveforms (sine, square, triangle, sawtooth, pulses, chirps)
    fourierSeries.ts analytic and numerical Fourier-series coefficients, partial sums
    dft.ts           direct DFT / IDFT, with step-by-step term breakdowns
    fft.ts           iterative radix-2 Cooley-Tukey FFT, bit reversal, butterfly trace
    fft2d.ts         2-D FFT for images, fftshift
    windows.ts       rectangular, Hann, Hamming, Blackman windows
    stft.ts          short-time Fourier transform (spectrogram)
    wavelets.ts      Haar DWT, Morlet continuous wavelet transform
    filters.ts       ideal frequency-domain filters, convolution, correlation
    dct.ts           8x8 DCT used by the JPEG demonstration
  content/       Course text and quizzes, kept separate from UI.
    catalog.ts       light metadata for all modules and lessons (used by nav and search)
    module1..9.ts    full lesson bodies, loaded lazily per module
    assessment.ts    final assessment questions
  widgets/       Interactive visualizations. Each is lazily loaded through a registry.
  components/    Layout (sidebar, top bar, search), UI kit, Plot, lesson renderer, quiz.
  pages/         Home, module, lesson, lab, progress, assessment.
  store/         Progress persistence in localStorage (useSyncExternalStore).
  hooks/         Animation frame, canvas sizing, theme colours.
```

## Key decisions

- **React + TypeScript + Vite**, **Tailwind CSS v4**, **Motion** for UI transitions, **KaTeX** for formulas, **Three.js** for the one place 3-D helps (the complex-exponential helix), Web Audio API and Canvas for audio and images.
- **Plotting is a small custom Canvas component, not D3 or Plotly.** The widgets redraw up to 60 times a second while animating. A Canvas plot with wheel and pinch zoom, drag to pan and a reset button costs a few kilobytes and stays fast. Plotly would add about 3 MB.
- **Hash routing** (`/#/learn/...`) so GitHub Pages serves every route without server rewrites.
- **Code splitting:** each module's lesson text and each widget is a separate chunk. Navigation and search use only `catalog.ts`.
- **Math is separate from the UI.** Widgets call `src/math`, and those functions have tests that check them against closed forms (for example, the FFT matches the direct DFT, Parseval holds, and the square-wave coefficients equal 4/(πn)).
- **Content checks run as tests.** Every TeX string must render in KaTeX, every quiz answer index must be valid, every widget id must exist in the registry, and every lesson in the catalog must have a body.

## Progress model

`localStorage['fla-progress-v1']` holds the completed lessons, the best quiz score per lesson, the final-assessment score and the last lesson visited. A lesson counts as complete when the learner passes its knowledge check (at least 2/3 correct) or marks it complete by hand. Module progress is the share of its lessons that are complete.

## Delivery plan

1. Scaffold the app, theme, layout, routing, progress store and search.
2. Write the math library and its tests.
3. Build the Plot component and the widget library.
4. Write the curriculum content for all nine modules plus the final assessment.
5. Build the Laboratory: wave generator, Fourier-series simulator, transform explorer, DFT/FFT playground, audio analyzer and image analyzer.
6. Run quality checks: type-check, unit and content tests, production build, and a headless-browser pass over every route watching for console errors.
7. Write the README and GitHub Pages deployment instructions.
