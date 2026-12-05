import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'what-is-signal': {
    what: r`A **signal** is any quantity that changes over time (or space) and carries information. Mathematically it is a function, usually written $x(t)$.

Signals come in a few basic types:
- **Continuous-time** signals are defined at every instant: the voltage from a microphone.
- **Discrete-time** signals are defined only at separate instants, $x[n]$ for $n = 0, 1, 2, \dots$: the numbers stored in an audio file.
- **Analog** signals can take any value; **digital** signals take only a fixed set of values (they are also *quantized*).
- **Deterministic** signals follow a formula; **random** signals (noise) can only be described statistically.`,
    why: r`Fourier analysis is a set of tools for signals. Before splitting a signal into frequencies, you need to know what kind of signal you have: a continuous one calls for integrals, while a sampled digital one calls for sums (the DFT and FFT).`,
    analogy: r`A continuous signal is a **ramp**: you can stand at any height. A discrete signal is a **staircase seen from above**: you can only stand on the steps. A digital signal is a staircase whose steps also have fixed heights, like a ruler marked only in millimetres.`,
    visual: { text: r`Switch between continuous, discrete, analog-vs-digital and noise views. Reduce the number of quantization levels and watch the digital signal become blocky.`, widget: { id: 'signal-types' } },
    derivation: [
      { text: 'A continuous-time signal is a function of a real variable t.', tex: r`x(t),\quad t \in \mathbb{R}` },
      { text: 'Sampling every Tₛ seconds produces a discrete-time signal indexed by whole numbers.', tex: r`x[n] = x(nT_s),\quad n \in \mathbb{Z}` },
      { text: 'Quantizing rounds each sample to the nearest of L levels (with step Δ).', tex: r`x_q[n] = \Delta\cdot\operatorname{round}\!\left(\frac{x[n]}{\Delta}\right)` },
      { text: 'With B bits we get L = 2ᴮ levels. Each extra bit halves the rounding error.', tex: r`L = 2^B` },
    ],
    formulas: [{ label: 'Sampling', tex: r`x[n] = x(nT_s)` }, { label: 'Quantization levels', tex: r`L = 2^B` }],
    symbols: [
      { symbol: 'x(t)', meaning: 'Continuous-time signal (round brackets).' },
      { symbol: 'x[n]', meaning: 'Discrete-time signal (square brackets); n is the sample index.' },
      { symbol: r`T_s`, meaning: 'Sampling interval in seconds.' },
      { symbol: r`\Delta`, meaning: 'Quantization step size.' },
      { symbol: 'B', meaning: 'Number of bits per sample.' },
    ],
    example: {
      problem: r`CD audio uses 16-bit samples. How many levels is that, and what is the step size for a range of $-1$ to $1$?`,
      steps: [
        { text: 'Number of levels.', tex: r`L = 2^{16} = 65\,536` },
        { text: 'The range 2 is split into L steps.', tex: r`\Delta = \frac{2}{65\,536} \approx 3.05\times10^{-5}` },
      ],
      answer: '65 536 levels with a step of about 0.00003.',
    },
    experiment: { widget: { id: 'signal-types' }, tasks: ['In the digital view, set the levels to 4. How much detail is lost?', 'Compare the noise view with a pure tone. Could you predict the next noise value?', 'Which signal types are stored in a phone’s audio recording?'] },
    mistakes: ['Thinking discrete means digital. Discrete refers to time; digital also requires quantized values.', 'Assuming x[n] is defined between samples. It is not; only the samples exist.', 'Believing noise has no structure. Its spectrum (Fourier transform) often tells you a lot.'],
    applications: ['Microphones and sensors produce continuous analog signals.', 'Audio files, images and videos are digital signals.', 'Electrocardiograms (ECG) and seismographs record biological and geological signals.', 'Communication systems carry information as signals.'],
    quiz: [
      { kind: 'mcq', prompt: 'A thermometer read once every hour gives…', options: ['a continuous-time signal', 'a discrete-time signal', 'a random signal only', 'no signal'], answer: 1, explanation: 'Values exist only at the hourly instants: discrete time.' },
      { kind: 'numeric', prompt: 'How many quantization levels does an 8-bit converter have?', answer: 256, tolerance: 0, explanation: r`$2^8 = 256$.` },
      { kind: 'mcq', prompt: r`Which notation denotes a discrete-time signal?`, options: ['x(t)', 'x[n]', 'X(f)', 'f(x)'], answer: 1, explanation: 'Square brackets and an integer index n mark discrete time.' },
    ],
    summary: ['A signal is a function carrying information, usually of time.', 'Continuous vs discrete refers to time; analog vs digital refers to values.', 'Sampling gives x[n] = x(nTₛ); quantization rounds values to 2ᴮ levels.'],
  },

  'periodic-signals': {
    what: r`A **periodic signal** repeats exactly after a fixed time $T$, its **period**: $x(t + T) = x(t)$. The number of repeats per second is the **fundamental frequency** $f_0 = 1/T$.

An **aperiodic** signal never repeats: a single drum hit, a spoken word, a pulse.`,
    why: r`Periodic signals have **discrete** spectra: only the fundamental $f_0$ and its whole-number multiples $2f_0, 3f_0, \dots$ (harmonics) can appear. Aperiodic signals have **continuous** spectra. This difference decides whether you use a Fourier series or a Fourier transform.`,
    analogy: r`A periodic signal is a **song on repeat**: listen to one loop and you know the rest. An aperiodic signal is a **single conversation**: it never plays back the same way again.`,
    visual: { text: r`Slide a shifted copy of the signal over the original. It lines up perfectly only at multiples of the period.`, widget: { id: 'periodic-test' } },
    derivation: [
      { text: 'Definition of periodicity.', tex: r`x(t + T) = x(t)\quad\forall t` },
      { text: 'If T works, every multiple kT also works.', tex: r`x(t + kT) = x(t),\ k \in \mathbb{Z}` },
      { text: 'The smallest positive T is the fundamental period, and it fixes the fundamental frequency.', tex: r`f_0 = 1/T` },
      { text: 'Only frequencies that complete whole cycles in T can be present: the harmonics.', tex: r`f_n = n f_0,\quad n = 1, 2, 3, \dots` },
    ],
    formulas: [{ label: 'Periodicity', tex: r`x(t + T) = x(t)` }, { label: 'Harmonics', tex: r`f_n = n f_0 = n/T` }],
    symbols: [
      { symbol: 'T', meaning: 'Fundamental period (seconds).' },
      { symbol: r`f_0`, meaning: 'Fundamental frequency (Hz).' },
      { symbol: r`f_n`, meaning: 'nth harmonic frequency.' },
    ],
    example: {
      problem: 'A violin plays a steady note that repeats every 2.27 ms. What are its fundamental and its first three harmonics?',
      steps: [
        { text: 'Fundamental frequency.', tex: r`f_0 = \frac{1}{0.00227} \approx 440\ \text{Hz}` },
        { text: 'Harmonics are multiples.', tex: r`880,\ 1320,\ 1760\ \text{Hz}` },
      ],
      answer: 'f₀ ≈ 440 Hz (the note A4); harmonics at 880, 1320 and 1760 Hz.',
    },
    experiment: { widget: { id: 'periodic-test' }, tasks: ['Find the period of the square wave.', 'For the sum of sines, is the period that of the faster or the slower component?', 'Why can you never make the irrational mix line up?'] },
    mistakes: ['Calling a signal periodic because it "looks repetitive" over a short window.', 'Confusing the period with half a period (the time between a peak and a trough).', 'Forgetting that harmonics are exact integer multiples of f₀.'],
    applications: ['Musical notes: the pitch is f₀ and the timbre comes from the harmonics.', 'Mains power at 50 or 60 Hz.', 'Clock signals in digital circuits.', 'Heartbeats (approximately periodic).'],
    quiz: [
      { kind: 'numeric', prompt: 'A signal repeats every 4 ms. What is its fundamental frequency?', answer: 250, tolerance: 0.01, unit: 'Hz', explanation: '1 / 0.004 = 250 Hz.' },
      { kind: 'mcq', prompt: 'Which frequencies can appear in a periodic signal with f₀ = 100 Hz?', options: ['Any frequency', 'Only 100 Hz', '100, 200, 300 Hz, …', '50, 100, 150 Hz, …'], answer: 2, explanation: 'Only whole-number multiples of the fundamental fit a whole number of cycles in each period.' },
      { kind: 'mcq', prompt: 'A single hand clap is…', options: ['periodic', 'aperiodic'], answer: 1, explanation: 'It happens once and never repeats.' },
    ],
    summary: ['Periodic: x(t + T) = x(t); f₀ = 1/T.', 'Periodic signals contain only harmonics nf₀.', 'Aperiodic signals have continuous spectra.'],
  },

  'sine-cosine-waves': {
    what: r`The **sine wave** $\sin(2\pi f t)$ and the **cosine wave** $\cos(2\pi f t)$ are the purest signals there are: they contain exactly **one frequency**. They have the same shape; cosine is simply sine shifted a quarter cycle earlier.

Any sinusoid $A\cos(2\pi f t + \varphi)$ can be written as a mix of a cosine and a sine at the same frequency:
$$A\cos(2\pi f t + \varphi) = a\cos(2\pi f t) + b\sin(2\pi f t)$$`,
    why: r`Sines and cosines are the **atoms** of Fourier analysis. Every Fourier coefficient answers the question "how much cosine and how much sine of this frequency is in the signal?". The identity above is why both are needed: together they can represent any amplitude and phase.`,
    analogy: r`Sine and cosine are like the **east and north components** of a direction. Any direction (any phase) can be reached by walking some distance east and some distance north.`,
    visual: { text: r`Watch a point travel round the unit circle. Its height draws the sine and its horizontal position draws the cosine.`, widget: { id: 'unit-circle' } },
    derivation: [
      { text: 'Expand with the angle-sum identity.', tex: r`A\cos(\theta + \varphi) = A\cos\varphi\cos\theta - A\sin\varphi\sin\theta` },
      { text: 'Match the coefficients.', tex: r`a = A\cos\varphi,\qquad b = -A\sin\varphi` },
      { text: 'Recover amplitude and phase from a and b.', tex: r`A = \sqrt{a^2 + b^2},\qquad \varphi = \operatorname{atan2}(-b, a)` },
      { text: 'The quarter-cycle relationship.', tex: r`\cos\theta = \sin(\theta + \tfrac{\pi}{2})` },
    ],
    formulas: [{ label: 'Cosine–sine form', tex: r`A\cos(\omega t + \varphi) = a\cos\omega t + b\sin\omega t` }, { label: 'Amplitude', tex: r`A = \sqrt{a^2 + b^2}` }],
    symbols: [
      { symbol: 'a', meaning: 'Amount of cosine at this frequency.' },
      { symbol: 'b', meaning: 'Amount of sine at this frequency.' },
      { symbol: 'A', meaning: 'Overall amplitude.' },
      { symbol: r`\varphi`, meaning: 'Phase.' },
      { symbol: r`\omega`, meaning: 'Angular frequency 2πf.' },
    ],
    example: {
      problem: r`Write $\cos(\omega t) + \sqrt3\sin(\omega t)$ as a single cosine.`,
      steps: [
        { text: 'Amplitude.', tex: r`A = \sqrt{1 + 3} = 2` },
        { text: 'From a = A cos φ = 1 and b = −A sin φ = √3: cos φ = ½, sin φ = −√3/2.', tex: r`\varphi = -\frac{\pi}{3}` },
        { text: 'Result.', tex: r`2\cos\!\left(\omega t - \tfrac{\pi}{3}\right)` },
      ],
      answer: r`$2\cos(\omega t - \pi/3)$.`,
    },
    experiment: { widget: { id: 'wave-mixer', props: { initial: [{ type: 'cosine', amplitude: 1, frequency: 2, phase: 0 }, { type: 'sine', amplitude: 1, frequency: 2, phase: 0 }], title: 'Cosine + sine at the same frequency' } }, tasks: ['The sum is still a pure 2 Hz wave. Check the spectrum: one line only.', 'Change the sine amplitude. Does the frequency of the sum change? (No, only its amplitude and phase.)', 'Make the sine 3 Hz instead. Now the spectrum has two lines.'] },
    mistakes: ['Thinking a sum of a sine and a cosine at the same frequency makes two frequencies. It makes one.', 'Forgetting that phase matters: sin and cos have equal amplitudes but different timing.', 'Using atan(b/a) without checking the quadrant.'],
    applications: ['AC power and radio carriers are sinusoids.', 'Quadrature (I/Q) radio transmits separate cosine and sine components.', 'Fourier series coefficients aₙ and bₙ are cosine and sine amounts.', 'Pure test tones in audio engineering.'],
    quiz: [
      { kind: 'mcq', prompt: r`$\cos(\theta)$ equals…`, options: [r`$\sin(\theta - \pi/2)$`, r`$\sin(\theta + \pi/2)$`, r`$-\sin\theta$`, r`$\sin(2\theta)$`], answer: 1, explanation: 'Cosine leads sine by a quarter cycle (π/2).' },
      { kind: 'numeric', prompt: r`What is the amplitude of $3\cos\omega t + 4\sin\omega t$?`, answer: 5, tolerance: 0.001, explanation: r`$\sqrt{9 + 16} = 5$.` },
      { kind: 'mcq', prompt: 'How many frequencies does 2 sin(10t) + 5 cos(10t) contain?', options: ['0', '1', '2', 'infinitely many'], answer: 1, explanation: 'Both terms share the same frequency, so the sum is one sinusoid.' },
    ],
    summary: ['Sine and cosine each contain exactly one frequency.', 'cos θ = sin(θ + π/2).', 'Any sinusoid = a·cos + b·sin at the same frequency, with A = √(a² + b²).'],
  },

  'classic-waveforms': {
    what: r`Besides sine waves, four shapes appear everywhere in electronics and music:

- **Square wave**: jumps between $+1$ and $-1$, spending half of each period at each level.
- **Triangle wave**: ramps linearly up and down.
- **Sawtooth wave**: ramps up linearly, then drops instantly.
- **Pulse train**: short bursts separated by gaps; the fraction of time "on" is the **duty cycle**.

All of them are periodic, but none is a single sine wave. Each contains a fundamental plus a characteristic set of **harmonics**.`,
    why: r`These shapes are the classic examples of Fourier series. Their sharp corners and jumps require many harmonics, which teaches a key rule: **the sharper the features, the more high frequencies you need**. They are also what synthesizers, clocks and switching power supplies actually produce.`,
    analogy: r`A sine wave is a **smooth hill road**. A triangle is a **mountain path of straight slopes**. A square wave is a **staircase with sheer cliffs**. A sawtooth is a **ski jump**: a steady climb and a sudden drop. The cliffs are what make high harmonics.`,
    visual: { text: r`Switch between the waveforms and listen. Their spectra (right) show which harmonics each contains and how fast they fade.`, widget: { id: 'waveform-gallery' } },
    derivation: [
      { text: 'The square wave contains only odd harmonics, falling as 1/n.', tex: r`\text{square}(t) = \frac{4}{\pi}\left(\sin\omega t + \tfrac13\sin3\omega t + \tfrac15\sin5\omega t + \cdots\right)` },
      { text: 'The triangle has only odd harmonics, falling much faster, as 1/n², because it has corners but no jumps.', tex: r`\text{tri}(t) = \frac{8}{\pi^2}\left(\sin\omega t - \tfrac19\sin3\omega t + \tfrac1{25}\sin5\omega t - \cdots\right)` },
      { text: 'The sawtooth contains all harmonics, falling as 1/n.', tex: r`\text{saw}(t) = \frac{2}{\pi}\left(\sin\omega t - \tfrac12\sin2\omega t + \tfrac13\sin3\omega t - \cdots\right)` },
      { text: 'General rule: a jump in the signal gives harmonics ∝ 1/n; a corner (jump in slope) gives ∝ 1/n².' },
    ],
    formulas: [{ label: 'Square wave', tex: r`\frac{4}{\pi}\sum_{n\ \text{odd}}\frac{\sin(n\omega t)}{n}` }, { label: 'Duty cycle', tex: r`D = \frac{t_{\text{on}}}{T}` }],
    symbols: [
      { symbol: r`\omega`, meaning: 'Fundamental angular frequency 2π/T.' },
      { symbol: 'n', meaning: 'Harmonic number.' },
      { symbol: 'D', meaning: 'Duty cycle: fraction of the period spent "on".' },
      { symbol: r`t_{\text{on}}`, meaning: 'Duration of the high part of a pulse.' },
    ],
    example: {
      problem: r`What is the amplitude of the 5th harmonic of a square wave of height ±1, relative to its fundamental?`,
      steps: [
        { text: 'Square-wave harmonic amplitudes are 4/(πn).', tex: r`b_1 = \frac{4}{\pi},\qquad b_5 = \frac{4}{5\pi}` },
        { text: 'Ratio.', tex: r`\frac{b_5}{b_1} = \frac15 = 0.2` },
      ],
      answer: 'One fifth of the fundamental (about −14 dB).',
    },
    experiment: { widget: { id: 'waveform-gallery' }, tasks: ['Which waveform has no even harmonics?', 'Compare square and triangle by ear. Why does the triangle sound softer?', 'Which waveform has the most high-frequency energy?'] },
    mistakes: ['Thinking a square wave has "one frequency". It has infinitely many odd harmonics.', 'Assuming all waveforms have all harmonics. Symmetry removes the even ones from square and triangle waves.', 'Confusing duty cycle with frequency.'],
    applications: ['Digital clock signals are square waves.', 'Analog synthesizers start from sawtooth and square oscillators.', 'PWM motor control and LED dimming use pulse trains.', 'Triangle waves sweep oscilloscopes and test equipment.'],
    quiz: [
      { kind: 'mcq', prompt: 'Which harmonics does a symmetric square wave contain?', options: ['All', 'Odd only', 'Even only', 'None'], answer: 1, explanation: 'Its half-wave symmetry cancels every even harmonic.' },
      { kind: 'mcq', prompt: 'Why do triangle harmonics fall faster than square harmonics?', options: ['The triangle is quieter', 'The triangle has corners but no jumps, so its harmonics fall as 1/n² instead of 1/n', 'The triangle has a lower frequency', 'They do not'], answer: 1, explanation: 'Smoother signals need less high-frequency content.' },
      { kind: 'numeric', prompt: 'A pulse is high for 2 ms of every 8 ms. What is its duty cycle in percent?', answer: 25, tolerance: 0.01, unit: '%', explanation: '2 / 8 = 0.25 = 25%.' },
    ],
    summary: ['Square, triangle, sawtooth and pulse waves are periodic but not sinusoidal.', 'Jumps give harmonics ∝ 1/n; corners give ∝ 1/n².', 'Symmetric square and triangle waves have odd harmonics only.'],
  },

  'wave-parameters': {
    what: r`Every wave is summarised by a handful of numbers:

- **Amplitude** $A$: peak height.
- **Frequency** $f$: cycles per second (Hz).
- **Period** $T = 1/f$: time for one cycle.
- **Angular frequency** $\omega = 2\pi f$: radians per second.
- **Phase** $\varphi$: starting angle, which shifts the wave in time by $-\varphi/\omega$.

The general sinusoid is $x(t) = A\sin(\omega t + \varphi)$.`,
    why: r`A Fourier spectrum is a list of these parameters, one set per frequency. Converting fluently between $f$, $T$ and $\omega$, and between phase and time shift, is needed in almost every calculation in the rest of the course.`,
    analogy: r`Think of a **runner on a circular track**. The track’s radius is the amplitude, the laps per minute is the frequency, the time per lap is the period, and the runner’s starting position on the track is the phase.`,
    visual: { text: r`Move the three sliders. The shaded band shows one period; the dashed reference is $\sin(2\pi t)$.`, widget: { id: 'wave-params', props: { showPeriod: true } } },
    derivation: [
      { text: 'One cycle is 2π radians and takes T seconds.', tex: r`\omega = \frac{2\pi}{T} = 2\pi f` },
      { text: 'A phase φ means the wave reaches each point earlier by φ/ω seconds.', tex: r`A\sin(\omega t + \varphi) = A\sin\!\big(\omega(t - t_0)\big),\quad t_0 = -\frac{\varphi}{\omega}` },
      { text: 'Peak-to-peak height is twice the amplitude.', tex: r`x_{pp} = 2A` },
      { text: 'The RMS (effective) value of a sinusoid, used for power.', tex: r`x_{\text{rms}} = \frac{A}{\sqrt2}` },
    ],
    formulas: [{ label: 'Relations', tex: r`T = \frac1f,\quad \omega = 2\pi f` }, { label: 'Phase ↔ delay', tex: r`t_0 = -\frac{\varphi}{2\pi f}` }, { label: 'RMS of a sinusoid', tex: r`x_{\text{rms}} = A/\sqrt2` }],
    symbols: [
      { symbol: 'A', meaning: 'Amplitude.' },
      { symbol: 'f, T, ω', meaning: 'Frequency (Hz), period (s), angular frequency (rad/s).' },
      { symbol: r`\varphi`, meaning: 'Phase (rad).' },
      { symbol: r`t_0`, meaning: 'Equivalent time shift (s).' },
      { symbol: 'rms', meaning: 'Root mean square: the effective value.' },
    ],
    example: {
      problem: r`Mains voltage in some countries is $230\ \text{V}$ RMS at $50\ \text{Hz}$. Find the peak voltage, the period and ω.`,
      steps: [
        { text: 'Peak from RMS.', tex: r`A = 230\sqrt2 \approx 325\ \text{V}` },
        { text: 'Period.', tex: r`T = 1/50 = 20\ \text{ms}` },
        { text: 'Angular frequency.', tex: r`\omega = 2\pi\cdot50 \approx 314\ \text{rad/s}` },
      ],
      answer: '≈ 325 V peak, T = 20 ms, ω ≈ 314 rad/s.',
    },
    experiment: { widget: { id: 'wave-params' }, tasks: ['Set f = 2 Hz. Check that the period band is 0.5 s wide.', 'Find the phase that makes the wave start at its minimum.', 'Set A = 0.5. What is the peak-to-peak value?'] },
    mistakes: ['Writing sin(ft) instead of sin(2πft).', 'Mixing up hertz and rad/s.', 'Quoting RMS values as if they were peaks (230 V mains peaks at about 325 V).'],
    applications: ['Electrical engineers specify voltages as RMS.', 'Audio equipment is rated by frequency range in Hz.', 'Motor speeds are given in rad/s or RPM.', 'Phase shifts align signals in antenna arrays.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is $\omega$ for a $10\ \text{Hz}$ wave? (two decimals)`, answer: 62.83, tolerance: 0.02, unit: 'rad/s', explanation: r`$2\pi\cdot10 \approx 62.83$ rad/s.` },
      { kind: 'numeric', prompt: 'A sinusoid has peak 10 V. What is its RMS value? (two decimals)', answer: 7.07, tolerance: 0.01, unit: 'V', explanation: r`$10/\sqrt2 \approx 7.07$ V.` },
      { kind: 'numeric', prompt: r`A 5 Hz wave has phase $\pi/2$. By how many milliseconds does it lead $\sin(2\pi\cdot5t)$?`, answer: 50, tolerance: 0.1, unit: 'ms', explanation: r`$t = \varphi/(2\pi f) = (\pi/2)/(10\pi) = 0.05$ s = 50 ms.` },
    ],
    summary: ['A, f, T, ω and φ describe a sinusoid.', 'ω = 2πf = 2π/T.', 'Phase is equivalent to a time shift of −φ/ω.'],
  },

  wavelength: {
    what: r`When a wave travels through space (sound in air, light, ripples on water), its pattern repeats in **distance** as well as time. The repeat distance is the **wavelength** $\lambda$ (lambda).

Speed, frequency and wavelength are linked by one simple law:
$$v = f\lambda$$

In one period $T$ the wave moves forward exactly one wavelength.`,
    why: r`Wavelength connects frequency to physical size. It sets the size of antennas, the resolution of radar and ultrasound, the spacing of microphone arrays, and why low bass notes go round corners while high notes do not. In images, **spatial frequency** (cycles per metre or per pixel) is the 2-D Fourier analogue.`,
    analogy: r`Picture **people doing a stadium wave**. The time between your own stand-ups is the period; the distance between two people standing at the same moment is the wavelength; how fast the wave travels round the stadium is the speed.`,
    visual: { text: r`A travelling wave moves across the screen. Measure λ with the bracket and change the medium (air, water, steel) to see how speed changes λ at a fixed frequency.`, widget: { id: 'wavelength' } },
    derivation: [
      { text: 'In one period T the crest moves one wavelength.', tex: r`v = \frac{\lambda}{T}` },
      { text: 'Since T = 1/f:', tex: r`v = f\lambda` },
      { text: 'A travelling wave depends on both position and time.', tex: r`y(x, t) = A\sin\!\big(2\pi(ft - x/\lambda)\big) = A\sin(\omega t - kx)` },
      { text: 'k = 2π/λ is the wavenumber: spatial angular frequency.', tex: r`k = \frac{2\pi}{\lambda}` },
    ],
    formulas: [{ label: 'Wave equation of speed', tex: r`v = f\lambda` }, { label: 'Travelling wave', tex: r`y(x,t) = A\sin(\omega t - kx),\quad k = 2\pi/\lambda` }],
    symbols: [
      { symbol: r`\lambda`, meaning: 'Wavelength (metres).' },
      { symbol: 'v', meaning: 'Propagation speed (m/s).' },
      { symbol: 'k', meaning: 'Wavenumber (rad/m).' },
      { symbol: 'x', meaning: 'Position (m).' },
    ],
    example: {
      problem: r`Wi-Fi at $2.4\ \text{GHz}$ travels at $3\times10^8\ \text{m/s}$. What is its wavelength?`,
      steps: [{ text: 'Rearrange v = fλ.', tex: r`\lambda = \frac{v}{f} = \frac{3\times10^8}{2.4\times10^9} = 0.125\ \text{m}` }],
      answer: '12.5 cm, which is why Wi-Fi antennas are a few centimetres long.',
    },
    experiment: { widget: { id: 'wavelength' }, tasks: ['Double the frequency. What happens to λ?', 'Switch to water. Sound is about 4× faster there; what happens to λ at the same frequency?', 'Find the frequency that gives λ = 1 m in air.'] },
    mistakes: ['Thinking frequency changes when a wave enters a new medium. The frequency stays; speed and wavelength change.', 'Confusing wavelength (distance) with period (time).', 'Using the speed of light for sound waves.'],
    applications: ['Antenna lengths are fractions of λ.', 'Ultrasound imaging resolution is limited to about λ.', 'Musical instrument size relates to the wavelengths of their notes.', 'Spatial frequency in images, analysed by the 2-D Fourier transform.'],
    quiz: [
      { kind: 'numeric', prompt: r`Sound in air travels at $340\ \text{m/s}$. What is the wavelength of a $170\ \text{Hz}$ tone?`, answer: 2, tolerance: 0.001, unit: 'm', explanation: '340 / 170 = 2 m.' },
      { kind: 'mcq', prompt: 'A wave passes from air into water. Which stays the same?', options: ['Speed', 'Wavelength', 'Frequency', 'All of them'], answer: 2, explanation: 'Frequency is set by the source; speed and wavelength change with the medium.' },
      { kind: 'numeric', prompt: r`What is the wavenumber $k$ for $\lambda = \pi\ \text{m}$?`, answer: 2, tolerance: 0.001, unit: 'rad/m', explanation: r`$k = 2\pi/\pi = 2$.` },
    ],
    summary: ['Wavelength λ is the repeat distance of a travelling wave.', 'v = fλ.', 'Wavenumber k = 2π/λ is the spatial analogue of ω.'],
  },

  sampling: {
    what: r`**Sampling** turns a continuous signal into a list of numbers by measuring it at regular instants $t = nT_s$. The **sampling rate** (sampling frequency) is $f_s = 1/T_s$ samples per second.

$$x[n] = x(nT_s)$$

Sampling is how every microphone, camera and sensor gets its data into a computer.`,
    why: r`The DFT and FFT work on samples, not on continuous signals. Understanding sampling tells you which frequencies a digital system can represent and how fine its frequency resolution is. Get it wrong and you get **aliasing**: frequencies that are not really there.`,
    analogy: r`Sampling is like **taking photos of a dancer with a strobe light**. Flash fast enough and you can follow every move. Flash too slowly and the dancer seems to jump about, or even move backwards.`,
    visual: { text: r`Change the signal frequency and the sampling rate. Dots are samples; the dashed line is what you would reconstruct by joining them smoothly.`, widget: { id: 'sampling' } },
    derivation: [
      { text: 'Sample at regular intervals.', tex: r`t_n = nT_s = \frac{n}{f_s}` },
      { text: 'For a sinusoid, the samples are:', tex: r`x[n] = \cos(2\pi f n / f_s)` },
      { text: 'Only the ratio f/fₛ matters. It is the digital frequency, in cycles per sample.', tex: r`\nu = \frac{f}{f_s}` },
      { text: 'Adding a whole number of cycles per sample changes nothing, so f and f + fₛ give identical samples.', tex: r`\cos\!\big(2\pi(f + f_s)\tfrac{n}{f_s}\big) = \cos\!\big(2\pi f\tfrac{n}{f_s} + 2\pi n\big) = \cos\!\big(2\pi f\tfrac{n}{f_s}\big)` },
    ],
    formulas: [{ label: 'Sampling', tex: r`x[n] = x(n/f_s)` }, { label: 'Samples in a duration D', tex: r`N = f_s D` }],
    symbols: [
      { symbol: r`f_s`, meaning: 'Sampling rate (samples per second, Hz).' },
      { symbol: r`T_s`, meaning: 'Sampling interval = 1/fₛ.' },
      { symbol: 'n', meaning: 'Sample index.' },
      { symbol: r`\nu`, meaning: 'Normalized (digital) frequency in cycles per sample.' },
    ],
    example: {
      problem: r`Audio is sampled at $48\ \text{kHz}$. How many samples are in $2.5\ \text{s}$, and what is $T_s$?`,
      steps: [
        { text: 'Sampling interval.', tex: r`T_s = 1/48\,000 \approx 20.8\ \mu\text{s}` },
        { text: 'Number of samples.', tex: r`N = 48\,000 \times 2.5 = 120\,000` },
      ],
      answer: '120 000 samples, one every 20.8 µs.',
    },
    experiment: { widget: { id: 'sampling' }, tasks: ['Set f = 2 Hz and fₛ = 20 Hz. Does the reconstruction match?', 'Lower fₛ towards 4 Hz. What happens?', 'Set fₛ below 4 Hz. What frequency does the reconstruction show?'] },
    mistakes: ['Assuming more samples always fixes everything. The rate matters relative to the highest frequency.', 'Forgetting to filter out high frequencies before sampling (anti-aliasing filter).', 'Confusing the sampling rate with the bit depth.'],
    applications: ['CD audio: 44.1 kHz; video sound: 48 kHz.', 'Digital cameras sample light spatially (pixels).', 'Medical sensors (ECG at 250–1000 Hz).', 'Software-defined radio samples at millions of samples per second.'],
    quiz: [
      { kind: 'numeric', prompt: 'A sensor is sampled every 2 ms. What is fₛ?', answer: 500, tolerance: 0.01, unit: 'Hz', explanation: '1 / 0.002 = 500 Hz.' },
      { kind: 'mcq', prompt: 'With fₛ = 1000 Hz, which tone gives exactly the same samples as a 100 Hz tone?', options: ['200 Hz', '950 Hz', '1100 Hz', '500 Hz'], answer: 2, explanation: '100 + 1000 = 1100 Hz adds exactly one full cycle between samples, so every sample is the same.' },
      { kind: 'numeric', prompt: 'How many samples are in 0.1 s at 44.1 kHz?', answer: 4410, tolerance: 0, explanation: '44 100 × 0.1 = 4410.' },
    ],
    summary: ['Sampling measures x(t) at t = n/fₛ.', 'Only f/fₛ matters to the samples.', 'Frequencies that differ by fₛ are indistinguishable after sampling.'],
  },

  nyquist: {
    what: r`The **Nyquist–Shannon sampling theorem** says: a signal containing no frequencies above $f_{\max}$ can be reconstructed **perfectly** from its samples if

$$f_s > 2f_{\max}$$

Half the sampling rate, $f_s/2$, is called the **Nyquist frequency**. It is the highest frequency a sampled system can represent.`,
    why: r`This theorem is why digital audio, images and communications work at all. It tells engineers how fast to sample (CDs use 44.1 kHz to cover hearing up to about 20 kHz) and why the frequency axis of every DFT/FFT stops at $f_s/2$.`,
    analogy: r`To capture a **ball bouncing up and down**, you must photograph it at least once going up and once coming down in every bounce. With fewer photos you cannot tell how many bounces really happened.`,
    visual: { text: r`Move the sampling rate across the $2f$ line. Above it the reconstruction matches; below it, a wrong, slower wave appears.`, widget: { id: 'sampling', props: { mode: 'nyquist', initialF: 3, initialFs: 10 } } },
    derivation: [
      { text: 'A sampled spectrum is the original spectrum repeated at every multiple of fₛ.', tex: r`X_s(f) = f_s\sum_{k} X(f - kf_s)` },
      { text: 'The original occupies −f_max … f_max. The first copy starts at fₛ − f_max.' },
      { text: 'For copies not to overlap, the copy must start above the original’s top edge.', tex: r`f_s - f_{\max} > f_{\max}` },
      { text: 'Hence the Nyquist condition.', tex: r`f_s > 2f_{\max}` },
      { text: 'Then an ideal low-pass filter that keeps |f| < fₛ/2 recovers x(t) exactly (sinc interpolation).', tex: r`x(t) = \sum_n x[n]\,\operatorname{sinc}\!\left(f_s t - n\right)` },
    ],
    formulas: [{ label: 'Nyquist condition', tex: r`f_s > 2f_{\max}` }, { label: 'Nyquist frequency', tex: r`f_N = f_s/2` }, { label: 'Reconstruction', tex: r`x(t) = \sum_n x[n]\operatorname{sinc}(f_s t - n)` }],
    symbols: [
      { symbol: r`f_{\max}`, meaning: 'Highest frequency present in the signal.' },
      { symbol: r`f_N`, meaning: 'Nyquist frequency = fₛ/2.' },
      { symbol: r`\operatorname{sinc}(x)`, meaning: 'sin(πx)/(πx), the ideal interpolation kernel.' },
    ],
    example: {
      problem: r`Human hearing extends to about $20\ \text{kHz}$. What is the minimum sampling rate, and why do CDs use $44.1\ \text{kHz}$?`,
      steps: [
        { text: 'Nyquist condition.', tex: r`f_s > 2\times20\ \text{kHz} = 40\ \text{kHz}` },
        { text: 'The extra 4.1 kHz leaves room for a practical anti-aliasing filter to roll off between 20 kHz and 22.05 kHz.' },
      ],
      answer: 'At least 40 kHz; 44.1 kHz adds a guard band for real filters.',
    },
    experiment: { widget: { id: 'sampling', props: { mode: 'nyquist' } }, tasks: ['Find the lowest fₛ that still reconstructs a 3 Hz tone correctly.', 'What happens exactly at fₛ = 2f? (Try different phases: samples may land on zeros.)', 'Why is "exactly 2×" not enough in practice?'] },
    mistakes: ['Using ≥ instead of >: sampling at exactly 2f can miss the signal entirely.', 'Applying the theorem to the main frequency instead of the highest one (including harmonics and noise).', 'Forgetting that real filters are not ideal, so practical systems sample faster than 2f_max.'],
    applications: ['Audio: 44.1 / 48 / 96 kHz.', 'Telephone speech: 8 kHz sampling for 3.4 kHz bandwidth.', 'Medical imaging and oscilloscopes.', 'Every FFT spectrum ends at fₛ/2.'],
    quiz: [
      { kind: 'numeric', prompt: 'A signal has components up to 3 kHz. What is the Nyquist rate (minimum fₛ)?', answer: 6000, tolerance: 0, unit: 'Hz', explanation: r`$2 \times 3000 = 6000$ Hz (sample faster than this).` },
      { kind: 'numeric', prompt: r`A system samples at $16\ \text{kHz}$. What is its Nyquist frequency?`, answer: 8000, tolerance: 0, unit: 'Hz', explanation: 'fₛ / 2 = 8 kHz.' },
      { kind: 'mcq', prompt: 'Why does the frequency axis of an FFT of real data stop at fₛ/2?', options: ['Software limitation', 'Higher frequencies cannot be distinguished from lower ones after sampling', 'To save memory', 'Because of the window'], answer: 1, explanation: 'Beyond fₛ/2, frequencies alias onto lower ones; the upper half mirrors the lower half.' },
    ],
    summary: ['Sample faster than twice the highest frequency.', 'fₛ/2 is the Nyquist frequency, the limit of a digital system.', 'Below the Nyquist rate the spectral copies overlap: aliasing.'],
  },

  aliasing: {
    what: r`**Aliasing** happens when a signal is sampled too slowly: a high frequency produces the same samples as a lower frequency, so it **masquerades** as that lower frequency (its *alias*).

For a tone at $f$ sampled at $f_s$, the apparent frequency is
$$f_{\text{alias}} = \big|\,f - f_s\cdot\operatorname{round}(f/f_s)\,\big|$$
which always lies between $0$ and $f_s/2$.`,
    why: r`Aliasing cannot be undone after sampling: the information is lost. It causes false tones in audio, moiré patterns in photos and "wagon wheels" turning backwards in films. That is why every converter has an **anti-aliasing filter** before it, and why you must understand aliasing to trust any spectrum.`,
    analogy: r`The **wagon-wheel effect** in movies: a wheel spinning forward at 23 turns per second, filmed at 24 frames per second, appears to turn slowly *backwards*: each frame catches the spoke just short of where it was.`,
    visual: { text: r`Raise the signal frequency above the Nyquist frequency. The samples (dots) follow a slower wave: the alias. The readout predicts its frequency.`, widget: { id: 'sampling', props: { mode: 'aliasing', initialF: 9, initialFs: 10 } } },
    derivation: [
      { text: 'Samples of a cosine at f.', tex: r`\cos(2\pi f n/f_s)` },
      { text: 'Subtracting any multiple k of fₛ leaves the samples unchanged.', tex: r`\cos(2\pi(f - kf_s)n/f_s) = \cos(2\pi fn/f_s - 2\pi kn) = \cos(2\pi fn/f_s)` },
      { text: 'Cosine is even, so −f gives the same samples as f.', tex: r`\cos(-\theta) = \cos\theta` },
      { text: 'So f is folded into the range [0, fₛ/2]: the alias.', tex: r`f_a = |f - k f_s|,\quad k = \operatorname{round}(f/f_s)` },
    ],
    formulas: [{ label: 'Alias frequency', tex: r`f_a = \left|f - f_s\operatorname{round}\!\left(\tfrac{f}{f_s}\right)\right|` }, { label: 'Fold-over around the Nyquist frequency', tex: r`f_s/2 < f < f_s \;\Rightarrow\; f_a = f_s - f` }],
    symbols: [
      { symbol: r`f_a`, meaning: 'Apparent (alias) frequency after sampling.' },
      { symbol: 'k', meaning: 'The whole number of fₛ steps removed.' },
      { symbol: r`\operatorname{round}`, meaning: 'Round to the nearest integer.' },
    ],
    example: {
      problem: r`A $7\ \text{kHz}$ tone is sampled at $10\ \text{kHz}$. What frequency appears in the samples?`,
      steps: [
        { text: 'Nyquist frequency is 5 kHz; 7 kHz is above it, so aliasing occurs.' },
        { text: 'Nearest multiple of 10 kHz to 7 kHz is 10 kHz (k = 1).', tex: r`f_a = |7 - 10| = 3\ \text{kHz}` },
      ],
      answer: 'It appears as a 3 kHz tone.',
    },
    experiment: { widget: { id: 'sampling', props: { mode: 'aliasing' } }, tasks: ['With fₛ = 10 Hz, try f = 6, 9, 11 and 19 Hz. Predict each alias first.', 'Find a frequency that aliases to 0 Hz (a constant).', 'Make f equal to fₛ exactly. What do the samples look like?'] },
    mistakes: ['Expecting to remove aliasing after sampling. It must be prevented beforehand with a low-pass filter.', 'Forgetting that harmonics of a signal can alias even when the fundamental is fine.', 'Thinking aliases are always lower than the original by fₛ. They fold back and forth.'],
    applications: ['Anti-aliasing filters in every ADC.', 'Moiré patterns in digital photos of fine fabrics.', 'Wagon-wheel and propeller effects in video.', 'Deliberate undersampling in radio receivers ("bandpass sampling").'],
    quiz: [
      { kind: 'numeric', prompt: r`A $900\ \text{Hz}$ tone is sampled at $1000\ \text{Hz}$. What is the alias frequency?`, answer: 100, tolerance: 0.01, unit: 'Hz', explanation: '|900 − 1000| = 100 Hz.' },
      { kind: 'numeric', prompt: r`A $2600\ \text{Hz}$ tone is sampled at $1000\ \text{Hz}$. Alias?`, answer: 400, tolerance: 0.01, unit: 'Hz', explanation: 'round(2.6) = 3; |2600 − 3000| = 400 Hz.' },
      { kind: 'mcq', prompt: 'How do engineers prevent aliasing?', options: ['Use more bits', 'Low-pass filter the signal before sampling', 'Apply an FFT', 'Sample slower'], answer: 1, explanation: 'Removing frequencies above fₛ/2 before sampling guarantees there is nothing to alias.' },
    ],
    summary: ['Undersampled frequencies masquerade as lower ones (aliases).', 'Aliases fold into [0, fₛ/2].', 'Prevent aliasing with an anti-aliasing filter; it cannot be undone later.'],
  },
}

export default lessons
