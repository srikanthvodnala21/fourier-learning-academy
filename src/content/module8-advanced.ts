import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  stft: {
    what: r`The **Short-Time Fourier Transform (STFT)** answers the question a plain spectrum cannot: **which frequencies occur when?**

Slide a short **window** along the signal; at each position, take the Fourier transform of just the windowed piece:

$$X(m, k) = \sum_{n} x[n]\,w[n - mH]\,e^{-i2\pi kn/N}$$

Stacking these spectra side by side gives a **spectrogram**: time on the horizontal axis, frequency on the vertical axis and strength as colour (usually in dB).

The window length sets the trade-off: **long windows** give fine frequency resolution but blur timing; **short windows** pinpoint events in time but blur frequency.`,
    why: r`Real signals change: speech moves from vowel to vowel, music from note to note, a bird’s chirp sweeps upward. The spectrogram is the standard picture for all of them, used in speech recognition, music software, sonar, radar, bird-song research and seismology.`,
    analogy: r`A spectrogram is **sheet music drawn by the signal itself**: time runs left to right, pitch goes up the page, and loudness is how dark the ink is.`,
    visual: { text: r`Choose a sound and a window length. Short windows show the clicks sharply but smear the tones; long windows separate close tones but blur the clicks.`, widget: { id: 'spectrogram', props: { signal: 'chirp' } } },
    derivation: [
      { text: 'Choose a window w of length N and a hop size H between frames.', tex: r`w[n] \ne 0 \text{ only for } 0 \le n < N` },
      { text: 'Frame m is the piece of signal starting at mH, multiplied by the window.', tex: r`x_m[n] = x[n + mH]\,w[n]` },
      { text: 'Take the DFT of each frame.', tex: r`X(m, k) = \sum_{n=0}^{N-1}x[n + mH]\,w[n]\,e^{-i2\pi kn/N}` },
      { text: 'The spectrogram is the squared magnitude, usually in decibels.', tex: r`S(m, k) = 10\log_{10}|X(m, k)|^2` },
      { text: 'Time resolution ≈ N/fₛ; frequency resolution ≈ fₛ/N. Their product is fixed.', tex: r`\Delta t\cdot\Delta f \approx \frac{N}{f_s}\cdot\frac{f_s}{N} = 1` },
    ],
    formulas: [{ label: 'STFT', tex: r`X(m,k) = \sum_n x[n]\,w[n - mH]\,e^{-i2\pi kn/N}` }, { label: 'Spectrogram', tex: r`S(m,k) = |X(m,k)|^2` }, { label: 'Resolution trade-off', tex: r`\Delta t \approx N/f_s,\quad \Delta f \approx f_s/N` }],
    symbols: [
      { symbol: 'w[n]', meaning: 'Window function (e.g. Hann).' },
      { symbol: 'N', meaning: 'Window (frame) length in samples.' },
      { symbol: 'H', meaning: 'Hop size between frames.' },
      { symbol: 'm', meaning: 'Frame (time) index.' },
      { symbol: 'k', meaning: 'Frequency bin index.' },
    ],
    example: {
      problem: r`Speech sampled at $16$ kHz is analysed with $25$ ms windows and a $10$ ms hop. What are $N$, $H$, the frequency resolution and the number of frames per second?`,
      steps: [
        { text: 'Window length.', tex: r`N = 0.025\times16000 = 400` },
        { text: 'Hop size.', tex: r`H = 0.010\times16000 = 160` },
        { text: 'Frequency resolution.', tex: r`\Delta f = 16000/400 = 40\ \text{Hz}` },
        { text: 'Frames per second.', tex: r`1/0.010 = 100` },
      ],
      answer: 'N = 400, H = 160, 40 Hz resolution, 100 frames/s. These are the standard settings in speech recognition.',
    },
    experiment: { widget: { id: 'spectrogram', props: { signal: 'switch' } }, tasks: ['With the tone-and-clicks signal, find a window length that shows both clicks clearly.', 'Switch to "Two close tones" and find the shortest window that still separates them.', 'Look at the chirp: why is the line slanted?'] },
    mistakes: ['Expecting perfect time and frequency resolution at once. The uncertainty principle forbids it.', 'Using a rectangular window: strong side lobes leak into the picture.', 'Forgetting that the colour scale is usually logarithmic (dB).'],
    applications: ['Speech recognition front ends (mel spectrograms).', 'Music analysis and audio editing software.', 'Sonar, radar and bat echolocation research.', 'Vibration monitoring of machines that change speed.', 'Gravitational-wave detection (the "chirp").'],
    quiz: [
      { kind: 'mcq', prompt: 'A longer STFT window gives…', options: ['better time resolution', 'better frequency resolution', 'better both', 'no change'], answer: 1, explanation: 'Δf ≈ fₛ/N gets smaller as N grows; time blurs.' },
      { kind: 'numeric', prompt: r`$f_s = 8000$ Hz, window $N = 256$. Frequency resolution in Hz?`, answer: 31.25, tolerance: 0.01, unit: 'Hz', explanation: '8000 / 256 = 31.25 Hz.' },
      { kind: 'mcq', prompt: 'On a spectrogram, a rising whistle appears as…', options: ['a horizontal line', 'a vertical line', 'a line slanting upward', 'a blank area'], answer: 2, explanation: 'Its frequency increases with time.' },
    ],
    summary: ['The STFT takes Fourier transforms of short windowed frames.', 'A spectrogram shows frequency versus time with colour for strength.', 'Window length trades time resolution for frequency resolution.'],
  },

  windows: {
    what: r`A **window function** $w[n]$ tapers a block of samples smoothly to zero at both ends before the DFT. Cutting a signal abruptly (the **rectangular** window) creates jumps at the edges, which spread energy into far-away bins: **leakage**.

The classic windows:
- **Hann**: $w[n] = 0.5 - 0.5\cos\frac{2\pi n}{N-1}$. A good default.
- **Hamming**: $w[n] = 0.54 - 0.46\cos\frac{2\pi n}{N-1}$. Lower first side lobe, but its far side lobes decay slowly.
- **Blackman**: $w[n] = 0.42 - 0.5\cos\frac{2\pi n}{N-1} + 0.08\cos\frac{4\pi n}{N-1}$. Very low side lobes, wider main lobe.

Every window trades **main-lobe width** (ability to separate close frequencies) against **side-lobe level** (ability to see weak tones next to strong ones).`,
    why: r`Almost every practical FFT is windowed. The right window can reveal a quiet tone 80 dB below a loud one; the wrong one hides it completely. Windowing is also central to the STFT and to filter design.`,
    analogy: r`Windowing is like **fading a song in and out** instead of cutting it with scissors. A hard cut makes a click (a burst of all frequencies). A gentle fade avoids the click, at the cost of slightly blurring the beginning and end.`,
    visual: { text: r`Compare windows in time (top) and in frequency (bottom, in dB). Watch how the side lobes drop as the main lobe widens.`, widget: { id: 'windows', props: { focus: 'windows' } } },
    derivation: [
      { text: 'Windowing multiplies the signal by w in time.', tex: r`x_w[n] = x[n]\,w[n]` },
      { text: 'Multiplication in time is convolution in frequency.', tex: r`X_w = X * W` },
      { text: 'So every spectral line is replaced by a copy of the window’s spectrum W.' },
      { text: 'The rectangular window has the narrowest main lobe but side lobes only 13 dB down, decaying slowly (1/f).', tex: r`|W_{\text{rect}}(f)| \propto \left|\frac{\sin(\pi fN)}{\sin(\pi f)}\right|` },
      { text: 'The Hann window is a sum of three shifted rectangle spectra that cancel each other’s side lobes: first side lobe −31 dB, decaying fast (1/f³).' },
      { text: 'Windows reduce the total gain. Correct amplitudes by dividing by the coherent gain.', tex: r`\text{CG} = \frac1N\sum_n w[n]\quad(\text{Hann} \approx 0.5)` },
    ],
    formulas: [
      { label: 'Hann', tex: r`w[n] = 0.5 - 0.5\cos\frac{2\pi n}{N-1}` },
      { label: 'Hamming', tex: r`w[n] = 0.54 - 0.46\cos\frac{2\pi n}{N-1}` },
      { label: 'Blackman', tex: r`w[n] = 0.42 - 0.5\cos\frac{2\pi n}{N-1} + 0.08\cos\frac{4\pi n}{N-1}` },
      { label: 'Coherent gain', tex: r`\text{CG} = \frac1N\sum_{n}w[n]` },
    ],
    symbols: [
      { symbol: 'w[n]', meaning: 'Window value at sample n (0 to 1).' },
      { symbol: 'main lobe', meaning: 'Central peak of the window spectrum: sets resolution.' },
      { symbol: 'side lobes', meaning: 'Smaller ripples: set how far leakage reaches.' },
      { symbol: 'CG', meaning: 'Coherent gain: average window value.' },
    ],
    example: {
      problem: r`A Hann-windowed FFT of $N = 1024$ shows a peak $|X[k]| = 256$ for an on-bin tone. What is the tone’s amplitude?`,
      steps: [
        { text: 'Without a window: A = 2|X|/N. With a window, also divide by CG ≈ 0.5.', tex: r`A = \frac{2|X[k]|}{N\cdot\text{CG}} = \frac{2\times256}{1024\times0.5}` },
        { text: 'Evaluate.', tex: r`A = 1` },
      ],
      answer: 'Amplitude 1.',
    },
    experiment: { widget: { id: 'windows', props: { focus: 'windows' } }, tasks: ['Which window has the highest first side lobe? Which the lowest?', 'Compare main-lobe widths of rectangular and Blackman.', 'Switch to the leakage view, add the −40 dB weak tone and find the windows that reveal it.'] },
    mistakes: ['Not windowing at all when the signal does not fit the frame exactly.', 'Forgetting to correct the amplitude for the window’s gain.', 'Choosing a wide-main-lobe window when you need to separate close tones of similar strength.'],
    applications: ['Spectrum analysers (selectable windows).', 'STFT and spectrograms (Hann is standard).', 'FIR filter design by the window method.', 'Radar and sonar side-lobe control.'],
    quiz: [
      { kind: 'mcq', prompt: 'What does a window mainly reduce?', options: ['Aliasing', 'Spectral leakage (side lobes)', 'Quantization noise', 'Computation time'], answer: 1, explanation: 'Tapering removes the edge jumps that cause leakage.' },
      { kind: 'mcq', prompt: 'Which window has the lowest side lobes?', options: ['Rectangular', 'Hann', 'Hamming', 'Blackman'], answer: 3, explanation: 'Blackman: about −58 dB, but with the widest main lobe of the four.' },
      { kind: 'numeric', prompt: r`What is the Hann window value at the centre $n = (N-1)/2$?`, answer: 1, tolerance: 0.001, explanation: r`$0.5 - 0.5\cos\pi = 1$.` },
    ],
    summary: ['Windows taper the frame edges to reduce leakage.', 'Trade-off: main-lobe width vs side-lobe level.', 'Hann is a good default; Blackman for high dynamic range; correct amplitudes by the coherent gain.'],
  },

  'leakage-resolution': {
    what: r`**Spectral leakage**: when a tone does not complete a whole number of cycles in the analysis window, its energy spreads into neighbouring (and distant) bins instead of a single one.

**Frequency resolution**: the ability to tell two nearby frequencies apart. It is set by the **observation time** $T = N/f_s$:
$$\Delta f \approx \frac{1}{T}$$
multiplied by a factor that depends on the window (about 1 for rectangular, 2 for Hann, 3 for Blackman, measured at the main lobe’s width).

Resolution and leakage pull in opposite directions: the window that leaks least has the widest main lobe and so the poorest resolution.`,
    why: r`These two effects explain most surprises in FFT plots: phantom side peaks, tones that seem weaker than they are, and two tones that show up as one. Choosing $N$ and the window is always a balance between them.`,
    analogy: r`Resolution is like the **sharpness of a camera lens**: two stars close together blur into one if the lens is too small (the observation is too short). Leakage is like **glare**: a bright star’s light spills over and hides faint stars nearby.`,
    visual: { text: r`Leakage focus: slide a tone between bins and compare the windows. Then switch on the weak tone six bins away and see which windows let it show through the leakage.`, widget: { id: 'windows', props: { focus: 'leakage' } } },
    derivation: [
      { text: 'A tone at fractional bin position k₀ + δ in a rectangular window gives a Dirichlet-kernel spectrum.', tex: r`|X[k]| = \left|\frac{\sin\big(\pi(k_0 + \delta - k)\big)}{\sin\big(\pi(k_0 + \delta - k)/N\big)}\right|` },
      { text: 'For δ = 0 every bin except k₀ falls on a zero of the kernel: no leakage.' },
      { text: 'For δ = ½ the peak drops by about 3.9 dB (scalloping loss) and the energy spreads.', tex: r`\frac{|X|_{\delta = 1/2}}{|X|_{\delta = 0}} \approx \frac{2}{\pi} \approx 0.64` },
      { text: 'Two tones are resolved roughly when they are separated by more than the main-lobe half-width.', tex: r`|f_1 - f_2| \gtrsim \frac{c_w}{T}` },
    ],
    formulas: [{ label: 'Resolution', tex: r`\Delta f \approx \frac{c_w\,f_s}{N} = \frac{c_w}{T}` }, { label: 'Worst-case scalloping loss (rectangular)', tex: r`20\log_{10}\tfrac{2}{\pi} \approx -3.9\ \text{dB}` }],
    symbols: [
      { symbol: 'T', meaning: 'Observation time N/fₛ.' },
      { symbol: r`c_w`, meaning: 'Window factor (≈1 rectangular, ≈2 Hann, ≈3 Blackman).' },
      { symbol: r`\delta`, meaning: 'Fractional offset of the tone from a bin centre.' },
    ],
    example: {
      problem: r`You must separate tones at $440$ Hz and $444$ Hz using a Hann window. How long must you record?`,
      steps: [
        { text: 'Separation 4 Hz; Hann needs about 2/T.', tex: r`\frac{2}{T} \le 4\ \text{Hz} \Rightarrow T \ge 0.5\ \text{s}` },
      ],
      answer: 'At least about 0.5 s.',
    },
    experiment: { widget: { id: 'windows', props: { focus: 'leakage' } }, tasks: ['Move the tone half a bin off-centre. How much does the rectangular peak drop?', 'Read each window’s main-lobe width. Which one would separate two close tones best?', 'Switch on the weak tone. Which windows reveal it, and which bury it in leakage?'] },
    mistakes: ['Thinking a higher sampling rate improves resolution. Only longer observation does.', 'Interpreting leakage side lobes as real tones.', 'Expecting zero padding to fix resolution. It does not (next lesson).'],
    applications: ['Choosing FFT sizes in spectrum analysers.', 'Musical tuners need long enough windows.', 'Vibration analysis of closely spaced machine frequencies.', 'Radar Doppler resolution set by dwell time.'],
    quiz: [
      { kind: 'mcq', prompt: 'Frequency resolution is mainly set by…', options: ['the sampling rate', 'the observation time', 'the bit depth', 'the FFT algorithm'], answer: 1, explanation: 'Δf ≈ 1/T.' },
      { kind: 'numeric', prompt: 'Rectangular window, 0.2 s of data. Approximate resolution?', answer: 5, tolerance: 0.01, unit: 'Hz', explanation: '1/0.2 = 5 Hz.' },
      { kind: 'mcq', prompt: 'Leakage happens when…', options: ['the tone fits a whole number of cycles in the window', 'the tone does not fit a whole number of cycles in the window', 'the signal is real', 'N is a power of two'], answer: 1, explanation: 'The implied periodic extension has a jump.' },
    ],
    summary: ['Leakage spreads off-bin tones into many bins.', 'Resolution ≈ (window factor)/(observation time).', 'Low-leakage windows cost resolution.'],
  },

  'zero-padding': {
    what: r`**Zero padding** appends zeros to the samples before the DFT, for example padding 100 samples to 1024.

This makes the DFT evaluate the **same underlying spectrum** at more closely spaced frequencies: it **interpolates** the spectrum, producing a smoother curve and a more accurate estimate of peak positions.

It does **not** add information, so it does **not** improve true frequency resolution: two tones too close to separate with 100 samples remain inseparable after padding.`,
    why: r`Zero padding is used constantly: to reach a power-of-two length for the FFT, to make peaks easier to locate precisely, to avoid wrap-around in fast convolution, and to get smoother plots. Knowing what it does not do avoids a classic misconception.`,
    analogy: r`It is like **zooming in on a digital photo**: the image becomes bigger and smoother (interpolated), but no hidden details appear. Detail (resolution) comes only from a better original picture (a longer recording).`,
    visual: { text: r`Increase the padding factor. The spectrum gets more points and looks smoother, but the width of each peak (set by the original data length) does not change.`, widget: { id: 'windows', props: { focus: 'zeropad' } } },
    derivation: [
      { text: 'The DTFT of N samples is a continuous function of frequency.', tex: r`X(\nu) = \sum_{n=0}^{N-1}x[n]e^{-i2\pi\nu n}` },
      { text: 'An N-point DFT samples it at N frequencies.', tex: r`X[k] = X(k/N)` },
      { text: 'Padding to M > N adds zero terms, which change nothing in the sum…', tex: r`X_M[k] = \sum_{n=0}^{M-1}x_{\text{pad}}[n]e^{-i2\pi kn/M} = \sum_{n=0}^{N-1}x[n]e^{-i2\pi kn/M}` },
      { text: '…but now the same curve is sampled at M points instead of N.', tex: r`X_M[k] = X(k/M)` },
      { text: 'The curve itself, and the width of its peaks (≈ 1/N), is unchanged.' },
    ],
    formulas: [{ label: 'Padded DFT samples the same DTFT', tex: r`X_M[k] = X(\nu)\big|_{\nu = k/M}` }, { label: 'Display spacing vs true resolution', tex: r`\text{bin spacing} = \frac{f_s}{M},\qquad \text{resolution} \approx \frac{f_s}{N}` }],
    symbols: [
      { symbol: 'N', meaning: 'Number of real data samples.' },
      { symbol: 'M', meaning: 'Padded length (M ≥ N).' },
      { symbol: r`X(\nu)`, meaning: 'DTFT: the continuous underlying spectrum.' },
    ],
    example: {
      problem: r`$N = 200$ samples at $f_s = 1$ kHz are padded to $M = 2048$. What are the bin spacing and the true resolution?`,
      steps: [
        { text: 'Bin spacing.', tex: r`1000/2048 \approx 0.49\ \text{Hz}` },
        { text: 'True resolution.', tex: r`1000/200 = 5\ \text{Hz}` },
      ],
      answer: 'Bins every 0.49 Hz, but tones closer than ~5 Hz still cannot be separated.',
    },
    experiment: { widget: { id: 'windows', props: { focus: 'zeropad' } }, tasks: ['Pad by 8×. Does the peak get narrower in hertz?', 'Put the tone between bins. Compare the raw bins with the padded curve: which shows the true peak position better?', 'Why might you pad to a power of two?'] },
    mistakes: ['Claiming zero padding increases resolution.', 'Forgetting to window before padding (the jump to zero causes leakage).', 'Comparing padded and unpadded magnitudes without adjusting for the same N in scaling.'],
    applications: ['Power-of-two FFT sizes.', 'Precise peak frequency estimation.', 'Linear (non-circular) fast convolution.', 'Smoother spectrum displays.'],
    quiz: [
      { kind: 'mcq', prompt: 'Zero padding…', options: ['improves true frequency resolution', 'interpolates the spectrum on a finer grid without adding information', 'removes leakage', 'removes aliasing'], answer: 1, explanation: 'Same information, more sample points of the same curve.' },
      { kind: 'numeric', prompt: '512 samples padded to 4096. By what factor does the number of bins increase?', answer: 8, tolerance: 0, explanation: '4096 / 512 = 8.' },
      { kind: 'mcq', prompt: 'What actually improves frequency resolution?', options: ['More zero padding', 'A longer recording', 'A faster FFT', 'More bits'], answer: 1, explanation: 'Resolution ≈ 1/observation time.' },
    ],
    summary: ['Zero padding samples the same spectrum more densely.', 'It smooths plots and helps locate peaks, but does not add resolution.', 'True resolution needs more real data.'],
  },

  wavelets: {
    what: r`The **wavelet transform** analyses a signal with short, oscillating pulses called **wavelets**, instead of everlasting sine waves. A single **mother wavelet** $\psi(t)$ is **shifted** (to look at different times) and **scaled** (stretched or squeezed, to look at different frequencies).

- **Continuous Wavelet Transform (CWT)**:
$$W(a, b) = \frac{1}{\sqrt{a}}\int x(t)\,\overline{\psi\!\left(\frac{t - b}{a}\right)}dt$$
with scale $a$ and position $b$. It produces a **scalogram**: a time–scale picture.
- **Discrete Wavelet Transform (DWT)**: uses only scales $2^j$ and shifts on a matching grid. It is computed with a cascade of low-pass and high-pass filters and downsampling. The simplest example is the **Haar** wavelet: averages and differences of neighbouring samples.`,
    why: r`Wavelets adapt their resolution to the frequency: **long windows for low frequencies, short windows for high frequencies**. That suits natural signals, which have slow trends and sudden events, and it makes wavelets excellent for detecting transients, denoising and compression (JPEG 2000).`,
    analogy: r`Fourier uses one **fixed-size magnifying glass** for everything. Wavelets use a **zoom lens**: wide angle to see slow, broad features, close-up to see quick, sharp details.`,
    visual: { text: r`CWT: a signal and its scalogram (time across, frequency up). DWT: the Haar transform splits a noisy signal into an approximation and layers of detail; zero the small details and reconstruct a cleaner signal.`, widget: { id: 'wavelet', props: { mode: 'cwt' } } },
    derivation: [
      { text: 'Choose a mother wavelet with zero average, e.g. the Morlet wavelet (a Gaussian-windowed sine).', tex: r`\psi(t) = e^{-t^2/2}e^{i\omega_0t}` },
      { text: 'Build a family by scaling by a and shifting by b. The factor 1/√a keeps the energy equal.', tex: r`\psi_{a,b}(t) = \frac{1}{\sqrt a}\psi\!\left(\frac{t - b}{a}\right)` },
      { text: 'Each coefficient is the inner product of the signal with one family member.', tex: r`W(a,b) = \langle x, \psi_{a,b}\rangle` },
      { text: 'Haar DWT step: pairwise averages (approximation) and differences (detail), scaled by 1/√2.', tex: r`a_k = \frac{x_{2k} + x_{2k+1}}{\sqrt2},\qquad d_k = \frac{x_{2k} - x_{2k+1}}{\sqrt2}` },
      { text: 'Repeat on the approximation to get coarser levels. The step is perfectly invertible.', tex: r`x_{2k} = \frac{a_k + d_k}{\sqrt2},\quad x_{2k+1} = \frac{a_k - d_k}{\sqrt2}` },
    ],
    formulas: [{ label: 'CWT', tex: r`W(a,b) = \frac{1}{\sqrt a}\int x(t)\overline{\psi\!\left(\tfrac{t-b}{a}\right)}dt` }, { label: 'Haar step', tex: r`a_k = \tfrac{x_{2k} + x_{2k+1}}{\sqrt2},\quad d_k = \tfrac{x_{2k} - x_{2k+1}}{\sqrt2}` }],
    symbols: [
      { symbol: r`\psi`, meaning: 'Mother wavelet.' },
      { symbol: 'a', meaning: 'Scale: larger a = stretched wavelet = lower frequency.' },
      { symbol: 'b', meaning: 'Position (time shift).' },
      { symbol: r`a_k, d_k`, meaning: 'Approximation and detail coefficients of the DWT.' },
    ],
    example: {
      problem: r`Apply one Haar step to $x = [4, 6, 10, 10]$.`,
      steps: [
        { text: 'Approximations.', tex: r`a = \left[\tfrac{10}{\sqrt2},\ \tfrac{20}{\sqrt2}\right] \approx [7.07,\ 14.14]` },
        { text: 'Details.', tex: r`d = \left[\tfrac{-2}{\sqrt2},\ 0\right] \approx [-1.41,\ 0]` },
        { text: 'The flat region (10, 10) gives a zero detail: smooth parts compress well.' },
      ],
      answer: 'a ≈ [7.07, 14.14], d ≈ [−1.41, 0].',
    },
    experiment: { widget: { id: 'wavelet', props: { mode: 'dwt' } }, tasks: ['Raise the threshold so most detail coefficients are dropped. How good is the reconstruction?', 'In CWT mode, find the two clicks in the scalogram. Why are they thin vertical lines?', 'Why do small scales show the sudden events best?'] },
    mistakes: ['Thinking wavelets replace Fourier analysis. They complement it.', 'Reading scale as frequency directly: frequency is roughly proportional to 1/scale.', 'Assuming any function can be a wavelet. It must have zero mean and decay quickly.'],
    applications: ['JPEG 2000 image compression.', 'Denoising of signals and images.', 'ECG and EEG analysis (detecting spikes).', 'Seismic and geophysical analysis.', 'Fingerprint compression (FBI WSQ standard).'],
    quiz: [
      { kind: 'mcq', prompt: 'In the CWT, a larger scale a looks at…', options: ['higher frequencies', 'lower frequencies', 'only DC', 'negative times'], answer: 1, explanation: 'Stretching the wavelet lowers its frequency.' },
      { kind: 'numeric', prompt: r`Haar detail of the pair $(5, 5)$?`, answer: 0, tolerance: 0, explanation: 'Difference is zero.' },
      { kind: 'mcq', prompt: 'Which standard uses wavelets for image compression?', options: ['JPEG (baseline)', 'JPEG 2000', 'PNG', 'GIF'], answer: 1, explanation: 'Baseline JPEG uses the DCT; JPEG 2000 uses wavelets.' },
    ],
    summary: ['Wavelets are shifted and scaled copies of a short mother wavelet.', 'The CWT gives a scalogram; the DWT uses filter banks (e.g. Haar).', 'Wavelets adapt resolution: short for high frequencies, long for low.'],
  },

  'fourier-vs-wavelet': {
    what: r`Both transforms describe a signal with a set of basis functions, but different ones:

| | Fourier / STFT | Wavelet |
|---|---|---|
| Basis | sines (everlasting, or fixed-length windows) | short wavelets, shifted and scaled |
| Resolution | same Δt and Δf everywhere | fine time at high frequency, fine frequency at low frequency |
| Best for | steady tones, periodic signals, filtering | transients, edges, multi-scale structure |
| Picture | spectrum / spectrogram | scalogram |
| Fast algorithm | FFT: $O(N\log N)$ | fast DWT: $O(N)$ |

Neither is better in general: they answer different questions.`,
    why: r`Choosing the right tool saves time and gives clearer results. For a steady musical note, Fourier gives the sharpest picture. For a heartbeat with sudden spikes, or an image with edges, wavelets are often more efficient.`,
    analogy: r`Fourier is a **tuning fork set**: perfect for identifying steady pitches. Wavelets are a **set of drumsticks of different sizes**: good for detecting when and how sharply something was hit.`,
    visual: { text: r`Compare the spectrogram (fixed tiles) and the scalogram (tiles that are narrow in time at high frequency, wide at low frequency) on the same signal: a 12 Hz tone, then a 60 Hz tone, plus two sharp clicks. Change the STFT window and see that no single length suits both.`, widget: { id: 'wavelet', props: { mode: 'cwt', compare: true } } },
    derivation: [
      { text: 'The STFT tiles the time–frequency plane with identical rectangles.', tex: r`\Delta t = \text{const},\quad \Delta f = \text{const}` },
      { text: 'The wavelet transform at scale a has time width ∝ a and frequency width ∝ 1/a.', tex: r`\Delta t \propto a,\quad \Delta f \propto \tfrac1a` },
      { text: 'Both obey the same uncertainty limit: each tile has area at least about 1/(4π).', tex: r`\Delta t\cdot\Delta f \ge \frac{1}{4\pi}` },
      { text: 'Wavelets keep the relative bandwidth Δf/f constant ("constant-Q"), like the musical octave scale.', tex: r`\frac{\Delta f}{f} = \text{const}` },
    ],
    formulas: [{ label: 'STFT tiling', tex: r`\Delta t,\ \Delta f\ \text{fixed}` }, { label: 'Wavelet tiling (constant Q)', tex: r`\Delta f \propto f,\quad \Delta t \propto 1/f` }],
    symbols: [
      { symbol: 'Q', meaning: 'Quality factor f/Δf: constant for wavelets.' },
      { symbol: 'tile', meaning: 'A time–frequency cell of size Δt × Δf.' },
    ],
    example: {
      problem: 'An ECG has a slow baseline drift (0.3 Hz) and sharp QRS spikes (~20 ms). Which transform suits each feature?',
      steps: [
        { text: 'Drift: steady and low-frequency. Long windows (or wavelets at large scales) capture it.' },
        { text: 'Spikes: short events. Short wavelets (small scales) localise them; a long FFT would smear them.' },
      ],
      answer: 'Wavelets handle both at once; a single-window STFT must compromise.',
    },
    experiment: { widget: { id: 'wavelet', props: { mode: 'cwt', compare: true } }, tasks: ['Where is the click sharper: spectrogram or scalogram?', 'Where is the frequency of the slow 12 Hz tone sharper: spectrogram or scalogram?', 'Explain the difference using the tile shapes.'] },
    mistakes: ['Assuming wavelets break the uncertainty principle. They only reshape the tiles.', 'Using wavelets for steady periodic signals where Fourier is clearer.', 'Comparing scalograms and spectrograms without accounting for the log-like frequency axis of wavelets.'],
    applications: ['Audio: Fourier for pitch, wavelets for onset detection.', 'Images: DCT (JPEG) vs wavelets (JPEG 2000).', 'Biomedical: wavelets for spikes, Fourier for rhythms.', 'Fault detection in machines: both.'],
    quiz: [
      { kind: 'mcq', prompt: 'Which transform uses the same time resolution at all frequencies?', options: ['STFT', 'Wavelet transform'], answer: 0, explanation: 'Fixed window length.' },
      { kind: 'mcq', prompt: 'For detecting a brief glitch in a long recording, the better choice is usually…', options: ['a single long FFT', 'a wavelet transform', 'a Fourier series', 'the Laplace transform'], answer: 1, explanation: 'Short wavelets localise transients.' },
      { kind: 'mcq', prompt: 'Do wavelets beat the uncertainty principle?', options: ['Yes', 'No: they reshape the tiles, the area limit remains'], answer: 1, explanation: 'Δt·Δf ≥ 1/(4π) still holds.' },
    ],
    summary: ['Fourier/STFT: fixed resolution, ideal for steady tones.', 'Wavelets: multi-resolution, ideal for transients and edges.', 'Both obey the same uncertainty limit.'],
  },

  'laplace-z': {
    what: r`Two close relatives of the Fourier transform are used to analyse **systems**:

- The **Laplace transform** (continuous time) replaces $i\omega$ with a complex variable $s = \sigma + i\omega$:
$$X(s) = \int_0^{\infty}x(t)e^{-st}dt$$
The extra $e^{-\sigma t}$ lets it handle growing or decaying signals and initial conditions. On the line $\sigma = 0$ (the imaginary axis) it becomes the Fourier transform.

- The **Z-transform** (discrete time) replaces $e^{i\omega}$ with a complex variable $z = re^{i\omega}$:
$$X(z) = \sum_{n=0}^{\infty}x[n]z^{-n}$$
On the **unit circle** $|z| = 1$ it becomes the discrete-time Fourier transform.

Systems are described by **poles** (where the transform blows up) and **zeros** (where it vanishes). Their positions decide stability and frequency response.`,
    why: r`Fourier tells you what a system does to steady sinusoids. Laplace and Z go further: they reveal whether a system is **stable**, how it **rings** or **decays**, and how to design **filters and controllers**. Fourier is their slice along the frequency axis.`,
    analogy: r`Fourier looks at a landscape along **one road** (the frequency axis). Laplace and Z let you fly over **the whole map**: mountains (poles) and valleys (zeros) near the road shape what you see from it.`,
    visual: { text: r`Drag a pole pair. In Laplace mode the frequency response is read along the imaginary axis; in Z mode, around the unit circle. Move the pole into the right half-plane (or outside the circle) and watch the impulse response grow.`, widget: { id: 's-plane', props: { mode: 'laplace' } } },
    derivation: [
      { text: 'Laplace transform of a decaying exponential.', tex: r`\mathcal L\{e^{-at}\} = \int_0^\infty e^{-(s + a)t}dt = \frac{1}{s + a}` },
      { text: 'Its pole is at s = −a. Setting s = i2πf gives the Fourier transform from Module 5.', tex: r`X(f) = \frac{1}{a + i2\pi f}` },
      { text: 'A system is stable when all poles are in the left half-plane (Re s < 0).' },
      { text: 'Z-transform of aⁿ (n ≥ 0) is a geometric series.', tex: r`\sum_{n\ge0}a^nz^{-n} = \frac{1}{1 - az^{-1}},\quad |z| > |a|` },
      { text: 'Its pole is at z = a; a discrete system is stable when all poles lie inside the unit circle.', tex: r`|a| < 1` },
    ],
    formulas: [{ label: 'Laplace', tex: r`X(s) = \int_0^\infty x(t)e^{-st}dt,\quad s = \sigma + i\omega` }, { label: 'Z-transform', tex: r`X(z) = \sum_{n\ge0}x[n]z^{-n}` }, { label: 'Links to Fourier', tex: r`X(s)\big|_{s = i\omega},\qquad X(z)\big|_{z = e^{i\omega}}` }],
    symbols: [
      { symbol: 's', meaning: 'Complex frequency σ + iω (Laplace).' },
      { symbol: 'z', meaning: 'Complex variable re^{iω} (Z-transform).' },
      { symbol: 'pole', meaning: 'Value where the transfer function becomes infinite.' },
      { symbol: 'zero', meaning: 'Value where the transfer function is zero.' },
      { symbol: r`\sigma`, meaning: 'Growth/decay rate.' },
    ],
    example: {
      problem: r`A digital filter is $y[n] = x[n] + 0.9\,y[n-1]$. Find its transfer function and decide whether it is stable.`,
      steps: [
        { text: 'Take Z-transforms: a delay becomes multiplication by z⁻¹.', tex: r`Y(z) = X(z) + 0.9z^{-1}Y(z)` },
        { text: 'Solve for H = Y/X.', tex: r`H(z) = \frac{1}{1 - 0.9z^{-1}}` },
        { text: 'Pole at z = 0.9, inside the unit circle.' },
      ],
      answer: 'Stable, with a pole at 0.9 (a low-pass filter: strongest gain at z = 1, i.e. DC).',
    },
    experiment: { widget: { id: 's-plane', props: { mode: 'z' } }, tasks: ['Move a pole close to the unit circle. What happens to the frequency response there?', 'Move the pole’s angle. Where does the peak of the frequency response move?', 'Move a pole outside the circle. What does the impulse response do?'] },
    mistakes: ['Thinking the Laplace and Z-transforms are unrelated to Fourier.', 'Forgetting the region of convergence: the same formula can describe different signals.', 'Mixing up stability rules: left half-plane (Laplace) vs inside the unit circle (Z).'],
    applications: ['Control systems design (Laplace).', 'Digital filter design (Z): IIR filters, equalizers.', 'Circuit analysis with initial conditions.', 'Stability analysis of feedback systems.'],
    quiz: [
      { kind: 'mcq', prompt: 'The Fourier transform is the Laplace transform evaluated on…', options: ['the real axis', 'the imaginary axis s = iω', 'the unit circle', 's = 0 only'], answer: 1, explanation: 'Set σ = 0.' },
      { kind: 'mcq', prompt: 'A discrete-time system is stable if its poles are…', options: ['outside the unit circle', 'inside the unit circle', 'on the real axis', 'at z = 0 only'], answer: 1, explanation: 'Then the impulse response decays.' },
      { kind: 'numeric', prompt: r`Pole location (in $s$) of $1/(s + 3)$?`, answer: -3, tolerance: 0, explanation: 'Denominator zero at s = −3.' },
    ],
    summary: ['Laplace: s = σ + iω; Fourier is the slice σ = 0.', 'Z: z = re^{iω}; the DTFT is the unit circle.', 'Poles and zeros determine stability and frequency response.'],
  },

  'convolution-correlation': {
    what: r`**Convolution** slides one signal, **flipped**, across another and sums the products:
$$(x * h)[n] = \sum_m x[m]\,h[n - m]$$
It describes **filtering**: what a system with impulse response $h$ does to $x$.

**Cross-correlation** slides one signal **without flipping** and measures similarity at each lag:
$$r_{xy}[\ell] = \sum_n x[n + \ell]\,y[n]$$
A peak at lag $\ell$ means "$x$ contains a copy of $y$ shifted by $\ell$". **Autocorrelation** correlates a signal with itself and reveals periodicity.

Both have Fourier shortcuts:
$$x * h \leftrightarrow XH,\qquad r_{xy} \leftrightarrow X\,\overline{Y}$$`,
    why: r`Convolution is filtering; correlation is **detection and alignment**: finding an echo in radar, a known code in a radio signal, the delay between two microphones, or the pitch period of a voice. The FFT versions make both fast.`,
    analogy: r`Correlation is **sliding a stencil across a page** to find where a pattern appears: the match is best where every hole lines up with ink. Convolution is the same, except the stencil is first turned around, because that is how a system’s memory adds up past inputs.`,
    visual: { text: r`A known pulse is hidden in noise with an unknown delay. Slide the template; the correlation peak reveals the delay even when the pulse is invisible to the eye.`, widget: { id: 'correlation' } },
    derivation: [
      { text: 'Cross-correlation written as a convolution with a flipped signal.', tex: r`r_{xy}[\ell] = \sum_n x[n]\,y[n - \ell] = (x * \tilde y)[\ell],\quad \tilde y[n] = y[-n]` },
      { text: 'Flipping in time conjugates the spectrum (for real y).', tex: r`\tilde y \leftrightarrow \overline{Y}` },
      { text: 'So correlation is multiplication by the conjugate spectrum.', tex: r`r_{xy} \leftrightarrow X\,\overline{Y}` },
      { text: 'Autocorrelation’s transform is the power spectrum (Wiener–Khinchin).', tex: r`r_{xx} \leftrightarrow |X|^2` },
    ],
    formulas: [{ label: 'Convolution', tex: r`(x * h)[n] = \sum_m x[m]h[n - m]` }, { label: 'Cross-correlation', tex: r`r_{xy}[\ell] = \sum_n x[n + \ell]y[n]` }, { label: 'Fourier shortcuts', tex: r`x * h \leftrightarrow XH,\quad r_{xy} \leftrightarrow X\overline Y,\quad r_{xx} \leftrightarrow |X|^2` }],
    symbols: [
      { symbol: r`\ell`, meaning: 'Lag (shift) in samples.' },
      { symbol: r`r_{xy}`, meaning: 'Cross-correlation of x and y.' },
      { symbol: r`r_{xx}`, meaning: 'Autocorrelation.' },
    ],
    example: {
      problem: r`Correlate $x = [0, 0, 1, 2, 0]$ with the template $y = [1, 2]$. At which lag is the peak?`,
      steps: [
        { text: 'Lag ℓ aligns y[0] with x[ℓ]: r[ℓ] = x[ℓ]·1 + x[ℓ+1]·2.' },
        { text: 'Evaluate.', tex: r`r[0] = 0,\ r[1] = 2,\ r[2] = 1 + 4 = 5,\ r[3] = 2` },
      ],
      answer: 'The peak is at lag 2: the template starts at sample 2.',
    },
    experiment: { widget: { id: 'correlation' }, tasks: ['Raise the noise until the pulse is invisible. Is the correlation peak still clear?', 'Press “Hide it somewhere else” and check the peak follows the new delay.', 'Try the Barker code, the chirp and the plain tone at high noise. Which template is the most reliable, and why does a plain tone give ambiguous peaks?'] },
    mistakes: ['Confusing convolution and correlation (the flip).', 'Using circular FFT correlation without zero padding, which wraps lags around.', 'Expecting the peak height to be meaningful without normalisation.'],
    applications: ['Radar and sonar matched filtering.', 'GPS receivers find satellite codes by correlation.', 'Pitch detection with autocorrelation.', 'Time-delay estimation between microphones.', 'Template matching in images.'],
    quiz: [
      { kind: 'mcq', prompt: 'The difference between convolution and correlation is…', options: ['correlation flips one signal', 'convolution flips one signal', 'they are identical', 'correlation uses FFTs only'], answer: 1, explanation: 'Convolution uses h[n − m]: flipped.' },
      { kind: 'mcq', prompt: 'The Fourier transform of an autocorrelation is…', options: ['the phase spectrum', 'the power spectrum |X|²', 'zero', 'the signal itself'], answer: 1, explanation: 'Wiener–Khinchin theorem.' },
      { kind: 'numeric', prompt: 'A correlation peak is at lag 480 samples, fₛ = 48 kHz. Delay in milliseconds?', answer: 10, tolerance: 0.01, unit: 'ms', explanation: '480/48000 = 0.01 s.' },
    ],
    summary: ['Convolution (flip, slide, sum) = filtering.', 'Correlation (slide, sum) = similarity and delay.', 'Fourier: XH for convolution, X·conj(Y) for correlation.'],
  },

  filtering: {
    what: r`**Frequency-domain filtering**: transform the signal, multiply the spectrum by a **frequency response** $H(f)$ that keeps some frequencies and removes others, then transform back.

$$Y(f) = H(f)\,X(f)$$

The four basic types:
- **Low-pass**: keeps frequencies below a cut-off $f_c$ (smoothing, removing hiss).
- **High-pass**: keeps frequencies above $f_c$ (removing rumble, drift; finding edges).
- **Band-pass**: keeps a band $f_1 < f < f_2$ (tuning to one station).
- **Band-stop (notch)**: removes a band (killing 50/60 Hz hum).

An **ideal** filter (a brick wall) cannot be built exactly: its impulse response is an infinitely long sinc. Practical filters have a **transition band** and some ripple.`,
    why: r`Filtering is the most common signal-processing task of all. Thinking in the frequency domain makes it obvious what a filter will do; the convolution theorem connects that view with the time-domain implementation.`,
    analogy: r`A filter is a **sieve for frequencies**: a low-pass filter lets the fine sand (low frequencies) through and holds back the pebbles (high frequencies); a band-stop filter has one particular hole size blocked.`,
    visual: { text: r`A test sound of three tones (220, 880 and 2500 Hz) plus hiss is filtered by each type. Drag the cut-offs and listen. The response curve shows which frequencies survive.`, widget: { id: 'filter-lab', props: { type: 'lowpass' } } },
    derivation: [
      { text: 'Filtering is multiplication in frequency.', tex: r`Y(f) = H(f)X(f)` },
      { text: 'By the convolution theorem it is convolution in time with h = F⁻¹{H}.', tex: r`y = h * x` },
      { text: 'Ideal low-pass response.', tex: r`H(f) = \begin{cases}1 & |f| < f_c\\0 & \text{otherwise}\end{cases}` },
      { text: 'Its impulse response is a sinc that extends forever in both directions: not realisable exactly.', tex: r`h(t) = 2f_c\operatorname{sinc}(2f_ct)` },
      { text: 'Truncating and windowing that sinc gives a practical FIR filter (window method).' },
    ],
    formulas: [{ label: 'Filtering', tex: r`Y(f) = H(f)X(f),\quad y = h * x` }, { label: 'Ideal low-pass impulse response', tex: r`h(t) = 2f_c\operatorname{sinc}(2f_ct)` }, { label: 'Gain in dB', tex: r`G(f) = 20\log_{10}|H(f)|` }],
    symbols: [
      { symbol: 'H(f)', meaning: 'Frequency response of the filter.' },
      { symbol: r`f_c`, meaning: 'Cut-off frequency.' },
      { symbol: 'h(t)', meaning: 'Impulse response.' },
      { symbol: 'FIR', meaning: 'Finite impulse response filter.' },
    ],
    example: {
      problem: r`A recording contains speech (100–4000 Hz) plus a $50$ Hz hum and hiss above $8$ kHz. Design the filtering.`,
      steps: [
        { text: 'A band-stop (notch) at 50 Hz removes the hum without touching the speech band.' },
        { text: 'A low-pass with a cut-off near 5 kHz removes the hiss above the speech band.' },
        { text: 'Alternatively, one band-pass from ~80 Hz to ~5 kHz does both.' },
      ],
      answer: 'Notch at 50 Hz + low-pass at ~5 kHz (or a single 80 Hz–5 kHz band-pass).',
    },
    experiment: { widget: { id: 'filter-lab', props: { type: 'bandstop' } }, tasks: ['Use the band-stop filter to remove only the 880 Hz tone. Listen to the input and the output.', 'Switch to high-pass with a cut-off of 1500 Hz. Which tone is left?', 'Turn on the ideal brick wall, then compare it with a smooth filter of order 2. What changes in the output spectrum?'] },
    mistakes: ['Expecting brick-wall filters in real systems.', 'Zeroing FFT bins abruptly, which causes ringing (Gibbs) in time.', 'Filtering away part of the useful signal by placing cut-offs inside its band.'],
    applications: ['Audio equalizers and crossovers.', 'Anti-aliasing and reconstruction filters.', 'Radio tuning (band-pass).', 'Removing power-line interference from ECGs.', 'Image smoothing and sharpening.'],
    quiz: [
      { kind: 'mcq', prompt: 'Which filter removes mains hum at 50 Hz without affecting much else?', options: ['Low-pass', 'High-pass', 'Band-stop (notch)', 'Band-pass'], answer: 2, explanation: 'A notch removes a narrow band.' },
      { kind: 'mcq', prompt: 'Why can an ideal brick-wall filter not be built exactly?', options: ['It is too expensive', 'Its impulse response is an infinitely long sinc (non-causal)', 'It aliases', 'It amplifies noise'], answer: 1, explanation: 'It would need to respond before the input arrives.' },
      { kind: 'numeric', prompt: 'A filter has |H| = 0.1 at some frequency. What is the gain in dB?', answer: -20, tolerance: 0.01, unit: 'dB', explanation: '20 log₁₀ 0.1 = −20 dB.' },
    ],
    summary: ['Filtering multiplies the spectrum by H(f): Y = HX.', 'Low-pass, high-pass, band-pass, band-stop.', 'Ideal filters are not realisable; practical ones have transition bands.'],
  },
}

export default lessons
