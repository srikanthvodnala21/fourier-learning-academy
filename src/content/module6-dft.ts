import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'dft-why': {
    what: r`Computers cannot evaluate the continuous Fourier transform: they cannot store a signal at infinitely many instants, and they cannot integrate over all time. What they **can** handle is a **finite list of samples** $x[0], x[1], \dots, x[N-1]$.

The **Discrete Fourier Transform (DFT)** is the version of Fourier analysis built for exactly that: $N$ samples in, $N$ complex frequency values out. It replaces the integral with a sum and the continuous frequency axis with $N$ evenly spaced **frequency bins**.

| | Continuous FT | DFT |
|---|---|---|
| Time | continuous, infinite | $N$ samples |
| Frequency | continuous, infinite | $N$ bins |
| Operation | integral | finite sum |`,
    why: r`The DFT is what every piece of software actually computes when it "takes a Fourier transform": audio analysers, image filters, MRI reconstruction, phone modems. Understanding it, including its built-in assumptions, is essential to read any computed spectrum correctly.`,
    analogy: r`The continuous transform is an **analog dial** with every possible setting. The DFT is a **graphic equalizer with N sliders**: a fixed set of frequency bands, enough to describe a finite recording perfectly.`,
    visual: { text: r`A signal is sampled (dots). The DFT sees only these samples and reports one value per frequency bin.`, widget: { id: 'sampling', props: { initialF: 2, initialFs: 16 } } },
    derivation: [
      { text: 'Start with the continuous transform.', tex: r`X(f) = \int x(t)e^{-i2\pi ft}dt` },
      { text: 'Sample: t = nTₛ, and keep only N samples. The integral becomes a sum (dropping the constant Tₛ).', tex: r`X(f) \approx \sum_{n=0}^{N-1}x[n]e^{-i2\pi fnT_s}` },
      { text: 'Evaluate only at N equally spaced frequencies f = k·fₛ/N.', tex: r`f_k = \frac{k f_s}{N},\quad k = 0, \dots, N-1` },
      { text: 'Substituting, Tₛ·fₛ = 1 and the DFT appears.', tex: r`X[k] = \sum_{n=0}^{N-1}x[n]\,e^{-i2\pi kn/N}` },
    ],
    formulas: [{ label: 'The DFT', tex: r`X[k] = \sum_{n=0}^{N-1}x[n]\,e^{-i2\pi kn/N}` }, { label: 'Bin frequencies', tex: r`f_k = k\,\frac{f_s}{N}` }],
    symbols: [
      { symbol: 'N', meaning: 'Number of samples (and of frequency bins).' },
      { symbol: 'x[n]', meaning: 'The nth sample.' },
      { symbol: 'X[k]', meaning: 'The kth frequency bin (complex).' },
      { symbol: r`f_s`, meaning: 'Sampling rate.' },
    ],
    example: {
      problem: r`A 0.5 s recording is sampled at $8\ \text{kHz}$. How many samples and bins, and how far apart are the bins?`,
      steps: [
        { text: 'Samples.', tex: r`N = 8000\times0.5 = 4000` },
        { text: 'Bin spacing.', tex: r`\Delta f = f_s/N = 8000/4000 = 2\ \text{Hz}` },
      ],
      answer: '4000 samples, 4000 bins, spaced 2 Hz apart (= 1/duration).',
    },
    experiment: { widget: { id: 'dft-calculator', props: { initial: '0, 1, 0, -1, 0, 1, 0, -1' } } , tasks: ['This is a sampled sine with 2 cycles in 8 samples. Which bins are nonzero?', 'Change one sample. How many bins change?', 'Enter 8 equal values. What does the DFT show?'] },
    mistakes: ['Thinking the DFT is an approximation of the signal. For the N samples it is exact and invertible.', 'Forgetting that the DFT treats the N samples as one period of a periodic signal.', 'Assuming bin spacing depends on the sampling rate alone. It is fₛ/N = 1/duration.'],
    applications: ['All digital spectrum analysis.', 'Audio and video codecs.', 'OFDM radio (Wi-Fi, 4G, 5G).', 'Image processing and MRI.'],
    quiz: [
      { kind: 'mcq', prompt: 'Why do computers use the DFT rather than the continuous transform?', options: ['It is more accurate', 'They can only store finitely many samples and compute finite sums', 'It has no phase', 'It is newer'], answer: 1, explanation: 'Finite data, finite sums.' },
      { kind: 'numeric', prompt: 'N = 1024 samples at fₛ = 48 kHz. Bin spacing in Hz? (one decimal)', answer: 46.9, tolerance: 0.1, unit: 'Hz', explanation: '48000 / 1024 ≈ 46.9 Hz.' },
      { kind: 'mcq', prompt: 'How many output values does a DFT of N samples produce?', options: ['N/2', 'N', '2N', 'N log N'], answer: 1, explanation: 'N complex bins.' },
    ],
    summary: ['The DFT is Fourier analysis for N samples.', 'X[k] = Σ x[n]e^{−i2πkn/N}.', 'Bins are spaced fₛ/N apart.'],
  },

  'dft-definition': {
    what: r`The DFT of $N$ samples:

$$X[k] = \sum_{n=0}^{N-1}x[n]\,e^{-i2\pi kn/N},\qquad k = 0, 1, \dots, N-1$$

Read the sum as: **for each bin $k$, multiply every sample by a complex sinusoid that completes exactly $k$ cycles over the $N$ samples, and add up.** That is a dot product between the signal and the $k$-th test wave.

It is common to write $W_N = e^{-i2\pi/N}$ (an $N$-th **root of unity**), so $X[k] = \sum_n x[n]W_N^{kn}$. The $N$ test waves correspond to $N$ equally spaced points on the unit circle.`,
    why: r`Reading the summation fluently, as "test wave k, multiply, add", is the key to everything about the DFT: why bins are where they are, why the output is periodic, why leakage happens, and how the FFT speeds it up.`,
    analogy: r`Each bin is a **tuning fork** set to a different pitch. Hold all $N$ forks up to the recording; each one hums by an amount equal to how much of its pitch the recording contains. The DFT lists those hum strengths.`,
    visual: { text: r`Enter samples and pick a bin $k$. The table shows each sample times its twiddle factor, and the arrows add tip to tail on the complex plane to give $X[k]$.`, widget: { id: 'dft-calculator', props: { initial: '1, 2, 3, 4' } } },
    derivation: [
      { text: 'The k-th test wave, sampled at n = 0 … N−1.', tex: r`w_k[n] = e^{i2\pi kn/N} = \cos\tfrac{2\pi kn}{N} + i\sin\tfrac{2\pi kn}{N}` },
      { text: 'The DFT is the inner product with the conjugate test wave.', tex: r`X[k] = \sum_n x[n]\overline{w_k[n]} = \sum_n x[n]\Big(\cos\tfrac{2\pi kn}{N} - i\sin\tfrac{2\pi kn}{N}\Big)` },
      { text: 'So the real part measures cosine content and (minus) the imaginary part measures sine content.', tex: r`\operatorname{Re}X[k] = \sum x[n]\cos\tfrac{2\pi kn}{N},\quad \operatorname{Im}X[k] = -\sum x[n]\sin\tfrac{2\pi kn}{N}` },
      { text: 'Test waves are orthogonal: their inner products vanish unless k = m.', tex: r`\sum_{n=0}^{N-1}e^{i2\pi(k - m)n/N} = N\,\delta_{km}` },
      { text: 'The DFT is periodic in k: adding N to k changes nothing.', tex: r`X[k + N] = X[k]` },
    ],
    formulas: [{ label: 'DFT', tex: r`X[k] = \sum_{n=0}^{N-1}x[n]W_N^{kn},\quad W_N = e^{-i2\pi/N}` }, { label: 'Discrete orthogonality', tex: r`\sum_{n=0}^{N-1}W_N^{(k-m)n} = N\delta_{km}` }],
    symbols: [
      { symbol: r`W_N`, meaning: 'Twiddle factor e^{−i2π/N}: one Nth of a turn clockwise.' },
      { symbol: 'k', meaning: 'Bin index: cycles per N samples.' },
      { symbol: 'n', meaning: 'Sample index.' },
      { symbol: r`\delta_{km}`, meaning: '1 if k = m else 0.' },
    ],
    example: {
      problem: r`Compute $X[0]$ and $X[2]$ for $x = [1, 2, 3, 4]$.`,
      steps: [
        { text: 'X[0] is just the sum (the twiddles are all 1).', tex: r`X[0] = 1 + 2 + 3 + 4 = 10` },
        { text: 'For k = 2, N = 4: W₄^{2n} = e^{−iπn} = (−1)ⁿ.', tex: r`X[2] = 1 - 2 + 3 - 4 = -2` },
      ],
      answer: 'X[0] = 10, X[2] = −2.',
    },
    experiment: { widget: { id: 'dft-calculator', props: { initial: '1, 0, 0, 0, 0, 0, 0, 0' } }, tasks: ['A single 1 at n = 0 (an impulse): what is every X[k]?', 'Move the impulse to n = 1. Magnitudes stay 1, but what happens to the phases?', 'Enter 1, 1, 1, 1, 1, 1, 1, 1. Why is only X[0] nonzero?'] },
    mistakes: ['Using the wrong sign in the exponent (that computes the inverse).', 'Indexing from 1 instead of 0.', 'Expecting X[k] for k > N/2 to be new frequencies. For real data they mirror the lower half (negative frequencies).'],
    applications: ['The definition behind every FFT library.', 'Matrix form used in linear algebra and compressed sensing.', 'Polynomial multiplication via evaluation at roots of unity.', 'Digital communications (OFDM symbols).'],
    quiz: [
      { kind: 'numeric', prompt: 'For x = [3, 1, 4, 1], what is X[0]?', answer: 9, tolerance: 0, explanation: 'Sum of samples.' },
      { kind: 'numeric', prompt: r`For $x = [3, 1, 4, 1]$, what is $X[2]$?`, answer: 5, tolerance: 0, explanation: r`$3 - 1 + 4 - 1 = 5$.` },
      { kind: 'mcq', prompt: 'X[k + N] equals…', options: ['0', 'X[k]', '−X[k]', 'conj(X[k])'], answer: 1, explanation: r`$W_N^{(k+N)n} = W_N^{kn}$.` },
    ],
    summary: ['X[k] = Σ x[n]e^{−i2πkn/N}: a dot product with test wave k.', 'Re measures cosine content, −Im measures sine content.', 'Test waves are orthogonal; the DFT is periodic in k.'],
  },

  'dft-steps': {
    what: r`This lesson works through a complete DFT **by hand**, one multiplication at a time, so that nothing about it is mysterious. For each bin $k$:

1. Compute the twiddle factors $W_N^{kn} = e^{-i2\pi kn/N}$ for $n = 0, \dots, N-1$.
2. Multiply each sample by its twiddle factor.
3. Add the products. The sum is $X[k]$.

With $N = 4$, the twiddle factors are only $1, -i, -1, i$, so everything can be done mentally.`,
    why: r`Doing one small DFT by hand builds the intuition you need to read FFT output, debug code, and understand the FFT’s shortcuts. It also shows that the DFT costs $N$ multiplications per bin, $N^2$ in total, which is the problem the FFT solves.`,
    analogy: r`It is like **checking a recipe by weighing each ingredient**: slow, but you see exactly where every gram goes. Afterwards, the FFT will feel like a clever shortcut rather than magic.`,
    visual: { text: r`Choose a bin and step through the products. The running sum is drawn as arrows placed tip to tail.`, widget: { id: 'dft-calculator', props: { initial: '1, 2, 3, 4' } } },
    derivation: [
      { text: 'For N = 4, W₄ = e^{−iπ/2} = −i. Its powers cycle through four values.', tex: r`W_4^0 = 1,\ W_4^1 = -i,\ W_4^2 = -1,\ W_4^3 = i` },
      { text: 'The DFT as a 4 × 4 matrix with entries W₄^{kn}.', tex: r`\begin{bmatrix}X_0\\X_1\\X_2\\X_3\end{bmatrix} = \begin{bmatrix}1&1&1&1\\1&-i&-1&i\\1&-1&1&-1\\1&i&-1&-i\end{bmatrix}\begin{bmatrix}x_0\\x_1\\x_2\\x_3\end{bmatrix}` },
      { text: 'For x = [1, 2, 3, 4], row k = 1:', tex: r`X[1] = 1 - 2i - 3 + 4i = -2 + 2i` },
      { text: 'Row k = 3 (the mirror of k = 1 for real input):', tex: r`X[3] = 1 + 2i - 3 - 4i = -2 - 2i = \overline{X[1]}` },
    ],
    formulas: [{ label: '4-point DFT matrix', tex: r`F_4 = \begin{bmatrix}1&1&1&1\\1&-i&-1&i\\1&-1&1&-1\\1&i&-1&-i\end{bmatrix}` }],
    symbols: [
      { symbol: r`F_N`, meaning: 'The N × N DFT matrix.' },
      { symbol: r`W_4 = -i`, meaning: 'A quarter turn clockwise.' },
    ],
    example: {
      problem: r`Compute the full DFT of $x = [1, 2, 3, 4]$.`,
      steps: [
        { text: 'k = 0: sum.', tex: r`X[0] = 10` },
        { text: 'k = 1.', tex: r`X[1] = 1 + 2(-i) + 3(-1) + 4(i) = -2 + 2i` },
        { text: 'k = 2.', tex: r`X[2] = 1 - 2 + 3 - 4 = -2` },
        { text: 'k = 3.', tex: r`X[3] = 1 + 2(i) + 3(-1) + 4(-i) = -2 - 2i` },
      ],
      answer: r`$X = [10,\ -2 + 2i,\ -2,\ -2 - 2i]$.`,
    },
    experiment: { widget: { id: 'dft-calculator', props: { initial: '2, 0, -2, 0' } }, tasks: ['Compute X[1] by hand first, then check with the calculator.', 'Enter 1, -1, 1, -1. Which bin lights up, and why?', 'Try 8 samples: how many multiplications does the full DFT need? (64.)'] },
    mistakes: ['Multiplying by +i instead of −i for W₄¹.', 'Forgetting that i·i = −1 when multiplying complex samples.', 'Adding magnitudes instead of complex numbers.'],
    applications: ['Verifying FFT implementations on small test vectors.', 'Teaching and exam problems.', 'Hand-checking filter coefficients.', 'Understanding the DFT matrix in linear algebra.'],
    quiz: [
      { kind: 'mcq', prompt: r`$W_4^3$ equals…`, options: ['1', '−i', '−1', 'i'], answer: 3, explanation: r`$e^{-i3\pi/2} = i$.` },
      { kind: 'numeric', prompt: 'For x = [1, -1, 1, -1], what is X[2]?', answer: 4, tolerance: 0, explanation: 'Multiply by (−1)ⁿ: 1 + 1 + 1 + 1 = 4.' },
      { kind: 'numeric', prompt: 'How many complex multiplications does a direct DFT of N = 16 need?', answer: 256, tolerance: 0, explanation: 'N² = 256.' },
    ],
    summary: ['Each bin: twiddle, multiply, add.', 'For N = 4 the twiddles are 1, −i, −1, i.', 'A direct DFT costs N² multiplications.'],
  },

  'dft-bins': {
    what: r`Bin $k$ corresponds to the frequency
$$f_k = k\,\frac{f_s}{N}$$
so bins are spaced $\Delta f = f_s/N$ apart: the **frequency resolution**, equal to $1/(\text{recording duration})$.

For **real** signals:
- Bin $0$ is the **DC** (average) component.
- Bins $1 \dots N/2 - 1$ are positive frequencies.
- Bin $N/2$ is the **Nyquist** frequency $f_s/2$.
- Bins above $N/2$ mirror the lower ones: they are the **negative frequencies**, $X[N - k] = \overline{X[k]}$.

Each bin is complex: its **magnitude** says how strong that frequency is, and its **phase** says how it is shifted. For a sinusoid of amplitude $A$ that falls exactly on bin $k$ (with $0 < k < N/2$), $|X[k]| = AN/2$.`,
    why: r`To read any FFT plot you need to convert bin numbers to hertz, know which half to ignore, and scale magnitudes back to real amplitudes. Most mistakes with FFT output come from these details.`,
    analogy: r`Bins are like **pigeonholes in a mail room**, each labelled with a frequency range $\Delta f$ wide. Every frequency in the signal gets sorted into the nearest pigeonhole. With real signals, the back wall of pigeonholes is a mirror image of the front wall.`,
    visual: { text: r`Change $f_s$, $N$ and the tone frequency. The bin grid shows which bin each tone lands in. When the tone lies between bins, its energy spreads over several (leakage).`, widget: { id: 'frequency-bins' } },
    derivation: [
      { text: 'Bin k corresponds to k cycles per N samples.', tex: r`\nu_k = \frac kN\ \text{cycles/sample}` },
      { text: 'Multiply by fₛ samples per second.', tex: r`f_k = \frac{k}{N}f_s` },
      { text: 'For real x, the DFT is Hermitian.', tex: r`X[N - k] = \overline{X[k]}` },
      { text: 'A cosine A cos(2πk₀n/N + φ) on an exact bin splits into two exponentials, each giving N·A/2.', tex: r`|X[k_0]| = |X[N - k_0]| = \frac{AN}{2},\quad \arg X[k_0] = \varphi` },
      { text: 'So to recover the amplitude, scale by 2/N (except for DC and Nyquist, which use 1/N).', tex: r`A = \frac{2}{N}|X[k_0]|` },
    ],
    formulas: [{ label: 'Bin frequency', tex: r`f_k = k f_s/N` }, { label: 'Resolution', tex: r`\Delta f = f_s/N = 1/T_{\text{rec}}` }, { label: 'Amplitude from a bin', tex: r`A = \tfrac{2}{N}|X[k]|\quad (0 < k < N/2)` }],
    symbols: [
      { symbol: r`\Delta f`, meaning: 'Bin spacing / frequency resolution.' },
      { symbol: r`T_{\text{rec}}`, meaning: 'Recording duration = N/fₛ.' },
      { symbol: 'N − k', meaning: 'Mirror bin (negative frequency).' },
    ],
    example: {
      problem: r`$f_s = 1000$ Hz, $N = 200$. A tone of amplitude 3 at $50$ Hz. Which bin, and what is $|X[k]|$?`,
      steps: [
        { text: 'Bin spacing.', tex: r`\Delta f = 1000/200 = 5\ \text{Hz}` },
        { text: 'Bin number.', tex: r`k = 50/5 = 10` },
        { text: 'Magnitude.', tex: r`|X[10]| = \frac{3\times200}{2} = 300` },
      ],
      answer: 'Bin 10 (and its mirror, bin 190), with |X| = 300.',
    },
    experiment: { widget: { id: 'frequency-bins' }, tasks: ['Set the tone exactly on a bin. How many bins are nonzero?', 'Move it half a bin away. How does the peak height change?', 'Double N at the same fₛ. What happens to the bin spacing?'] },
    mistakes: ['Reading bin numbers as hertz.', 'Plotting all N bins for real data and seeing a "duplicate" spectrum.', 'Forgetting the 2/N scaling and reporting huge amplitudes.'],
    applications: ['Labelling the x-axis of any FFT plot.', 'Choosing N for a required resolution.', 'Tuners and pitch detectors.', 'Measuring tone amplitudes in test equipment.'],
    quiz: [
      { kind: 'numeric', prompt: 'fₛ = 8000 Hz, N = 256. Frequency of bin 32?', answer: 1000, tolerance: 0, unit: 'Hz', explanation: '32 × 8000/256 = 1000 Hz.' },
      { kind: 'numeric', prompt: 'N = 64, real signal. Bin 60 mirrors which bin?', answer: 4, tolerance: 0, explanation: 'N − 60 = 4.' },
      { kind: 'numeric', prompt: 'N = 100, |X[5]| = 150 (exact bin). Amplitude of the tone?', answer: 3, tolerance: 0.001, explanation: '2 × 150/100 = 3.' },
    ],
    summary: ['f_k = k·fₛ/N; resolution Δf = fₛ/N = 1/duration.', 'Real signals: bins above N/2 mirror the lower half.', 'Amplitude = (2/N)|X[k]| for an on-bin tone.'],
  },

  'dft-inverse': {
    what: r`The **inverse DFT** rebuilds the samples from the bins:

$$x[n] = \frac1N\sum_{k=0}^{N-1}X[k]\,e^{+i2\pi kn/N}$$

It is the same computation as the forward DFT with two changes: the **sign of the exponent flips**, and the result is divided by $N$. The round trip $x \to X \to x$ is **exact**: no information is lost.`,
    why: r`The inverse is what makes frequency-domain processing useful: transform, modify the bins (filter, denoise, compress), transform back. It also explains why the DFT is a change of description, not an approximation.`,
    analogy: r`The forward DFT is **taking a dish apart** into its list of ingredients; the inverse is **cooking it again** from the list. With the full list nothing is lost; with some ingredients left out you get a simpler dish (a filtered signal).`,
    visual: { text: r`Compute the DFT of your samples, then the inverse. The reconstructed values match the input exactly. Try zeroing a bin before inverting to see filtering.`, widget: { id: 'dft-calculator', props: { initial: '1, 3, -2, 0, 2, -1, 0, 1' } } },
    derivation: [
      { text: 'Substitute the DFT into the proposed inverse.', tex: r`\frac1N\sum_k X[k]e^{i2\pi kn/N} = \frac1N\sum_k\sum_m x[m]e^{-i2\pi km/N}e^{i2\pi kn/N}` },
      { text: 'Swap the sums.', tex: r`= \frac1N\sum_m x[m]\sum_k e^{i2\pi k(n - m)/N}` },
      { text: 'The inner sum is N if m = n and 0 otherwise (discrete orthogonality).', tex: r`\sum_k e^{i2\pi k(n - m)/N} = N\delta_{nm}` },
      { text: 'Only m = n survives.', tex: r`= \frac1N\cdot N\cdot x[n] = x[n]\ \checkmark` },
    ],
    formulas: [{ label: 'Inverse DFT', tex: r`x[n] = \frac1N\sum_{k=0}^{N-1}X[k]e^{i2\pi kn/N}` }, { label: 'Parseval for the DFT', tex: r`\sum_n|x[n]|^2 = \frac1N\sum_k|X[k]|^2` }],
    symbols: [
      { symbol: '1/N', meaning: 'Normalisation factor (some libraries split it as 1/√N on each side).' },
      { symbol: r`e^{+i2\pi kn/N}`, meaning: 'Synthesis kernel: anticlockwise.' },
    ],
    example: {
      problem: r`Invert $X = [4, 0, 0, 0]$ ($N = 4$).`,
      steps: [{ text: 'Only k = 0 contributes, with e⁰ = 1.', tex: r`x[n] = \tfrac14\cdot4 = 1\ \text{for all } n` }],
      answer: 'x = [1, 1, 1, 1]: a constant.',
    },
    experiment: { widget: { id: 'dft-calculator', props: { initial: '1, 3, -2, 0, 2, -1, 0, 1' } }, tasks: ['Confirm the round trip reproduces the samples exactly.', 'Zero the highest-frequency bins and invert. Is the result smoother?', 'Check Parseval: sum of squares in time versus (1/N)·sum of |X|².'] },
    mistakes: ['Forgetting the 1/N (results come out N times too big).', 'Keeping the minus sign in the inverse.', 'Zeroing a bin without its mirror bin: the result becomes complex.'],
    applications: ['Frequency-domain filtering and equalization.', 'OFDM transmitters use an inverse FFT to build the waveform.', 'Image reconstruction in MRI.', 'Fast convolution (forward, multiply, inverse).'],
    quiz: [
      { kind: 'mcq', prompt: 'How does the inverse DFT differ from the forward DFT?', options: ['It uses cosines only', 'Opposite exponent sign and a 1/N factor', 'It needs N² more operations', 'It cannot be computed exactly'], answer: 1, explanation: 'Same structure, flipped sign, divided by N.' },
      { kind: 'numeric', prompt: r`$X = [8, 0, 0, 0, 0, 0, 0, 0]$. What is $x[3]$?`, answer: 1, tolerance: 0, explanation: '8/8 = 1 for every n.' },
      { kind: 'mcq', prompt: 'When filtering a real signal by zeroing bin k, you should also zero…', options: ['bin 0', 'bin N − k', 'bin k + 1', 'nothing else'], answer: 1, explanation: 'Keep Hermitian symmetry so the output stays real.' },
    ],
    summary: ['x[n] = (1/N)Σ X[k]e^{+i2πkn/N}.', 'The DFT round trip is exact.', 'Modify bins in between to filter or compress.'],
  },

  'dft-uses-limits': {
    what: r`**Uses.** The DFT turns any sampled signal into its frequency content: measuring tones, filtering, fast convolution, compression, communications, imaging.

**Limitations** you must understand to trust the result:
- **Finite resolution**: bins are $f_s/N$ apart; closer frequencies cannot be separated.
- **Spectral leakage**: a tone that does not complete a whole number of cycles in the window spreads into many bins.
- **Periodic assumption**: the DFT treats the $N$ samples as one period, so a jump between the last and first sample adds false high frequencies.
- **Aliasing**: anything above $f_s/2$ before sampling appears at the wrong frequency.
- **No timing**: one DFT of a whole recording tells you *which* frequencies occur, not *when*.
- **Cost**: a direct DFT needs $N^2$ operations, which is slow for large $N$ (solved by the FFT).`,
    why: r`Every one of these limitations has a standard fix (longer recordings, windows, anti-aliasing filters, the STFT, the FFT), all covered later. Knowing them prevents misreading spectra.`,
    analogy: r`The DFT is a **camera** for frequencies. Its resolution is limited by the exposure time (recording length); a subject that moves between frames blurs (leakage); and anything faster than the frame rate can appear as a ghost (aliasing).`,
    visual: { text: r`Leakage in action: move a tone off a bin centre and watch its energy smear into neighbouring bins.`, widget: { id: 'frequency-bins' } },
    derivation: [
      { text: 'A tone at a non-integer bin position k₀ + δ (0 < δ < 1).', tex: r`x[n] = e^{i2\pi(k_0 + \delta)n/N}` },
      { text: 'Its DFT is a geometric series.', tex: r`X[k] = \sum_{n=0}^{N-1}e^{i2\pi(k_0 + \delta - k)n/N} = \frac{1 - e^{i2\pi(k_0 + \delta - k)}}{1 - e^{i2\pi(k_0 + \delta - k)/N}}` },
      { text: 'Since δ is not an integer, the numerator is not zero for any k: every bin receives some energy.', tex: r`|X[k]| \approx N\left|\frac{\sin\pi(k_0 + \delta - k)}{\pi(k_0 + \delta - k)}\right|` },
      { text: 'This sinc-shaped spread is spectral leakage. With δ = 0 it collapses to a single bin.' },
    ],
    formulas: [{ label: 'Resolution limit', tex: r`\Delta f = \frac{f_s}{N}` }, { label: 'Leakage shape (rectangular window)', tex: r`|X[k]| \approx N\,|\operatorname{sinc}(k_0 + \delta - k)|` }],
    symbols: [
      { symbol: r`\delta`, meaning: 'Fractional bin offset of the tone.' },
      { symbol: r`\operatorname{sinc}(u)`, meaning: 'sin(πu)/(πu).' },
    ],
    example: {
      problem: r`Two tones at $1000$ Hz and $1003$ Hz are recorded for $0.1$ s. Can a DFT separate them?`,
      steps: [
        { text: 'Resolution is 1/duration.', tex: r`\Delta f = 1/0.1 = 10\ \text{Hz}` },
        { text: 'They are 3 Hz apart, less than 10 Hz.' },
      ],
      answer: 'No. You need at least about 1/3 s of data (and more in practice, because of windows).',
    },
    experiment: { widget: { id: 'frequency-bins' }, tasks: ['Find the worst-case offset for leakage (half a bin).', 'Increase N. Does leakage go away, or does it just get narrower in hertz?', 'Which limitation does the FFT solve? (Only the cost.)'] },
    mistakes: ['Believing a bigger N always fixes leakage. Windows are the real remedy.', 'Interpreting leakage side lobes as real, weak tones.', 'Expecting the FFT to have better resolution than the DFT. It computes exactly the same result.'],
    applications: ['Choosing recording lengths for tuning and measurement.', 'Designing windows (Module 8).', 'Spectrograms for time-varying signals.', 'Anti-aliasing filter design.'],
    quiz: [
      { kind: 'mcq', prompt: 'What causes spectral leakage?', options: ['Too many bits', 'A tone that does not fit a whole number of cycles in the window', 'Using the FFT', 'A sampling rate that is too high'], answer: 1, explanation: 'The periodic extension has a discontinuity.' },
      { kind: 'numeric', prompt: 'To resolve tones 2 Hz apart, the recording must be at least how many seconds long?', answer: 0.5, tolerance: 0.001, unit: 's', explanation: '1/Δf = 1/2 s.' },
      { kind: 'mcq', prompt: 'A single DFT of a 10-minute song tells you…', options: ['when each note was played', 'which frequencies occurred overall, not when', 'nothing useful', 'only the loudest moment'], answer: 1, explanation: 'Use the STFT for timing.' },
    ],
    summary: ['The DFT is exact but has limits: resolution, leakage, periodicity, aliasing, no timing, N² cost.', 'Resolution = fₛ/N = 1/duration.', 'Windows, STFT and the FFT address these limits.'],
  },
}

export default lessons
