import type { WidgetId } from '../widgets/registry'

export interface LabTool {
  id: string
  title: string
  description: string
  keywords: string
  widgets: { id: WidgetId; props?: Record<string, unknown> }[]
}

export const LAB_TOOLS: LabTool[] = [
  { id: 'wave-generator', title: 'Wave Generator', description: 'Generate sine, cosine, square, triangle and sawtooth waves; adjust amplitude, frequency and phase; combine several and listen.', keywords: 'waves mixer combine sine cosine square triangle sawtooth amplitude frequency phase', widgets: [{ id: 'wave-mixer', props: { allowTypes: true, title: 'Wave generator: combine any waveforms' } }, { id: 'waveform-gallery' }] },
  { id: 'fourier-series', title: 'Fourier Series Simulator', description: 'Choose a waveform, add or remove harmonics and watch the reconstruction converge in real time.', keywords: 'fourier series harmonics reconstruction gibbs epicycles', widgets: [{ id: 'fourier-series', props: { maxN: 100 } }, { id: 'harmonic-explorer' }, { id: 'epicycles' }] },
  { id: 'transform-explorer', title: 'Fourier Transform Explorer', description: 'Generate pulses, tones, chirps and decays; see time domain and frequency domain update as you change parameters.', keywords: 'fourier transform spectrum magnitude phase time frequency', widgets: [{ id: 'transform-explorer', props: { phase: true, showEnergy: true } }, { id: 'winding' }] },
  { id: 'dft-fft', title: 'DFT & FFT Playground', description: 'Enter your own samples, compute the DFT step by step, and run the FFT butterfly by butterfly.', keywords: 'dft fft butterfly calculator samples bins twiddle bit reversal', widgets: [{ id: 'dft-calculator' }, { id: 'butterfly' }, { id: 'complexity' }] },
  { id: 'audio', title: 'Audio Fourier Analyzer', description: 'Upload a sound: play it, see its waveform, spectrum and spectrogram, select a frequency range and find the dominant frequencies.', keywords: 'audio upload sound music spectrum spectrogram microphone analyzer', widgets: [{ id: 'audio-analyzer' }, { id: 'audio-synth' }] },
  { id: 'image', title: 'Image Frequency Analyzer', description: 'Upload an image: see its 2-D Fourier spectrum, filter low or high spatial frequencies and reconstruct it.', keywords: 'image upload 2d fft spatial frequency filter blur edges jpeg', widgets: [{ id: 'image-analyzer' }, { id: 'jpeg-dct' }] },
]
