import type { Question } from './types'

const r = String.raw

/** Final assessment: 30 questions spanning all nine modules, in course order. */
export const ASSESSMENT: Question[] = [
  // Module 1: foundations
  { kind: 'numeric', prompt: r`Convert $3\pi/4$ radians to degrees.`, answer: 135, tolerance: 0.01, unit: '°', explanation: r`$(3\pi/4)(180/\pi) = 135^\circ$.` },
  { kind: 'mcq', prompt: r`On the unit circle, the point at angle $\theta$ is…`, options: [r`$(\sin\theta, \cos\theta)$`, r`$(\cos\theta, \sin\theta)$`, r`$(\tan\theta, 1)$`, r`$(\theta, 1)$`], answer: 1, explanation: 'Cosine is the horizontal coordinate, sine the vertical.' },
  { kind: 'numeric', prompt: r`What is $|{-5 + 12i}|$?`, answer: 13, tolerance: 0.001, explanation: r`$\sqrt{25 + 144} = 13$.` },
  { kind: 'mcq', prompt: r`Euler’s formula states $e^{i\theta} = $`, options: [r`$\cos\theta - i\sin\theta$`, r`$\cos\theta + i\sin\theta$`, r`$\sin\theta + i\cos\theta$`, r`$1 + i\theta$`], answer: 1, explanation: 'It places e^{iθ} on the unit circle at angle θ.' },
  { kind: 'numeric', prompt: r`$\int_0^{2\pi}\sin(3x)\sin(5x)\,dx = $ ?`, answer: 0, tolerance: 0.001, explanation: 'Different whole-number frequencies are orthogonal over a full period.' },
  // Module 2: signals
  { kind: 'numeric', prompt: 'A wave has period 4 ms. What is its frequency?', answer: 250, tolerance: 0.01, unit: 'Hz', explanation: '1/0.004 = 250 Hz.' },
  { kind: 'numeric', prompt: 'Highest frequency in a signal: 12 kHz. Minimum sampling rate (Nyquist rate) in kHz?', answer: 24, tolerance: 0, unit: 'kHz', explanation: r`$f_s > 2f_{\max}$.` },
  { kind: 'numeric', prompt: r`A $7\ \text{kHz}$ tone is sampled at $10\ \text{kHz}$. At what frequency does it appear (kHz)?`, answer: 3, tolerance: 0.001, unit: 'kHz', explanation: '|7 − 10| = 3 kHz (aliasing).' },
  // Module 3: intro
  { kind: 'mcq', prompt: 'A short click in time looks like what in frequency?', options: ['A single spike', 'A broad, flat spread', 'Nothing', 'A pure tone'], answer: 1, explanation: 'Short in time ⇔ wide in frequency.' },
  { kind: 'mcq', prompt: 'Why can each Fourier coefficient be measured independently?', options: ['Because signals are periodic', 'Because the basis sinusoids are orthogonal', 'Because the FFT is fast', 'Because of aliasing'], answer: 1, explanation: 'Inner products with all other basis waves are zero.' },
  // Module 4: Fourier series
  { kind: 'mcq', prompt: 'A symmetric square wave contains…', options: ['all harmonics', 'only odd harmonics, falling as 1/n', 'only even harmonics', 'only the fundamental'], answer: 1, explanation: r`$b_n = 4/(\pi n)$ for odd n.` },
  { kind: 'mcq', prompt: r`For an even function, the Fourier series contains…`, options: ['only sines', 'only cosines (and a₀)', 'no DC term', 'only odd harmonics'], answer: 1, explanation: r`$b_n = 0$ for even functions.` },
  { kind: 'numeric', prompt: 'Approximately what percentage of the jump is the Gibbs overshoot?', answer: 9, tolerance: 0.6, unit: '%', explanation: 'About 8.95%, independent of the number of terms.' },
  { kind: 'numeric', prompt: r`A signal has $a_0 = 0$, $a_1 = 3$, $b_1 = 4$. What is its mean-square value?`, answer: 12.5, tolerance: 0.001, explanation: r`Parseval: $\tfrac12(9 + 16) = 12.5$.` },
  { kind: 'mcq', prompt: r`In the complex Fourier series of a real signal, $c_{-n} = $`, options: [r`$c_n$`, r`$-c_n$`, r`$\overline{c_n}$`, '0'], answer: 2, explanation: 'Conjugate symmetry.' },
  // Module 5: Fourier transform
  { kind: 'mcq', prompt: 'Delaying a signal by t₀ multiplies its spectrum by…', options: [r`$e^{-i2\pi ft_0}$`, r`$t_0$`, r`$e^{-t_0}$`, 'nothing'], answer: 0, explanation: 'A linear phase; the magnitude is unchanged.' },
  { kind: 'mcq', prompt: 'Compressing a pulse to half its duration makes its spectrum…', options: ['half as wide', 'twice as wide', 'unchanged', 'disappear'], answer: 1, explanation: r`$x(at) \leftrightarrow \frac{1}{|a|}X(f/a)$.` },
  { kind: 'mcq', prompt: 'Convolution in time corresponds to what in frequency?', options: ['Addition', 'Multiplication', 'Differentiation', 'Conjugation'], answer: 1, explanation: 'The convolution theorem.' },
  { kind: 'mcq', prompt: 'For a real signal, the magnitude spectrum is…', options: ['odd', 'even', 'always zero for f < 0', 'random'], answer: 1, explanation: r`$X(-f) = \overline{X(f)}$.` },
  // Module 6: DFT
  { kind: 'numeric', prompt: r`$f_s = 1000$ Hz, $N = 250$. What frequency does bin 20 represent?`, answer: 80, tolerance: 0, unit: 'Hz', explanation: '20 × 1000/250 = 80 Hz.' },
  { kind: 'numeric', prompt: r`For $x = [1, 0, -1, 0]$, what is $X[0]$?`, answer: 0, tolerance: 0, explanation: 'X[0] is the sum of the samples.' },
  { kind: 'numeric', prompt: 'N = 100, |X[5]| = 250 for an on-bin tone (no window). Amplitude?', answer: 5, tolerance: 0.001, explanation: '2 × 250/100 = 5.' },
  // Module 7: FFT
  { kind: 'numeric', prompt: r`Complex multiplications in a radix-2 FFT of $N = 64$: $\tfrac N2\log_2N$ = ?`, answer: 192, tolerance: 0, explanation: '32 × 6 = 192.' },
  { kind: 'numeric', prompt: 'N = 8. Where does index 1 go under bit reversal?', answer: 4, tolerance: 0, explanation: '001 → 100 = 4.' },
  { kind: 'mcq', prompt: 'A radix-2 butterfly computes…', options: [r`$a + b,\ a - b$ only`, r`$a + Wb,\ a - Wb$`, r`$a\cdot b$`, r`$a/W$`], answer: 1, explanation: 'One twiddle multiplication, one sum and one difference.' },
  // Module 8: advanced
  { kind: 'mcq', prompt: 'Zero padding…', options: ['increases true resolution', 'interpolates the spectrum on a finer grid', 'removes aliasing', 'removes leakage'], answer: 1, explanation: 'Same information, denser samples of the same curve.' },
  { kind: 'mcq', prompt: 'A longer STFT window gives…', options: ['better time resolution', 'better frequency resolution', 'both', 'neither'], answer: 1, explanation: 'Δf ≈ fₛ/N gets finer; timing blurs.' },
  { kind: 'mcq', prompt: 'A discrete-time system is stable if its poles are…', options: ['outside the unit circle', 'inside the unit circle', 'on the imaginary axis', 'anywhere'], answer: 1, explanation: 'Then its impulse response decays.' },
  // Module 9: applications
  { kind: 'mcq', prompt: 'What does an MRI scanner measure directly?', options: ['An X-ray shadow', 'k-space, the Fourier transform of the tissue', 'Temperature', 'Sound echoes'], answer: 1, explanation: 'The image is computed with an inverse FFT.' },
  { kind: 'mcq', prompt: 'Wi-Fi and 4G/5G transmitters create OFDM symbols with…', options: ['an inverse FFT', 'a wavelet transform', 'a Laplace transform', 'a square wave'], answer: 0, explanation: 'IFFT at the transmitter, FFT at the receiver.' },
]
