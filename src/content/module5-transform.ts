import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'ft-why': {
    what: r`A Fourier series only works for **periodic** signals: its spectrum is a set of separate lines at $n/T$. Most real signals (a word, a heartbeat, a radar echo) are **not** periodic.

The trick: treat a non-periodic signal as periodic with a period $T$ that grows to **infinity**. As $T\to\infty$, the harmonic spacing $1/T$ shrinks to zero, the lines crowd together, and the spectrum becomes a **continuous function of frequency**, $X(f)$. That limit is the **Fourier transform**.

| | Fourier series | Fourier transform |
|---|---|---|
| Signal | periodic | any (finite energy) |
| Spectrum | discrete lines $c_n$ | continuous $X(f)$ |
| Frequencies | $n/T$ only | every real $f$ |`,
    why: r`The Fourier transform extends frequency analysis to **every** signal. It is the tool behind spectrum analysers, filters, imaging and communications.`,
    analogy: r`Think of the harmonics as **fence posts** spaced $1/T$ apart. Make the period longer and the posts move closer together. With an infinitely long period the posts merge into a **solid wall**: a continuous spectrum.`,
    visual: { text: r`Lengthen the period of a pulse train. The spectral lines move closer together while their envelope stays the same, approaching the continuous Fourier transform.`, widget: { id: 'series-to-transform' } },
    derivation: [
      { text: 'Complex Fourier series coefficients for period T.', tex: r`c_n = \frac1T\int_{-T/2}^{T/2}x(t)e^{-i2\pi nt/T}dt` },
      { text: 'Define the frequency fₙ = n/T and spacing Δf = 1/T. Multiply cₙ by T.', tex: r`Tc_n = \int_{-T/2}^{T/2}x(t)e^{-i2\pi f_nt}dt` },
      { text: 'As T → ∞ the right side becomes a function of continuous f.', tex: r`X(f) = \int_{-\infty}^{\infty}x(t)e^{-i2\pi ft}dt` },
      { text: 'The series becomes a Riemann sum with spacing Δf, which turns into an integral.', tex: r`x(t) = \sum_n (Tc_n)e^{i2\pi f_nt}\Delta f \;\to\; \int_{-\infty}^\infty X(f)e^{i2\pi ft}df` },
    ],
    formulas: [{ label: 'Forward transform', tex: r`X(f) = \int_{-\infty}^{\infty}x(t)e^{-i2\pi ft}dt` }, { label: 'Inverse transform', tex: r`x(t) = \int_{-\infty}^{\infty}X(f)e^{i2\pi ft}df` }],
    symbols: [
      { symbol: 'X(f)', meaning: 'Fourier transform: continuous spectrum.' },
      { symbol: r`\Delta f = 1/T`, meaning: 'Harmonic spacing, which shrinks to zero.' },
      { symbol: r`f_n = n/T`, meaning: 'Harmonic frequencies.' },
    ],
    example: {
      problem: 'A pulse train has period 0.1 s. What is the spacing of its spectral lines? What happens if the period becomes 10 s?',
      steps: [
        { text: 'Spacing is 1/T.', tex: r`\Delta f = 1/0.1 = 10\ \text{Hz}` },
        { text: 'With T = 10 s:', tex: r`\Delta f = 0.1\ \text{Hz}` },
      ],
      answer: 'Lines every 10 Hz become lines every 0.1 Hz: 100× denser, approaching a continuum.',
    },
    experiment: { widget: { id: 'series-to-transform' }, tasks: ['Double the period. How does the line spacing change?', 'Notice the envelope (the dashed curve). Does it depend on the period?', 'At the longest period, can you still see individual lines?'] },
    mistakes: ['Thinking the transform and the series are unrelated. The transform is the series with T → ∞.', 'Expecting a transform of a periodic signal to be continuous. It is made of spikes (Dirac deltas).', 'Forgetting that cₙ shrinks like 1/T, which is why we multiply by T.'],
    applications: ['Spectrum analysis of speech, music and transient events.', 'Optics: diffraction patterns are Fourier transforms.', 'Radar pulses and communications bandwidth.', 'Quantum mechanics: position ↔ momentum.'],
    quiz: [
      { kind: 'mcq', prompt: 'What happens to the line spacing of a Fourier series as T → ∞?', options: ['It grows', 'It shrinks to zero, giving a continuous spectrum', 'It stays the same', 'It becomes negative'], answer: 1, explanation: 'Spacing is 1/T.' },
      { kind: 'mcq', prompt: 'Which tool suits a single, non-repeating pulse?', options: ['Fourier series', 'Fourier transform'], answer: 1, explanation: 'Non-periodic signals need the transform.' },
      { kind: 'numeric', prompt: 'A periodic signal has T = 20 ms. Spacing between its spectral lines?', answer: 50, tolerance: 0.01, unit: 'Hz', explanation: '1 / 0.02 = 50 Hz.' },
    ],
    summary: ['Fourier series: periodic → discrete spectrum.', 'Fourier transform: T → ∞ gives a continuous spectrum X(f).', 'X(f) = ∫x(t)e^{−i2πft}dt.'],
  },

  'ft-definition': {
    what: r`The **continuous Fourier transform** and its inverse:

$$X(f) = \int_{-\infty}^{\infty}x(t)\,e^{-i2\pi ft}\,dt\qquad\qquad x(t) = \int_{-\infty}^{\infty}X(f)\,e^{i2\pi ft}\,df$$

The forward transform **measures** how much of frequency $f$ is in $x(t)$; the inverse **rebuilds** the signal from all its frequencies.

Many books use **angular frequency** $\omega = 2\pi f$ instead:
$$X(\omega) = \int x(t)e^{-i\omega t}dt,\qquad x(t) = \frac{1}{2\pi}\int X(\omega)e^{i\omega t}d\omega$$
The $\tfrac{1}{2\pi}$ moves into the inverse. Both conventions describe the same thing.

The **complex exponential** $e^{-i2\pi ft}$ is an arrow spinning clockwise $f$ times per second. Multiplying the signal by it **winds the signal around the origin**; the integral finds the centre of mass of the wound-up curve.`,
    why: r`This pair of formulas is the definition you will use for every continuous-time calculation and property. The winding picture gives intuition: at the "right" frequency the wound signal piles up on one side and the integral is large.`,
    analogy: r`Wrap a long strip of **graph paper with the signal drawn on it around a spinning drum**. At most speeds the curve is spread evenly round the drum. At a speed that matches a rhythm in the signal, the bumps line up on one side and the drum becomes lopsided. The amount of lopsidedness is $|X(f)|$.`,
    visual: { text: r`The signal is wound around a circle at the chosen winding frequency. The dot is the centre of mass. Sweep the frequency: the centre jumps away from the origin when the winding frequency matches a frequency in the signal.`, widget: { id: 'winding' } },
    derivation: [
      { text: 'Multiply the signal by a clockwise-spinning arrow.', tex: r`g_f(t) = x(t)e^{-i2\pi ft}` },
      { text: 'For a pure tone at f₀, write the cosine with exponentials.', tex: r`x(t) = \cos(2\pi f_0t) = \tfrac12e^{i2\pi f_0t} + \tfrac12e^{-i2\pi f_0t}` },
      { text: 'Wind it at frequency f.', tex: r`g_f(t) = \tfrac12e^{i2\pi(f_0 - f)t} + \tfrac12e^{-i2\pi(f_0 + f)t}` },
      { text: 'If f ≠ ±f₀ both terms keep spinning and average to zero. If f = f₀, the first term stops spinning and its integral grows without bound: a Dirac spike.', tex: r`X(f) = \tfrac12\delta(f - f_0) + \tfrac12\delta(f + f_0)` },
      { text: 'For a finite-energy signal like a Gaussian pulse the integral is finite everywhere.', tex: r`e^{-\pi t^2} \;\longleftrightarrow\; e^{-\pi f^2}` },
    ],
    formulas: [{ label: 'Forward (ordinary frequency)', tex: r`X(f) = \int_{-\infty}^\infty x(t)e^{-i2\pi ft}dt` }, { label: 'Inverse', tex: r`x(t) = \int_{-\infty}^\infty X(f)e^{i2\pi ft}df` }, { label: 'Angular-frequency convention', tex: r`X(\omega) = \int x(t)e^{-i\omega t}dt,\quad x(t) = \tfrac{1}{2\pi}\int X(\omega)e^{i\omega t}d\omega` }],
    symbols: [
      { symbol: 'x(t)', meaning: 'Signal in time.' },
      { symbol: 'X(f)', meaning: 'Complex spectrum: magnitude and phase per frequency.' },
      { symbol: r`e^{-i2\pi ft}`, meaning: 'Clockwise spinning arrow at f turns per second (the analysis kernel).' },
      { symbol: r`\omega`, meaning: 'Angular frequency 2πf (rad/s).' },
      { symbol: r`\delta(f)`, meaning: 'Dirac delta: an infinitely narrow spike with area 1.' },
    ],
    example: {
      problem: r`Compute the Fourier transform of the one-sided exponential $x(t) = e^{-at}$ for $t \ge 0$ (and 0 before), with $a > 0$.`,
      steps: [
        { text: 'Substitute into the definition.', tex: r`X(f) = \int_0^\infty e^{-at}e^{-i2\pi ft}dt = \int_0^\infty e^{-(a + i2\pi f)t}dt` },
        { text: 'Integrate the exponential.', tex: r`= \left[\frac{-e^{-(a + i2\pi f)t}}{a + i2\pi f}\right]_0^\infty = \frac{1}{a + i2\pi f}` },
        { text: 'Its magnitude.', tex: r`|X(f)| = \frac{1}{\sqrt{a^2 + 4\pi^2f^2}}` },
      ],
      answer: r`$X(f) = \dfrac{1}{a + i2\pi f}$: largest at $f = 0$, falling as $1/f$ at high frequencies.`,
    },
    experiment: { widget: { id: 'winding' }, tasks: ['Find the winding frequencies where the centre of mass moves farthest from the origin.', 'Why is the centre of mass near the origin at most frequencies?', 'Explain why a constant offset in the signal makes the centre move at f = 0.'] },
    mistakes: ['Mixing conventions: with ω, the inverse needs 1/(2π).', 'Forgetting the minus sign in the forward kernel.', 'Expecting X(f) to be real. In general it is complex.'],
    applications: ['Every analog filter is designed using X(f).', 'Optical lenses perform Fourier transforms physically.', 'Antenna patterns are Fourier transforms of the aperture.', 'Solving differential equations: derivatives become multiplications.'],
    quiz: [
      { kind: 'mcq', prompt: 'In the forward transform the kernel is…', options: [r`$e^{i2\pi ft}$`, r`$e^{-i2\pi ft}$`, r`$\cos(ft)$`, r`$e^{-ft}$`], answer: 1, explanation: 'Forward uses the minus sign; inverse uses plus.' },
      { kind: 'mcq', prompt: r`With angular frequency $\omega$, where does the $1/(2\pi)$ factor go?`, options: ['Forward transform', 'Inverse transform', 'Both', 'Neither'], answer: 1, explanation: r`$x(t) = \frac{1}{2\pi}\int X(\omega)e^{i\omega t}d\omega$.` },
      { kind: 'numeric', prompt: r`For $x(t) = e^{-2t}$, $t\ge0$, what is $|X(0)|$?`, answer: 0.5, tolerance: 0.001, explanation: r`$X(0) = 1/a = 1/2$.` },
    ],
    summary: ['X(f) = ∫x(t)e^{−i2πft}dt; x(t) = ∫X(f)e^{i2πft}df.', 'With ω, the inverse has 1/(2π).', 'Winding picture: |X(f)| is how lopsided the wound signal is.'],
  },

  'ft-spectrum': {
    what: r`$X(f)$ is a **complex** number at each frequency, so we plot it as two real graphs:
- The **magnitude spectrum** $|X(f)|$: how much of each frequency is present.
- The **phase spectrum** $\arg X(f)$: how each frequency component is shifted in time.

For real signals the magnitude is **even**, $|X(-f)| = |X(f)|$, and the phase is **odd**, so we usually plot only $f \ge 0$. The **power spectrum** $|X(f)|^2$ is often shown in **decibels**.

Analysing a signal by reading its spectrum is called **frequency-domain analysis**.`,
    why: r`Magnitude spectra are what spectrum analysers, audio meters and FFT plots display. Phase spectra are less intuitive but essential: they hold the timing information, and the signal cannot be rebuilt without them.`,
    analogy: r`For an orchestra, the magnitude spectrum tells you **how loud each instrument plays**; the phase spectrum tells you **when each one starts its notes**. Same instruments at the same volumes but shuffled timings make a very different sound.`,
    visual: { text: r`Choose a signal and adjust its parameters. Top: the signal in time. Middle: magnitude spectrum. Bottom: phase spectrum. Move the pulse in time and watch only the phase change.`, widget: { id: 'transform-explorer', props: { phase: true } } },
    derivation: [
      { text: 'Write X(f) in polar form.', tex: r`X(f) = |X(f)|\,e^{i\varphi(f)}` },
      { text: 'Magnitude and phase from real and imaginary parts.', tex: r`|X| = \sqrt{\operatorname{Re}^2 + \operatorname{Im}^2},\qquad \varphi = \operatorname{atan2}(\operatorname{Im}, \operatorname{Re})` },
      { text: 'For real x(t), conjugating the integral gives Hermitian symmetry.', tex: r`X(-f) = \overline{X(f)}` },
      { text: 'Power in decibels relative to a reference.', tex: r`L(f) = 10\log_{10}\frac{|X(f)|^2}{|X_{\text{ref}}|^2} = 20\log_{10}\frac{|X(f)|}{|X_{\text{ref}}|}` },
    ],
    formulas: [{ label: 'Polar form', tex: r`X(f) = |X(f)|e^{i\varphi(f)}` }, { label: 'Real-signal symmetry', tex: r`|X(-f)| = |X(f)|,\quad \varphi(-f) = -\varphi(f)` }],
    symbols: [
      { symbol: '|X(f)|', meaning: 'Magnitude spectrum.' },
      { symbol: r`\varphi(f)`, meaning: 'Phase spectrum (radians).' },
      { symbol: r`|X(f)|^2`, meaning: 'Power (energy) spectral density.' },
    ],
    example: {
      problem: r`At some frequency, $X = -3 + 3i$. Find magnitude, phase, and dB relative to 1.`,
      steps: [
        { text: 'Magnitude.', tex: r`|X| = \sqrt{9 + 9} = 3\sqrt2 \approx 4.243` },
        { text: 'Phase (second quadrant).', tex: r`\varphi = \operatorname{atan2}(3, -3) = \tfrac{3\pi}{4} = 135^\circ` },
        { text: 'Decibels.', tex: r`20\log_{10}4.243 \approx 12.6\ \text{dB}` },
      ],
      answer: '|X| ≈ 4.24, φ = 135°, ≈ 12.6 dB.',
    },
    experiment: { widget: { id: 'transform-explorer', props: { phase: true, signal: 'rect' } }, tasks: ['Shift the rectangular pulse in time. Which spectrum changes?', 'Make the pulse narrower. What happens to the magnitude spectrum?', 'Why does the phase jump by π at the zeros of the magnitude?'] },
    mistakes: ['Ignoring phase: two signals can share a magnitude spectrum and look completely different.', 'Reading phase where the magnitude is near zero: it is meaningless noise there.', 'Mixing 10 log (power) and 20 log (amplitude).'],
    applications: ['Spectrum analysers in labs and radio.', 'Audio equalizer displays.', 'Phase spectra in seismology and sonar timing.', 'Filter design specifications.'],
    quiz: [
      { kind: 'mcq', prompt: 'For a real signal, the magnitude spectrum is…', options: ['odd', 'even', 'always zero for f < 0', 'complex'], answer: 1, explanation: r`$|X(-f)| = |\overline{X(f)}| = |X(f)|$.` },
      { kind: 'mcq', prompt: 'Delaying a signal in time changes…', options: ['only its magnitude spectrum', 'only its phase spectrum', 'both', 'neither'], answer: 1, explanation: 'A delay multiplies X(f) by e^{−i2πft₀}, which has magnitude 1.' },
      { kind: 'numeric', prompt: r`What is $|X|$ for $X = 5 - 12i$?`, answer: 13, tolerance: 0.001, explanation: r`$\sqrt{25 + 144} = 13$.` },
    ],
    summary: ['X(f) = |X|e^{iφ}: magnitude and phase spectra.', 'Real signals: even magnitude, odd phase.', 'Phase carries timing; magnitude carries "how much".'],
  },

  'ft-time-frequency': {
    what: r`Narrow in time means wide in frequency, and vice versa. Squeeze a pulse to half its width and its spectrum becomes twice as wide. The precise statement, for the root-mean-square widths of $|x(t)|^2$ and $|X(f)|^2$, is the **uncertainty principle**:

$$\sigma_t\,\sigma_f \ge \frac{1}{4\pi}$$

Equality holds only for the **Gaussian** pulse, which is as compact as possible in both domains at once.`,
    why: r`This trade-off is unavoidable and appears everywhere: short radar pulses need wide bandwidth; a short analysis window (STFT) blurs frequency; fast data rates require wide radio channels. It is the same mathematics as Heisenberg’s uncertainty principle in quantum mechanics.`,
    analogy: r`A **drum hit** is short, and you cannot say exactly what note it is: its spectrum is broad. A **long organ note** has a precise pitch but you cannot pin it to an instant. You cannot have both.`,
    visual: { text: r`Pick the Gaussian and change its width. The product of the time width and the frequency width (readout) stays constant at its minimum value.`, widget: { id: 'transform-explorer', props: { signal: 'gaussian', signals: ['gaussian', 'rect', 'damped'] } } },
    derivation: [
      { text: 'Gaussian pulse of width parameter s.', tex: r`x(t) = e^{-t^2/(2s^2)}` },
      { text: 'Its transform is another Gaussian.', tex: r`X(f) = s\sqrt{2\pi}\,e^{-2\pi^2s^2f^2}` },
      { text: 'Read the frequency width: the exponent has the form −f²/(2σ²) with σ = 1/(2πs).', tex: r`\sigma_X = \frac{1}{2\pi s}` },
      { text: 'For energy widths (of |x|² and |X|²), each width is divided by √2.', tex: r`\sigma_t = \frac{s}{\sqrt2},\qquad \sigma_f = \frac{1}{2\sqrt2\,\pi s}` },
      { text: 'Their product is the minimum possible.', tex: r`\sigma_t\sigma_f = \frac{1}{4\pi}` },
    ],
    formulas: [{ label: 'Uncertainty principle', tex: r`\sigma_t\,\sigma_f \ge \frac{1}{4\pi}` }, { label: 'Rule of thumb', tex: r`\text{duration}\times\text{bandwidth} \approx 1` }],
    symbols: [
      { symbol: r`\sigma_t`, meaning: 'RMS duration of the signal’s energy.' },
      { symbol: r`\sigma_f`, meaning: 'RMS bandwidth of the spectrum’s energy.' },
      { symbol: 's', meaning: 'Width parameter of the Gaussian.' },
    ],
    example: {
      problem: 'A data link sends 1 million short pulses per second (each 1 µs long). Roughly what bandwidth does it need?',
      steps: [{ text: 'Bandwidth ≈ 1 / duration.', tex: r`B \approx \frac{1}{10^{-6}} = 1\ \text{MHz}` }],
      answer: 'About 1 MHz.',
    },
    experiment: { widget: { id: 'transform-explorer', props: { signal: 'rect', signals: ['gaussian', 'rect'] } }, tasks: ['Halve the rectangle’s width. Where do the first spectral zeros move?', 'Compare the Gaussian and the rectangle at similar widths: which spectrum is more compact?', 'Why does the rectangle’s spectrum have slowly decaying side lobes?'] },
    mistakes: ['Thinking better instruments can beat the uncertainty principle. It is a mathematical fact about signals.', 'Mixing up width definitions (RMS, half-power, first zero): the constant depends on the definition.', 'Expecting a short pulse to have a single frequency.'],
    applications: ['Radar range resolution needs wide bandwidth.', 'STFT window length trades time vs frequency resolution.', 'Ultrafast laser pulses have wide spectra.', 'Quantum mechanics (position–momentum).'],
    quiz: [
      { kind: 'mcq', prompt: 'If a pulse is made 3× shorter, its bandwidth becomes…', options: ['3× smaller', 'unchanged', '3× wider', '9× wider'], answer: 2, explanation: 'Scaling: duration and bandwidth are inversely proportional.' },
      { kind: 'mcq', prompt: 'Which pulse shape achieves the minimum σₜσ_f?', options: ['Rectangle', 'Triangle', 'Gaussian', 'Exponential'], answer: 2, explanation: 'The Gaussian achieves equality.' },
      { kind: 'numeric', prompt: 'A 10 ms note: roughly what frequency spread (Hz) is unavoidable?', answer: 100, tolerance: 5, unit: 'Hz', explanation: '1 / 0.01 = 100 Hz (rule of thumb).' },
    ],
    summary: ['Narrow in time ⇔ wide in frequency.', 'σₜσ_f ≥ 1/(4π), equality for the Gaussian.', 'Duration × bandwidth ≈ 1 is a useful rule of thumb.'],
  },

  'ft-linearity': {
    what: r`The Fourier transform has a set of **properties**: rules that tell you how the spectrum changes when you change the signal. Learn them and you can find most transforms without integrating.

The first property is **linearity**: the transform of a weighted sum is the weighted sum of the transforms.

$$a\,x(t) + b\,y(t) \;\longleftrightarrow\; a\,X(f) + b\,Y(f)$$`,
    why: r`Linearity is what makes frequency analysis practical. A complicated signal made of known parts has a spectrum made of the known parts’ spectra. Combined with a table of basic pairs, it solves most problems.`,
    analogy: r`It is like a **till receipt**: the cost of two baskets is the cost of the first plus the cost of the second. The Fourier transform prices each frequency, and the prices add.`,
    visual: { text: r`Two signals and their weighted sum. The spectrum of the sum (bright) matches the weighted sum of the individual spectra exactly.`, widget: { id: 'ft-properties', props: { mode: 'linearity', modes: ['linearity'] } } },
    derivation: [
      { text: 'Apply the definition to the sum.', tex: r`\mathcal F\{ax + by\} = \int\big(ax(t) + by(t)\big)e^{-i2\pi ft}dt` },
      { text: 'Integration is linear, so split the integral and pull out the constants.', tex: r`= a\int x(t)e^{-i2\pi ft}dt + b\int y(t)e^{-i2\pi ft}dt` },
      { text: 'Recognise each integral.', tex: r`= aX(f) + bY(f)` },
    ],
    formulas: [{ label: 'Linearity', tex: r`\mathcal F\{a x + b y\} = a X + b Y` }],
    symbols: [
      { symbol: r`\mathcal F\{\cdot\}`, meaning: 'The Fourier transform operator.' },
      { symbol: 'a, b', meaning: 'Constants (may be complex).' },
    ],
    example: {
      problem: r`Given $e^{-\pi t^2} \leftrightarrow e^{-\pi f^2}$, find the transform of $3e^{-\pi t^2}$ and of $3e^{-\pi t^2} + \delta(t)$, where $\delta(t) \leftrightarrow 1$.`,
      steps: [
        { text: 'Scale by 3.', tex: r`3e^{-\pi t^2} \leftrightarrow 3e^{-\pi f^2}` },
        { text: 'Add the delta’s transform.', tex: r`3e^{-\pi t^2} + \delta(t) \leftrightarrow 3e^{-\pi f^2} + 1` },
      ],
      answer: r`$3e^{-\pi f^2} + 1$.`,
    },
    experiment: { widget: { id: 'ft-properties', props: { mode: 'linearity' } }, tasks: ['Set one weight to zero. Which spectrum remains?', 'Make one weight negative. What happens to the sum spectrum where both overlap?', 'Explain why magnitudes do not simply add (phases matter).'] },
    mistakes: ['Adding magnitude spectra |X| + |Y|. Linearity holds for complex spectra, not magnitudes.', 'Assuming nonlinear operations (squaring, clipping) obey linearity.', 'Forgetting that a constant offset adds a spike at f = 0.'],
    applications: ['Analysing mixtures of sources.', 'Superposition in antenna arrays.', 'Building complex test signals from simple ones.', 'Noise analysis: signal + noise spectra add.'],
    quiz: [
      { kind: 'mcq', prompt: r`If $x \leftrightarrow X$ and $y \leftrightarrow Y$, then $2x - y \leftrightarrow$`, options: [r`$2X - Y$`, r`$2X + Y$`, r`$X - 2Y$`, r`$|2X| - |Y|$`], answer: 0, explanation: 'Linearity with a = 2, b = −1.' },
      { kind: 'mcq', prompt: 'Is |X + Y| always equal to |X| + |Y|?', options: ['Yes', 'No, only when X and Y have the same phase'], answer: 1, explanation: 'Complex numbers add like arrows.' },
      { kind: 'numeric', prompt: r`$x \leftrightarrow X$ with $X(0) = 2$. What is the transform of $5x$ at $f = 0$?`, answer: 10, tolerance: 0, explanation: '5 × 2 = 10.' },
    ],
    summary: ['F{ax + by} = aX + bY.', 'Complex spectra add; magnitudes generally do not.', 'Linearity + a table of pairs solves most transforms.'],
  },

  'ft-shifting': {
    what: r`**Time shifting**: delaying a signal by $t_0$ multiplies its spectrum by a phase ramp. The magnitude is unchanged.

$$x(t - t_0) \;\longleftrightarrow\; e^{-i2\pi ft_0}X(f)$$

**Frequency shifting (modulation)**: multiplying a signal by a complex exponential moves its spectrum.

$$e^{i2\pi f_0t}x(t) \;\longleftrightarrow\; X(f - f_0)$$

Multiplying by $\cos(2\pi f_0t)$ makes two half-size copies at $\pm f_0$.`,
    why: r`Time shifting explains why the magnitude spectrum ignores timing and why linear phase means pure delay. Frequency shifting is the principle of **every radio**: speech or data is moved up to a carrier frequency for transmission, then moved back down in the receiver.`,
    analogy: r`Time shift: the **same song played later** has the same notes; only their timing (phase) changes. Frequency shift: **transposing** the whole song to a higher key, where every note moves up by the same amount.`,
    visual: { text: r`Delay the pulse or modulate it by a carrier. In shift mode the magnitude stays put while the phase tilts. In modulation mode the whole spectrum slides to $\pm f_0$.`, widget: { id: 'ft-properties', props: { mode: 'shift', modes: ['shift', 'modulation'] } } },
    derivation: [
      { text: 'Time shift: substitute u = t − t₀.', tex: r`\int x(t - t_0)e^{-i2\pi ft}dt = \int x(u)e^{-i2\pi f(u + t_0)}du` },
      { text: 'The constant factor comes out.', tex: r`= e^{-i2\pi ft_0}X(f)` },
      { text: 'Its magnitude is 1, so only phase changes, by a straight line of slope −2πt₀.', tex: r`\varphi(f) \to \varphi(f) - 2\pi ft_0` },
      { text: 'Frequency shift: combine the exponentials.', tex: r`\int e^{i2\pi f_0t}x(t)e^{-i2\pi ft}dt = \int x(t)e^{-i2\pi(f - f_0)t}dt = X(f - f_0)` },
      { text: 'For a cosine carrier, use Euler.', tex: r`x(t)\cos(2\pi f_0t) \leftrightarrow \tfrac12X(f - f_0) + \tfrac12X(f + f_0)` },
    ],
    formulas: [{ label: 'Time shift', tex: r`x(t - t_0) \leftrightarrow e^{-i2\pi ft_0}X(f)` }, { label: 'Frequency shift', tex: r`e^{i2\pi f_0t}x(t) \leftrightarrow X(f - f_0)` }, { label: 'Modulation', tex: r`x(t)\cos 2\pi f_0t \leftrightarrow \tfrac12\big[X(f - f_0) + X(f + f_0)\big]` }],
    symbols: [
      { symbol: r`t_0`, meaning: 'Time delay.' },
      { symbol: r`f_0`, meaning: 'Frequency shift (carrier frequency).' },
      { symbol: r`e^{-i2\pi ft_0}`, meaning: 'Linear phase factor.' },
    ],
    example: {
      problem: 'An audio signal occupying 0–4 kHz is multiplied by cos(2π·100 kHz·t). Where is its spectrum now?',
      steps: [{ text: 'Modulation copies the spectrum to ±100 kHz.', tex: r`96\text{–}104\ \text{kHz (and the mirror at negative frequencies)}` }],
      answer: 'A band from 96 to 104 kHz: the audio now rides on a 100 kHz carrier (AM).',
    },
    experiment: { widget: { id: 'ft-properties', props: { mode: 'shift', modes: ['shift', 'modulation'] } }, tasks: ['Delay the pulse. Measure the slope of the phase line. Is it −2πt₀?', 'In modulation mode, raise the carrier. How far do the copies move?', 'Why are there two copies with a cosine carrier and one with a complex exponential?'] },
    mistakes: ['Expecting a delay to change the magnitude spectrum.', 'Forgetting the ½ factors in cosine modulation.', 'Getting the sign wrong: a delay (t − t₀) gives e^{−i2πft₀}.'],
    applications: ['AM and FM radio, Wi-Fi and mobile carriers.', 'Linear-phase filters introduce pure delay.', 'Time-delay estimation (sonar, GPS) from phase slopes.', 'Heterodyne receivers shift frequencies down.'],
    quiz: [
      { kind: 'mcq', prompt: 'Delaying a signal changes its…', options: ['magnitude spectrum', 'phase spectrum only', 'bandwidth', 'energy'], answer: 1, explanation: 'Multiplication by e^{−i2πft₀} has unit magnitude.' },
      { kind: 'mcq', prompt: r`Multiplying $x(t)$ by $e^{i2\pi\cdot 50t}$…`, options: ['shifts the spectrum up by 50 Hz', 'delays the signal by 50 s', 'scales the spectrum by 50', 'filters out 50 Hz'], answer: 0, explanation: r`$X(f - 50)$.` },
      { kind: 'numeric', prompt: r`A delay $t_0 = 1$ ms. What is the phase change at $f = 250$ Hz, in radians? (two decimals, negative)`, answer: -1.57, tolerance: 0.01, unit: 'rad', explanation: r`$-2\pi\cdot250\cdot0.001 = -\pi/2 \approx -1.57$.` },
    ],
    summary: ['Time shift → linear phase e^{−i2πft₀}, same magnitude.', 'Multiplying by e^{i2πf₀t} → spectrum shifts by f₀.', 'Cosine modulation → two half-copies at ±f₀ (the basis of radio).'],
  },

  'ft-scaling': {
    what: r`**Scaling**: compressing a signal in time by a factor $a$ stretches its spectrum by $a$ (and lowers its height):

$$x(at) \;\longleftrightarrow\; \frac{1}{|a|}X\!\left(\frac{f}{a}\right)$$

With $|a| > 1$ the signal is squeezed (faster), and the spectrum spreads to higher frequencies. With $|a| < 1$ the signal is stretched (slower), and the spectrum narrows. With $a = -1$, time reversal gives $x(-t) \leftrightarrow X(-f)$.`,
    why: r`This is the formula behind the time–frequency trade-off. It also explains everyday effects: playing a recording at double speed raises all pitches by an octave, and a smaller object makes a higher-pitched sound.`,
    analogy: r`Play a **record at double speed**: everything happens in half the time and every note goes up an octave (frequencies double). Slow it down and the voices drop and drag.`,
    visual: { text: r`Change the scale factor. The pulse narrows while its spectrum widens and flattens, keeping their areas consistent.`, widget: { id: 'ft-properties', props: { mode: 'scaling', modes: ['scaling'] } } },
    derivation: [
      { text: 'Substitute u = at (take a > 0).', tex: r`\int x(at)e^{-i2\pi ft}dt = \int x(u)e^{-i2\pi f u/a}\frac{du}{a}` },
      { text: 'Recognise the transform at frequency f/a.', tex: r`= \frac1aX\!\left(\frac fa\right)` },
      { text: 'For a < 0 the limits of integration flip, which gives |a|.', tex: r`x(at) \leftrightarrow \frac{1}{|a|}X\!\left(\frac fa\right)` },
    ],
    formulas: [{ label: 'Scaling', tex: r`x(at) \leftrightarrow \frac{1}{|a|}X\!\left(\frac fa\right)` }, { label: 'Time reversal', tex: r`x(-t) \leftrightarrow X(-f)` }],
    symbols: [
      { symbol: 'a', meaning: 'Time-scale factor (|a| > 1 compresses, |a| < 1 stretches).' },
      { symbol: '1/|a|', meaning: 'Amplitude factor that keeps energy relations consistent.' },
    ],
    example: {
      problem: r`A recording has a strong peak at $440\ \text{Hz}$. It is played at 1.5× speed. Where is the peak now?`,
      steps: [{ text: 'Playing at 1.5× speed means a = 1.5; frequencies multiply by a.', tex: r`440\times1.5 = 660\ \text{Hz}` }],
      answer: '660 Hz (a musical fifth higher).',
    },
    experiment: { widget: { id: 'ft-properties', props: { mode: 'scaling' } }, tasks: ['Set a = 2. Does the spectral width double?', 'Set a = 0.5. What happens to the spectrum’s peak height?', 'Is the area under the spectrum preserved? (It equals x(0), which does not change.)'] },
    mistakes: ['Thinking compressing in time compresses the spectrum too. It does the opposite.', 'Forgetting the 1/|a| amplitude factor.', 'Applying scaling to the time shift incorrectly: x(a(t − t₀)) shifts and then scales.'],
    applications: ['Speed changes in audio playback.', 'Doppler effect: moving sources scale frequencies.', 'Wavelets are scaled copies of one shape.', 'Pulse compression in radar.'],
    quiz: [
      { kind: 'mcq', prompt: r`If $x(t)$ has bandwidth 1 kHz, $x(4t)$ has bandwidth…`, options: ['250 Hz', '1 kHz', '4 kHz', '16 kHz'], answer: 2, explanation: 'Compressing by 4 widens the spectrum by 4.' },
      { kind: 'mcq', prompt: r`$x(-t)$ transforms to…`, options: [r`$X(f)$`, r`$-X(f)$`, r`$X(-f)$`, r`$1/X(f)$`], answer: 2, explanation: 'Scaling with a = −1.' },
      { kind: 'numeric', prompt: r`$X(0) = 6$. What is the transform of $x(3t)$ at $f = 0$?`, answer: 2, tolerance: 0.001, explanation: r`$\frac13X(0) = 2$.` },
    ],
    summary: ['x(at) ↔ (1/|a|)X(f/a).', 'Faster in time = wider in frequency.', 'Time reversal flips frequency.'],
  },

  'ft-conjugation': {
    what: r`**Conjugation**: taking the complex conjugate of a signal flips and conjugates its spectrum:

$$\overline{x(t)} \;\longleftrightarrow\; \overline{X(-f)}$$

The most important consequence: for a **real** signal, $x = \overline{x}$, so

$$X(-f) = \overline{X(f)}\qquad\text{(Hermitian symmetry)}$$

Hence $|X|$ is even and the phase is odd. Further symmetries follow:
- real and **even** $x$ → real and even $X$,
- real and **odd** $x$ → purely imaginary and odd $X$.

**Duality** is a related symmetry: if $x(t) \leftrightarrow X(f)$ then $X(t) \leftrightarrow x(-f)$.`,
    why: r`Hermitian symmetry is why we plot only positive frequencies for real data, why the upper half of an FFT mirrors the lower half, and why real-input FFTs can be computed twice as fast. Symmetry rules also catch mistakes instantly.`,
    analogy: r`For a real signal, the negative-frequency half of the spectrum is a **mirror image** (with the phase reversed) of the positive half. Like the two halves of a **butterfly**, once you have seen one wing you know the other.`,
    visual: { text: r`Compare a real signal with a complex one. For the real signal the magnitude is mirror-symmetric around $f = 0$; give the signal an imaginary part and the symmetry breaks.`, widget: { id: 'ft-properties', props: { mode: 'conjugation', modes: ['conjugation'] } } },
    derivation: [
      { text: 'Conjugate the definition.', tex: r`\overline{X(f)} = \int\overline{x(t)}e^{+i2\pi ft}dt` },
      { text: 'Replace f by −f.', tex: r`\overline{X(-f)} = \int\overline{x(t)}e^{-i2\pi ft}dt = \mathcal F\{\overline x\}(f)` },
      { text: 'If x is real, conj(x) = x, so the two transforms are equal.', tex: r`X(f) = \overline{X(-f)}` },
      { text: 'Writing X = |X|e^{iφ}, this means:', tex: r`|X(-f)| = |X(f)|,\qquad \varphi(-f) = -\varphi(f)` },
    ],
    formulas: [{ label: 'Conjugation', tex: r`\overline{x(t)} \leftrightarrow \overline{X(-f)}` }, { label: 'Real signals', tex: r`X(-f) = \overline{X(f)}` }, { label: 'Duality', tex: r`X(t) \leftrightarrow x(-f)` }],
    symbols: [
      { symbol: r`\overline{z}`, meaning: 'Complex conjugate.' },
      { symbol: 'Hermitian', meaning: 'Symmetric with conjugation: X(−f) = conj X(f).' },
    ],
    example: {
      problem: r`A real signal has $X(3) = 2 - 5i$. What is $X(-3)$?`,
      steps: [{ text: 'Hermitian symmetry.', tex: r`X(-3) = \overline{X(3)} = 2 + 5i` }],
      answer: '2 + 5i.',
    },
    experiment: { widget: { id: 'ft-properties', props: { mode: 'conjugation' } }, tasks: ['With a real signal, compare |X| at ±f.', 'Add an imaginary part. Which side of the spectrum grows?', 'Make the real signal even. What happens to the imaginary part of X?'] },
    mistakes: ['Expecting negative frequencies to be "unphysical" and droppable for complex signals. For complex signals they carry independent information.', 'Forgetting to conjugate when mirroring.', 'Assuming an even signal has an imaginary spectrum (it is the odd one).'],
    applications: ['Real-input FFTs (rfft) compute only half the spectrum.', 'I/Q (complex) radio signals use both sides independently.', 'Checking FFT code: the output of real data must be Hermitian.', 'Duality gives new transform pairs for free (rect ↔ sinc ↔ rect).'],
    quiz: [
      { kind: 'mcq', prompt: 'For a real signal, X(−f) equals…', options: ['X(f)', '−X(f)', 'conj(X(f))', '0'], answer: 2, explanation: 'Hermitian symmetry.' },
      { kind: 'mcq', prompt: 'A real, even signal has a spectrum that is…', options: ['real and even', 'imaginary and odd', 'complex with no symmetry', 'zero'], answer: 0, explanation: 'The sine (odd) parts of the integral vanish.' },
      { kind: 'numeric', prompt: r`A real signal has phase $0.7$ rad at $f = 10$ Hz. What is the phase at $f = -10$ Hz?`, answer: -0.7, tolerance: 0.001, unit: 'rad', explanation: 'Phase is odd for real signals.' },
    ],
    summary: ['conj(x(t)) ↔ conj(X(−f)).', 'Real signals: X(−f) = conj X(f), even magnitude, odd phase.', 'Duality: swapping roles of time and frequency gives new pairs.'],
  },

  'ft-convolution': {
    what: r`**Convolution** combines two signals by sliding one (flipped) across the other and integrating the overlap:

$$(x * h)(t) = \int_{-\infty}^{\infty}x(\tau)\,h(t - \tau)\,d\tau$$

It describes what every linear, time-invariant system does: the output is the input convolved with the system’s **impulse response** $h$.

The **convolution theorem** says this sliding integral becomes simple multiplication in frequency:

$$x * h \;\longleftrightarrow\; X(f)\,H(f),\qquad x\cdot h \;\longleftrightarrow\; X * H$$`,
    why: r`It is arguably the most useful result in signal processing. Filtering, echo, blurring, room acoustics and probability sums are all convolutions, and the theorem turns them into multiplications, which the FFT makes extremely fast (**fast convolution**).`,
    analogy: r`Shout in a **cathedral**: the echo (impulse response) of the hall is added for every instant of your voice, overlapping and delayed. That overlapping sum is a convolution. In frequency terms, the hall just turns some frequencies up and others down.`,
    visual: { text: r`Slide the flipped signal across the other. The shaded overlap area at each shift becomes one point of the output curve. Below, compare with multiplying the spectra.`, widget: { id: 'convolution' } },
    derivation: [
      { text: 'Transform the convolution.', tex: r`\mathcal F\{x * h\} = \int\!\!\int x(\tau)h(t - \tau)\,d\tau\,e^{-i2\pi ft}dt` },
      { text: 'Swap the order of integration and set u = t − τ.', tex: r`= \int x(\tau)\Big(\int h(u)e^{-i2\pi f(u + \tau)}du\Big)d\tau` },
      { text: 'Split the exponential.', tex: r`= \int x(\tau)e^{-i2\pi f\tau}d\tau\cdot\int h(u)e^{-i2\pi fu}du` },
      { text: 'Recognise both transforms.', tex: r`= X(f)\,H(f)` },
    ],
    formulas: [{ label: 'Convolution', tex: r`(x * h)(t) = \int x(\tau)h(t - \tau)\,d\tau` }, { label: 'Convolution theorem', tex: r`x * h \leftrightarrow XH,\qquad xh \leftrightarrow X * H` }, { label: 'LTI system', tex: r`y = x * h,\quad Y(f) = H(f)X(f)` }],
    symbols: [
      { symbol: '*', meaning: 'Convolution (not multiplication).' },
      { symbol: r`\tau`, meaning: 'Integration (dummy) variable: the shift.' },
      { symbol: 'h(t)', meaning: 'Impulse response of the system.' },
      { symbol: 'H(f)', meaning: 'Frequency response = Fourier transform of h.' },
    ],
    example: {
      problem: r`Convolve the sequences $[1, 2, 3]$ and $[1, 1]$ (a discrete convolution).`,
      steps: [
        { text: 'Slide [1, 1] across [1, 2, 3] and sum the products at each position.', tex: r`y[0] = 1,\ y[1] = 1 + 2 = 3,\ y[2] = 2 + 3 = 5,\ y[3] = 3` },
        { text: 'Check with polynomials: (1 + 2z + 3z²)(1 + z) = 1 + 3z + 5z² + 3z³.' },
      ],
      answer: '[1, 3, 5, 3].',
    },
    experiment: { widget: { id: 'convolution' }, tasks: ['Convolve two rectangles. What shape comes out? (A triangle.)', 'Convolve with a narrow pulse. Why does the signal barely change?', 'Compare output length with the input lengths.'] },
    mistakes: ['Forgetting to flip h.', 'Confusing convolution with point-by-point multiplication.', 'Using FFT convolution without zero padding: that gives circular (wrap-around) convolution.'],
    applications: ['Filters, equalizers and reverb.', 'Image blur and sharpening kernels.', 'Convolutional neural networks.', 'Sums of independent random variables (probability).'],
    quiz: [
      { kind: 'mcq', prompt: 'Convolution in time corresponds to what in frequency?', options: ['Addition', 'Multiplication', 'Convolution', 'Differentiation'], answer: 1, explanation: 'The convolution theorem.' },
      { kind: 'mcq', prompt: 'Two rectangular pulses convolved give…', options: ['a rectangle', 'a triangle (or trapezoid)', 'a sine wave', 'a spike'], answer: 1, explanation: 'The overlap area grows linearly, then shrinks.' },
      { kind: 'numeric', prompt: 'A signal of length 100 is convolved with a filter of length 21. How long is the full output?', answer: 120, tolerance: 0, explanation: '100 + 21 − 1 = 120.' },
    ],
    summary: ['(x * h)(t) = ∫x(τ)h(t − τ)dτ.', 'Convolution ↔ multiplication: Y = HX.', 'LTI systems are convolutions with their impulse response.'],
  },

  'ft-parseval-energy': {
    what: r`**Parseval’s (Plancherel’s) theorem** for the Fourier transform: the total energy is the same in both domains.

$$E = \int_{-\infty}^\infty|x(t)|^2dt = \int_{-\infty}^\infty|X(f)|^2df$$

$|X(f)|^2$ is the **energy spectral density**: how the energy is distributed over frequency.

**Energy signals** have finite total energy (pulses, decays, a spoken word). **Power signals** have infinite energy but finite average power (sinusoids, steady noise, periodic signals):
$$P = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2}|x(t)|^2dt$$
For power signals we use the **power spectral density** instead.`,
    why: r`Parseval lets you compute energy from whichever domain is easier, tells you how much energy a filter removes, and underpins noise calculations (signal-to-noise ratio). The energy/power distinction tells you which spectral description is meaningful.`,
    analogy: r`Energy is like **total rainfall over a storm**: you can add up hour by hour (time) or by raindrop size (frequency) and get the same total. A power signal is a **river that never stops**: total flow is infinite, so we measure the average flow per second instead.`,
    visual: { text: r`The energy readouts compare $\int|x|^2dt$ with $\int|X|^2df$. Change any parameter: the two always agree.`, widget: { id: 'transform-explorer', props: { showEnergy: true, signal: 'rect' } } },
    derivation: [
      { text: 'Write |x|² = x·conj(x) and substitute the inverse transform for conj(x).', tex: r`\int x(t)\overline{x(t)}dt = \int x(t)\overline{\int X(f)e^{i2\pi ft}df}\,dt` },
      { text: 'Swap the integrals.', tex: r`= \int\overline{X(f)}\Big(\int x(t)e^{-i2\pi ft}dt\Big)df` },
      { text: 'The inner integral is X(f).', tex: r`= \int\overline{X(f)}X(f)\,df = \int|X(f)|^2df` },
    ],
    formulas: [{ label: 'Parseval / Plancherel', tex: r`\int|x(t)|^2dt = \int|X(f)|^2df` }, { label: 'Average power', tex: r`P = \lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}|x(t)|^2dt` }],
    symbols: [
      { symbol: 'E', meaning: 'Total energy.' },
      { symbol: 'P', meaning: 'Average power.' },
      { symbol: r`|X(f)|^2`, meaning: 'Energy spectral density.' },
    ],
    example: {
      problem: r`Compute the energy of $x(t) = 1$ for $|t| < \tfrac12$ (zero elsewhere) and check with its spectrum $X(f) = \operatorname{sinc}(f)$.`,
      steps: [
        { text: 'In time: height 1, width 1.', tex: r`E = \int_{-1/2}^{1/2}1\,dt = 1` },
        { text: 'In frequency, a known integral.', tex: r`\int_{-\infty}^{\infty}\operatorname{sinc}^2(f)\,df = 1\ \checkmark` },
      ],
      answer: 'E = 1 in both domains.',
    },
    experiment: { widget: { id: 'transform-explorer', props: { showEnergy: true } }, tasks: ['Double the amplitude. By what factor does the energy grow? (4.)', 'Make the Gaussian narrower. Energy in time drops; does the frequency energy agree?', 'Which of the library signals are energy signals?'] },
    mistakes: ['Adding |X| instead of |X|².', 'Calling a sine wave an energy signal (its energy is infinite).', 'Forgetting the 1/(2π) when using ω: ∫|x|²dt = (1/2π)∫|X(ω)|²dω.'],
    applications: ['Signal-to-noise ratio calculations.', 'Filter energy loss.', 'Vibration energy per band.', 'Spectral density estimation (Welch method).'],
    quiz: [
      { kind: 'mcq', prompt: 'A sinusoid lasting forever is…', options: ['an energy signal', 'a power signal', 'neither', 'both'], answer: 1, explanation: 'Infinite energy, finite average power.' },
      { kind: 'numeric', prompt: r`$x(t) = 2$ for $0 < t < 3$, zero elsewhere. Energy?`, answer: 12, tolerance: 0.001, explanation: r`$\int_0^3 4\,dt = 12$.` },
      { kind: 'numeric', prompt: r`Average power of $5\cos(\omega t)$?`, answer: 12.5, tolerance: 0.001, explanation: r`$A^2/2 = 25/2$.` },
    ],
    summary: ['∫|x|²dt = ∫|X|²df: energy is conserved.', 'Energy signals: finite energy. Power signals: finite average power.', '|X(f)|² shows where the energy is in frequency.'],
  },
}

export default lessons
