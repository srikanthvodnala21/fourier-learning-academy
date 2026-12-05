import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyWidget = LazyExoticComponent<ComponentType<any>>

/**
 * Every interactive visualization, loaded on demand. Lesson content refers to widgets by these ids,
 * and the content tests check that every id used in a lesson exists here.
 */
export const WIDGETS = {
  // Module 1: foundations
  'number-sets': lazy(() => import('./foundations/NumberSets')),
  'equation-solver': lazy(() => import('./foundations/EquationSolver')),
  'function-plotter': lazy(() => import('./foundations/FunctionPlotter')),
  'coordinate-plane': lazy(() => import('./foundations/CoordinatePlane')),
  'angle-radian': lazy(() => import('./foundations/AngleRadian')),
  'unit-circle': lazy(() => import('./foundations/UnitCircle')),
  'wave-params': lazy(() => import('./foundations/WaveParams')),
  'periodic-test': lazy(() => import('./foundations/PeriodicTest')),
  'complex-plane': lazy(() => import('./foundations/ComplexPlane')),
  'euler-helix': lazy(() => import('./foundations/EulerHelix')),
  'limit-explorer': lazy(() => import('./foundations/LimitExplorer')),
  'derivative-explorer': lazy(() => import('./foundations/DerivativeExplorer')),
  'integral-explorer': lazy(() => import('./foundations/IntegralExplorer')),
  'series-explorer': lazy(() => import('./foundations/SeriesExplorer')),
  'vector-dot': lazy(() => import('./foundations/VectorDot')),
  orthogonality: lazy(() => import('./foundations/Orthogonality')),
  // Module 2: signals
  'signal-types': lazy(() => import('./signals/SignalTypes')),
  'waveform-gallery': lazy(() => import('./signals/WaveformGallery')),
  wavelength: lazy(() => import('./signals/Wavelength')),
  sampling: lazy(() => import('./signals/Sampling')),
  // Modules 3–4: Fourier ideas and series
  'wave-mixer': lazy(() => import('./fourier/WaveMixer')),
  'time-freq-view': lazy(() => import('./fourier/TimeFreqView')),
  'fourier-series': lazy(() => import('./fourier/FourierSeriesBuilder')),
  'harmonic-explorer': lazy(() => import('./fourier/HarmonicExplorer')),
  'coefficient-extractor': lazy(() => import('./fourier/CoefficientExtractor')),
  epicycles: lazy(() => import('./fourier/Epicycles')),
  'even-odd': lazy(() => import('./fourier/EvenOdd')),
  parseval: lazy(() => import('./fourier/Parseval')),
  // Module 5: transform
  winding: lazy(() => import('./transform/Winding')),
  'series-to-transform': lazy(() => import('./transform/SeriesToTransform')),
  'transform-explorer': lazy(() => import('./transform/TransformExplorer')),
  'ft-properties': lazy(() => import('./transform/FtProperties')),
  convolution: lazy(() => import('./transform/Convolution')),
  // Modules 6–7: DFT and FFT
  'dft-calculator': lazy(() => import('./discrete/DftCalculator')),
  'frequency-bins': lazy(() => import('./discrete/FrequencyBins')),
  complexity: lazy(() => import('./discrete/Complexity')),
  'fft-divide': lazy(() => import('./discrete/FftDivide')),
  'bit-reversal': lazy(() => import('./discrete/BitReversal')),
  butterfly: lazy(() => import('./discrete/Butterfly')),
  // Module 8: advanced
  spectrogram: lazy(() => import('./advanced/Spectrogram')),
  windows: lazy(() => import('./advanced/Windows')),
  wavelet: lazy(() => import('./advanced/Wavelet')),
  's-plane': lazy(() => import('./advanced/SPlane')),
  'filter-lab': lazy(() => import('./advanced/FilterLab')),
  correlation: lazy(() => import('./advanced/Correlation')),
  // Module 9: applications
  'audio-synth': lazy(() => import('./applications/AudioSynth')),
  'noise-cancel': lazy(() => import('./applications/NoiseCancel')),
  'vowel-formants': lazy(() => import('./applications/VowelFormants')),
  'image-analyzer': lazy(() => import('./applications/ImageAnalyzer')),
  'jpeg-dct': lazy(() => import('./applications/JpegDct')),
  'mri-kspace': lazy(() => import('./applications/MriKspace')),
  modulation: lazy(() => import('./applications/Modulation')),
  radar: lazy(() => import('./applications/Radar')),
  vibration: lazy(() => import('./applications/Vibration')),
  'power-harmonics': lazy(() => import('./applications/PowerHarmonics')),
  'spectral-classifier': lazy(() => import('./applications/SpectralClassifier')),
  // Laboratory-only
  'audio-analyzer': lazy(() => import('./lab/AudioAnalyzer')),
} satisfies Record<string, AnyWidget>

export type WidgetId = keyof typeof WIDGETS
export const WIDGET_IDS = Object.keys(WIDGETS) as WidgetId[]
