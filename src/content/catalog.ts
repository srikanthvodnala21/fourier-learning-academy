import type { LessonMeta, ModuleMeta } from './types'

/**
 * Lightweight metadata for every module and lesson. Navigation, search and progress
 * use only this file; the full lesson text is loaded lazily per module.
 */
export const MODULES: ModuleMeta[] = [
  {
    id: 'foundations',
    number: 1,
    title: 'Mathematical Foundations',
    tagline: 'Every piece of maths you need, from the very first step',
    description:
      'Numbers, algebra, graphs, trigonometry, complex numbers, Euler’s formula, calculus, series and vectors, each one taught visually and only as deep as Fourier analysis needs.',
    color: 'c1',
    lessons: [
      { id: 'what-is-math', title: 'What Is Mathematics? Numbers and Number Systems', level: 'beginner', minutes: 8, topics: ['What is mathematics?', 'Numbers and number systems'], blurb: 'Mathematics as the language of patterns, and the family of numbers from counting numbers to real numbers.' },
      { id: 'variables-algebra', title: 'Variables, Constants and Algebra', level: 'beginner', minutes: 9, topics: ['Variables and constants', 'Algebra fundamentals'], blurb: 'Letters that stand for numbers, and the balancing rules that let us solve for them.', prerequisites: ['what-is-math'] },
      { id: 'equations-functions', title: 'Equations and Functions', level: 'beginner', minutes: 9, topics: ['Equations and functions'], blurb: 'A function is a machine: one input in, exactly one output out.', prerequisites: ['variables-algebra'] },
      { id: 'coordinates-graphs', title: 'Coordinate Systems, the Cartesian Plane and Graphs', level: 'beginner', minutes: 9, topics: ['Coordinate systems', 'Cartesian coordinates', 'Graphs and plotting'], blurb: 'Turn numbers into positions and functions into pictures.', prerequisites: ['equations-functions'] },
      { id: 'linear-nonlinear', title: 'Linear and Nonlinear Functions', level: 'beginner', minutes: 8, topics: ['Linear and nonlinear functions'], blurb: 'Straight lines, curves, and why “linear” matters so much for Fourier analysis.', prerequisites: ['coordinates-graphs'] },
      { id: 'angles-radians', title: 'Trigonometry Basics: Angles and Radians', level: 'beginner', minutes: 9, topics: ['Trigonometry fundamentals', 'Angles and radians'], blurb: 'Measuring turns, and why mathematicians measure angles by arc length.', prerequisites: ['coordinates-graphs'] },
      { id: 'unit-circle', title: 'The Unit Circle, Sine and Cosine', level: 'beginner', minutes: 11, topics: ['Sine and cosine', 'Unit circle'], blurb: 'A point going round a circle draws the two most important curves in this course.', prerequisites: ['angles-radians'] },
      { id: 'tangent', title: 'Tangent', level: 'beginner', minutes: 7, topics: ['Tangent'], blurb: 'Slope of the radius, ratio of sine to cosine, and its famous asymptotes.', prerequisites: ['unit-circle'] },
      { id: 'amp-freq-phase', title: 'Amplitude, Frequency and Phase', level: 'beginner', minutes: 10, topics: ['Amplitude, frequency, and phase'], blurb: 'Three dials that describe every sine wave.', prerequisites: ['unit-circle'] },
      { id: 'periodic-functions', title: 'Periodic and Non-Periodic Functions', level: 'beginner', minutes: 8, topics: ['Periodic and non-periodic functions'], blurb: 'Shapes that repeat forever, and shapes that never repeat.', prerequisites: ['amp-freq-phase'] },
      { id: 'complex-numbers', title: 'Complex Numbers: Real and Imaginary Parts', level: 'intermediate', minutes: 12, topics: ['Complex numbers', 'Real and imaginary components'], blurb: 'Numbers with two parts, which really are arrows in a plane, and why multiplying them rotates.', prerequisites: ['coordinates-graphs', 'unit-circle'] },
      { id: 'exponents-logs', title: 'Exponents and Logarithms', level: 'beginner', minutes: 9, topics: ['Exponents and logarithms'], blurb: 'Repeated multiplication, its undo button, and the decibel scale used in every spectrum plot.', prerequisites: ['equations-functions'] },
      { id: 'euler-formula', title: 'Euler’s Formula', level: 'intermediate', minutes: 12, topics: ["Euler's formula"], blurb: 'e^{iθ} is a point spinning around a circle, the key that unlocks Fourier analysis.', prerequisites: ['complex-numbers', 'exponents-logs'] },
      { id: 'limits', title: 'Calculus Fundamentals and Limits', level: 'intermediate', minutes: 9, topics: ['Calculus fundamentals', 'Limits'], blurb: 'Calculus is the maths of change and accumulation; limits are how it gets close without arriving.', prerequisites: ['linear-nonlinear'] },
      { id: 'derivatives', title: 'Derivatives', level: 'intermediate', minutes: 11, topics: ['Derivatives'], blurb: 'Instantaneous rate of change: the slope of the tangent line.', prerequisites: ['limits'] },
      { id: 'integrals', title: 'Integrals: Definite and Indefinite', level: 'intermediate', minutes: 12, topics: ['Integrals', 'Definite and indefinite integration'], blurb: 'Adding up infinitely many thin slices: the area under a curve.', prerequisites: ['derivatives'] },
      { id: 'summation-series', title: 'Summation, Sequences and Series', level: 'intermediate', minutes: 10, topics: ['Summation notation', 'Sequences and series'], blurb: 'The Σ symbol, lists of numbers, and adding infinitely many terms.', prerequisites: ['limits'] },
      { id: 'vectors-dot', title: 'Vectors and Dot Products', level: 'intermediate', minutes: 11, topics: ['Vectors', 'Dot products'], blurb: 'Arrows with size and direction, and how much one points along another.', prerequisites: ['coordinates-graphs'] },
      { id: 'orthogonality', title: 'Orthogonality', level: 'intermediate', minutes: 11, topics: ['Orthogonality'], blurb: 'Perpendicular arrows, and perpendicular waves: the secret behind every Fourier coefficient.', prerequisites: ['vectors-dot', 'integrals'] },
    ],
  },
  {
    id: 'signals',
    number: 2,
    title: 'Understanding Waves and Signals',
    tagline: 'What a signal is, and what happens when we sample it',
    description: 'Signals in the real world, the classic waveforms, the parameters that describe a wave, and the surprising effects of sampling: Nyquist and aliasing.',
    color: 'c2',
    lessons: [
      { id: 'what-is-signal', title: 'What Is a Signal? Analog, Digital, Continuous and Discrete', level: 'beginner', minutes: 10, topics: ['What is a signal?', 'Analog versus digital signals', 'Continuous-time signals', 'Discrete-time signals'], blurb: 'Any quantity that changes over time or space, and the four ways to represent it.' },
      { id: 'periodic-signals', title: 'Periodic and Non-Periodic Signals', level: 'beginner', minutes: 7, topics: ['Periodic signals', 'Non-periodic signals'], blurb: 'Heartbeats and hums versus claps and speech.', prerequisites: ['what-is-signal'] },
      { id: 'sine-cosine-waves', title: 'Sine and Cosine Waves', level: 'beginner', minutes: 8, topics: ['Sine waves', 'Cosine waves'], blurb: 'The purest possible signals, and why nature loves them.', prerequisites: ['periodic-signals'] },
      { id: 'classic-waveforms', title: 'Square, Triangle and Sawtooth Waves', level: 'beginner', minutes: 9, topics: ['Square waves', 'Triangle waves', 'Sawtooth waves'], blurb: 'The waveforms of synthesizers, clocks and sweeps, compared side by side.', prerequisites: ['sine-cosine-waves'] },
      { id: 'wave-parameters', title: 'Amplitude, Frequency, Period and Phase', level: 'beginner', minutes: 10, topics: ['Amplitude', 'Frequency', 'Time period', 'Phase'], blurb: 'Measure a real wave: how tall, how fast, how long, and where it starts.', prerequisites: ['sine-cosine-waves'] },
      { id: 'wavelength', title: 'Wavelength', level: 'beginner', minutes: 7, topics: ['Wavelength'], blurb: 'The distance a wave travels in one cycle: λ = v / f.', prerequisites: ['wave-parameters'] },
      { id: 'sampling', title: 'Sampling and Sampling Frequency', level: 'intermediate', minutes: 10, topics: ['Sampling', 'Sampling frequency'], blurb: 'How a continuous wave becomes a list of numbers a computer can store.', prerequisites: ['what-is-signal', 'wave-parameters'] },
      { id: 'nyquist', title: 'The Nyquist Sampling Theorem', level: 'intermediate', minutes: 10, topics: ['Nyquist sampling theorem'], blurb: 'Sample faster than twice the highest frequency, and nothing is lost.', prerequisites: ['sampling'] },
      { id: 'aliasing', title: 'Aliasing', level: 'intermediate', minutes: 10, topics: ['Aliasing'], blurb: 'When fast waves disguise themselves as slow ones, like wagon wheels spinning backwards.', prerequisites: ['nyquist'] },
    ],
  },
  {
    id: 'fourier-intro',
    number: 3,
    title: 'Introduction to Fourier Mathematics',
    tagline: 'The big idea: every signal is a sum of simple waves',
    description: 'What Fourier analysis is, the problem it solves, time versus frequency domain, superposition, and the orthogonality that makes it all work.',
    color: 'c3',
    lessons: [
      { id: 'what-is-fourier', title: 'What Is Fourier Analysis, and Why Do We Need It?', level: 'beginner', minutes: 9, topics: ['What is Fourier analysis?', 'Why do we need Fourier analysis?', 'What problem does Fourier solve?'], blurb: 'A prism for signals: split anything into pure frequencies.', prerequisites: ['sine-cosine-waves'] },
      { id: 'decomposition', title: 'Decomposing a Signal into Frequency Components', level: 'beginner', minutes: 10, topics: ['What does it mean to decompose a signal?', 'What are frequency components?'], blurb: 'Mix waves together, then pull them back apart.', prerequisites: ['what-is-fourier'] },
      { id: 'time-vs-frequency', title: 'Time Domain versus Frequency Domain', level: 'beginner', minutes: 9, topics: ['Time domain versus frequency domain'], blurb: 'Two views of the same signal: when things happen versus which notes are playing.', prerequisites: ['decomposition'] },
      { id: 'superposition', title: 'Superposition: Simple Waves Build Complex Signals', level: 'intermediate', minutes: 10, topics: ['How complex signals can be represented using simple waves', 'Why sine and cosine are important', 'The concept of superposition'], blurb: 'Adding waves point by point, and why sinusoids are the perfect building blocks.', prerequisites: ['time-vs-frequency', 'linear-nonlinear'] },
      { id: 'sine-orthogonality', title: 'Orthogonality of Sine and Cosine Waves', level: 'intermediate', minutes: 11, topics: ['Orthogonality of sine and cosine waves'], blurb: 'Why different frequencies never interfere when you measure them.', prerequisites: ['superposition', 'orthogonality'] },
    ],
  },
  {
    id: 'fourier-series',
    number: 4,
    title: 'Fourier Series',
    tagline: 'Any repeating shape, built from harmonics',
    description: 'Coefficients, harmonics, building square, triangle and sawtooth waves, even and odd functions, the complex form, convergence, Gibbs phenomenon and Parseval’s theorem.',
    color: 'c4',
    lessons: [
      { id: 'fs-intro', title: 'Introduction and History of Fourier Series', level: 'beginner', minutes: 8, topics: ['Introduction to Fourier Series', 'Historical background'], blurb: 'Joseph Fourier, heat flow, and a claim that shocked the mathematicians of 1807.', prerequisites: ['sine-orthogonality'] },
      { id: 'fs-harmonics', title: 'Periodic Functions, Fundamental Frequency and Harmonics', level: 'beginner', minutes: 9, topics: ['Periodic functions', 'Fundamental frequency', 'Harmonics'], blurb: 'The fundamental sets the pitch; harmonics set the character.', prerequisites: ['fs-intro'] },
      { id: 'fs-equation', title: 'The Fourier Series Equation and Its Coefficients', level: 'intermediate', minutes: 12, topics: ['Fourier coefficients', 'DC component', 'Sine coefficients', 'Cosine coefficients', 'Fourier Series equations', 'Trigonometric Fourier Series'], blurb: 'a₀, aₙ and bₙ: the recipe card for any periodic signal.', prerequisites: ['fs-harmonics'] },
      { id: 'fs-derivation', title: 'Deriving the Fourier Coefficients', level: 'intermediate', minutes: 12, topics: ['Derivation of Fourier coefficients'], blurb: 'Multiply, integrate, and watch orthogonality cancel everything except the one term you want.', prerequisites: ['fs-equation'] },
      { id: 'fs-square', title: 'Building a Square Wave from Sine Waves', level: 'intermediate', minutes: 10, topics: ['Build a square wave using sine waves'], blurb: 'Add odd harmonics one at a time and watch the corners appear.', prerequisites: ['fs-derivation'] },
      { id: 'fs-triangle-saw', title: 'Triangle and Sawtooth Waves', level: 'intermediate', minutes: 9, topics: ['Build triangle waves', 'Build sawtooth waves'], blurb: 'Why the triangle converges fast and the sawtooth needs every harmonic.', prerequisites: ['fs-square'] },
      { id: 'fs-even-odd', title: 'Even and Odd Functions; Half-Range Series', level: 'intermediate', minutes: 11, topics: ['Even and odd functions', 'Half-range Fourier Series'], blurb: 'Symmetry halves the work: cosine-only and sine-only series.', prerequisites: ['fs-equation'] },
      { id: 'fs-complex', title: 'The Complex Fourier Series', level: 'advanced', minutes: 13, topics: ['Complex Fourier Series'], blurb: 'Spinning arrows (epicycles) that can draw any closed shape.', prerequisites: ['fs-equation', 'euler-formula'] },
      { id: 'fs-gibbs', title: 'Convergence and the Gibbs Phenomenon', level: 'advanced', minutes: 10, topics: ['Convergence', 'Gibbs phenomenon'], blurb: 'The stubborn 9% overshoot that never goes away at a jump.', prerequisites: ['fs-square'] },
      { id: 'fs-parseval', title: 'Parseval’s Theorem for Fourier Series', level: 'advanced', minutes: 9, topics: ["Parseval's theorem"], blurb: 'The energy of a signal equals the energy of its harmonics.', prerequisites: ['fs-equation'] },
      { id: 'fs-applications', title: 'Harmonic Explorer and Applications of Fourier Series', level: 'intermediate', minutes: 9, topics: ['Applications of Fourier Series', 'Harmonic explorer'], blurb: 'Switch individual harmonics on and off, and see where series are used.', prerequisites: ['fs-triangle-saw'] },
    ],
  },
  {
    id: 'fourier-transform',
    number: 5,
    title: 'Fourier Transform',
    tagline: 'From repeating signals to any signal at all',
    description: 'Continuous frequency, the forward and inverse transforms, magnitude and phase spectra, the time–frequency trade-off, the key properties, the convolution theorem and Parseval’s theorem.',
    color: 'c5',
    lessons: [
      { id: 'ft-why', title: 'Why the Fourier Transform? From Series to Transform', level: 'intermediate', minutes: 11, topics: ['Why Fourier Transform?', 'Fourier Series versus Fourier Transform', 'Periodic versus non-periodic signals', 'Understanding continuous frequency'], blurb: 'Stretch the period to infinity and the harmonics merge into a continuous spectrum.', prerequisites: ['fs-complex'] },
      { id: 'ft-definition', title: 'The Forward and Inverse Fourier Transform', level: 'intermediate', minutes: 14, topics: ['Continuous Fourier Transform', 'Forward Fourier Transform', 'Inverse Fourier Transform', 'Angular frequency', 'Complex exponential representation'], blurb: 'Wind the signal around a circle and track the centre of mass.', prerequisites: ['ft-why'] },
      { id: 'ft-spectrum', title: 'Frequency Spectrum: Magnitude and Phase', level: 'intermediate', minutes: 11, topics: ['Frequency spectrum', 'Magnitude spectrum', 'Phase spectrum', 'Frequency-domain analysis'], blurb: 'How much of each frequency, and how each one is shifted.', prerequisites: ['ft-definition'] },
      { id: 'ft-time-frequency', title: 'The Time–Frequency Relationship', level: 'intermediate', minutes: 9, topics: ['Time-frequency relationship'], blurb: 'Short in time means wide in frequency, the uncertainty principle of signals.', prerequisites: ['ft-spectrum'] },
      { id: 'ft-linearity', title: 'Transform Properties I: Linearity', level: 'intermediate', minutes: 8, topics: ['Fourier Transform properties', 'Linearity'], blurb: 'The transform of a sum is the sum of the transforms.', prerequisites: ['ft-spectrum'] },
      { id: 'ft-shifting', title: 'Transform Properties II: Time and Frequency Shifting', level: 'advanced', minutes: 10, topics: ['Time shifting', 'Frequency shifting'], blurb: 'Delay rotates the phase; modulation slides the spectrum.', prerequisites: ['ft-linearity'] },
      { id: 'ft-scaling', title: 'Transform Properties III: Scaling', level: 'advanced', minutes: 8, topics: ['Scaling'], blurb: 'Squeeze time and the spectrum stretches.', prerequisites: ['ft-linearity'] },
      { id: 'ft-conjugation', title: 'Transform Properties IV: Conjugation and Symmetry', level: 'advanced', minutes: 8, topics: ['Conjugation'], blurb: 'Why the spectrum of a real signal is mirror-symmetric.', prerequisites: ['ft-linearity'] },
      { id: 'ft-convolution', title: 'The Convolution Theorem', level: 'advanced', minutes: 12, topics: ['Convolution theorem'], blurb: 'Slide-multiply-add in time is simple multiplication in frequency.', prerequisites: ['ft-linearity'] },
      { id: 'ft-parseval-energy', title: 'Parseval’s Theorem, Energy and Power Signals', level: 'advanced', minutes: 9, topics: ["Parseval's theorem", 'Energy and power signals'], blurb: 'Energy is the same in both domains.', prerequisites: ['ft-spectrum'] },
    ],
  },
  {
    id: 'dft',
    number: 6,
    title: 'Discrete Fourier Transform (DFT)',
    tagline: 'The Fourier transform a computer can actually compute',
    description: 'From continuous to discrete, the DFT sum, frequency bins, magnitude and phase, the inverse DFT, and what the DFT can and cannot tell you.',
    color: 'c6',
    lessons: [
      { id: 'dft-why', title: 'Why Do We Need the DFT?', level: 'intermediate', minutes: 8, topics: ['Why do we need DFT?', 'Continuous versus discrete signals'], blurb: 'Computers hold finite lists of samples, so they need a finite transform.', prerequisites: ['ft-definition', 'sampling'] },
      { id: 'dft-definition', title: 'The DFT Definition and Its Summation', level: 'intermediate', minutes: 11, topics: ['DFT mathematical definition', 'Understanding DFT summation'], blurb: 'Each bin is a dot product with a spinning arrow.', prerequisites: ['dft-why'] },
      { id: 'dft-steps', title: 'DFT Calculation Step by Step', level: 'intermediate', minutes: 12, topics: ['DFT calculations step by step'], blurb: 'Compute every term of a 4-point DFT by hand, then check it with the calculator.', prerequisites: ['dft-definition'] },
      { id: 'dft-bins', title: 'Frequency Bins, Magnitude and Phase', level: 'intermediate', minutes: 10, topics: ['Frequency bins', 'Magnitude and phase'], blurb: 'Which real frequency does bin k mean, and how tall is it?', prerequisites: ['dft-steps'] },
      { id: 'dft-inverse', title: 'The Inverse DFT', level: 'intermediate', minutes: 9, topics: ['Inverse DFT'], blurb: 'Rebuild the exact samples from the spectrum.', prerequisites: ['dft-bins'] },
      { id: 'dft-uses-limits', title: 'DFT Applications and Limitations', level: 'intermediate', minutes: 9, topics: ['DFT applications', 'Limitations of DFT'], blurb: 'Where the DFT shines, and where it misleads: leakage, resolution, cost.', prerequisites: ['dft-inverse'] },
    ],
  },
  {
    id: 'fft',
    number: 7,
    title: 'Fast Fourier Transform (FFT)',
    tagline: 'The algorithm that made digital signal processing possible',
    description: 'Complexity, divide and conquer, radix-2 Cooley–Tukey, bit reversal, butterflies, twiddle factors, the inverse FFT and practical implementation.',
    color: 'c1',
    lessons: [
      { id: 'fft-what', title: 'What Is the FFT, and Why Is It Important?', level: 'intermediate', minutes: 8, topics: ['What is FFT?', 'Why is FFT important?', 'DFT versus FFT'], blurb: 'Same answer as the DFT, astronomically faster.', prerequisites: ['dft-definition'] },
      { id: 'fft-complexity', title: 'Computational Complexity: O(N²) versus O(N log N)', level: 'intermediate', minutes: 9, topics: ['Computational complexity', 'O(N²) versus O(N log N)'], blurb: 'Count the work, then time it live in your browser.', prerequisites: ['fft-what'] },
      { id: 'fft-divide', title: 'Divide and Conquer: Radix-2 Cooley–Tukey', level: 'advanced', minutes: 13, topics: ['Divide and conquer', 'Radix-2 FFT', 'Cooley-Tukey algorithm'], blurb: 'Split into even and odd samples, again and again.', prerequisites: ['fft-complexity'] },
      { id: 'fft-bit-reversal', title: 'Bit Reversal', level: 'advanced', minutes: 8, topics: ['Bit reversal'], blurb: 'Why the inputs end up in a scrambled-looking order.', prerequisites: ['fft-divide'] },
      { id: 'fft-butterfly', title: 'Butterfly Operations and Twiddle Factors', level: 'advanced', minutes: 13, topics: ['Butterfly operations', 'Twiddle factors'], blurb: 'The two-input, two-output building block, step by step.', prerequisites: ['fft-bit-reversal'] },
      { id: 'fft-inverse-practice', title: 'Inverse FFT and Practical Implementation', level: 'advanced', minutes: 10, topics: ['Inverse FFT', 'Practical implementation'], blurb: 'Reuse the forward FFT for the inverse, and write a real one in 30 lines.', prerequisites: ['fft-butterfly'] },
    ],
  },
  {
    id: 'advanced',
    number: 8,
    title: 'Advanced Fourier Concepts',
    tagline: 'The tools working engineers use every day',
    description: 'STFT and spectrograms, window functions, leakage and resolution, zero padding, wavelets, Laplace and Z-transforms, convolution and correlation, and frequency-domain filtering.',
    color: 'c2',
    lessons: [
      { id: 'stft', title: 'Short-Time Fourier Transform and Spectrograms', level: 'advanced', minutes: 12, topics: ['Short-Time Fourier Transform (STFT)', 'Spectrograms'], blurb: 'Fourier analysis through a sliding window: frequency over time.', prerequisites: ['dft-bins'] },
      { id: 'windows', title: 'Window Functions: Hann, Hamming and Blackman', level: 'advanced', minutes: 11, topics: ['Window functions', 'Hann window', 'Hamming window', 'Blackman window', 'Windowing effects'], blurb: 'Taper the edges to tame leakage, at a price.', prerequisites: ['stft'] },
      { id: 'leakage-resolution', title: 'Spectral Leakage and Frequency Resolution', level: 'advanced', minutes: 10, topics: ['Spectral leakage', 'Frequency resolution'], blurb: 'Why a pure tone smears across bins, and how close two tones can be.', prerequisites: ['windows'] },
      { id: 'zero-padding', title: 'Zero Padding', level: 'advanced', minutes: 8, topics: ['Zero padding'], blurb: 'Smoother-looking spectra, but no new information.', prerequisites: ['leakage-resolution'] },
      { id: 'wavelets', title: 'The Wavelet Transform: Continuous and Discrete', level: 'advanced', minutes: 13, topics: ['Wavelet Transform', 'Continuous Wavelet Transform', 'Discrete Wavelet Transform'], blurb: 'Little waves that zoom: sharp in time at high frequency.', prerequisites: ['stft'] },
      { id: 'fourier-vs-wavelet', title: 'Fourier versus Wavelet Transform', level: 'advanced', minutes: 8, topics: ['Fourier versus Wavelet Transform'], blurb: 'Which tool for which job.', prerequisites: ['wavelets'] },
      { id: 'laplace-z', title: 'Laplace and Z-Transforms Compared', level: 'advanced', minutes: 12, topics: ['Laplace Transform comparison', 'Z-Transform comparison'], blurb: 'Fourier’s bigger siblings, and where Fourier lives inside them.', prerequisites: ['ft-definition', 'dft-definition'] },
      { id: 'convolution-correlation', title: 'Convolution and Correlation', level: 'advanced', minutes: 11, topics: ['Convolution and correlation'], blurb: 'Blurring, echo-finding and template matching.', prerequisites: ['ft-convolution'] },
      { id: 'filtering', title: 'Filtering in the Frequency Domain', level: 'advanced', minutes: 13, topics: ['Filtering in the frequency domain', 'Low-pass filters', 'High-pass filters', 'Band-pass filters', 'Band-stop filters'], blurb: 'Keep the frequencies you want, remove the rest.', prerequisites: ['convolution-correlation'] },
    ],
  },
  {
    id: 'applications',
    number: 9,
    title: 'Real-World Applications',
    tagline: 'Where Fourier analysis runs the modern world',
    description: 'Audio, speech, images, JPEG, MRI, radio, Wi-Fi, mobile networks, radar, seismology, vibration, power systems, DSP and machine learning, each with a live demonstration.',
    color: 'c3',
    lessons: [
      { id: 'app-audio', title: 'Audio Processing and Music Visualization', level: 'intermediate', minutes: 10, topics: ['Audio processing', 'Music visualization'], blurb: 'Hear a chord and see its notes.', prerequisites: ['ft-spectrum'] },
      { id: 'app-noise', title: 'Noise Cancellation', level: 'intermediate', minutes: 9, topics: ['Noise cancellation'], blurb: 'Destructive interference and spectral noise removal.', prerequisites: ['app-audio'] },
      { id: 'app-speech', title: 'Speech Recognition', level: 'intermediate', minutes: 10, topics: ['Speech recognition'], blurb: 'Vowels are shapes in the spectrum, called formants.', prerequisites: ['stft'] },
      { id: 'app-image', title: 'Image Processing and Computer Vision', level: 'intermediate', minutes: 12, topics: ['Image processing', 'Computer vision'], blurb: 'Spatial frequencies: blur, sharpen and detect edges.', prerequisites: ['ft-spectrum'] },
      { id: 'app-jpeg', title: 'Image Compression and JPEG Fundamentals', level: 'intermediate', minutes: 11, topics: ['Image compression', 'JPEG fundamentals'], blurb: 'Throw away high frequencies your eyes won’t miss.', prerequisites: ['app-image'] },
      { id: 'app-mri', title: 'Medical Imaging and MRI Fundamentals', level: 'advanced', minutes: 10, topics: ['Medical imaging', 'MRI fundamentals'], blurb: 'An MRI scanner measures the Fourier transform of your body.', prerequisites: ['app-image'] },
      { id: 'app-wireless', title: 'Wireless Communication: Radio, Wi-Fi and Mobile Networks', level: 'advanced', minutes: 12, topics: ['Wireless communication', 'Radio signals', 'Wi-Fi', 'Mobile networks'], blurb: 'Modulation, channels and OFDM: orthogonality on the airwaves.', prerequisites: ['ft-shifting'] },
      { id: 'app-radar', title: 'Radar', level: 'advanced', minutes: 10, topics: ['Radar'], blurb: 'Find distance by correlation and speed by the Doppler spectrum.', prerequisites: ['convolution-correlation'] },
      { id: 'app-vibration', title: 'Seismology, Vibration Analysis and Mechanical Engineering', level: 'intermediate', minutes: 10, topics: ['Seismology', 'Vibration analysis', 'Mechanical engineering'], blurb: 'Listen to machines and the Earth through their spectra.', prerequisites: ['ft-spectrum'] },
      { id: 'app-power', title: 'Power Systems and Electrical Signal Analysis', level: 'intermediate', minutes: 9, topics: ['Power systems', 'Electrical signal analysis'], blurb: 'Harmonic distortion on the electrical grid.', prerequisites: ['fs-harmonics'] },
      { id: 'app-dsp-ml', title: 'Digital Signal Processing, Machine Learning and Deep Learning', level: 'advanced', minutes: 11, topics: ['Digital signal processing', 'Machine learning and deep learning'], blurb: 'Spectral features that let machines recognise sounds.', prerequisites: ['stft'] },
    ],
  },
]

export interface LessonRef {
  module: ModuleMeta
  lesson: LessonMeta
  index: number
}

export const ALL_LESSONS: LessonRef[] = MODULES.flatMap((module) => module.lessons.map((lesson, index) => ({ module, lesson, index })))

export const TOTAL_LESSONS = ALL_LESSONS.length

export function findLesson(lessonId: string): LessonRef | undefined {
  return ALL_LESSONS.find((l) => l.lesson.id === lessonId)
}

export function findModule(moduleId: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === moduleId)
}

export function neighbours(lessonId: string): { prev?: LessonRef; next?: LessonRef } {
  const i = ALL_LESSONS.findIndex((l) => l.lesson.id === lessonId)
  return { prev: i > 0 ? ALL_LESSONS[i - 1] : undefined, next: i >= 0 && i < ALL_LESSONS.length - 1 ? ALL_LESSONS[i + 1] : undefined }
}

export const lessonPath = (moduleId: string, lessonId: string) => `/learn/${moduleId}/${lessonId}`
