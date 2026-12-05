import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'fs-intro': {
    what: r`A **Fourier series** writes a periodic function as a sum of a constant plus sines and cosines at whole-number multiples of its fundamental frequency:

$$f(t) = a_0 + \sum_{n=1}^{\infty}\big(a_n\cos(n\omega_0 t) + b_n\sin(n\omega_0 t)\big),\qquad \omega_0 = \frac{2\pi}{T}$$

**History.** In 1807 the French mathematician and engineer **Joseph Fourier** was studying how heat spreads through a metal plate. He found he could solve the heat equation for simple sine-shaped temperature profiles, and then claimed that *any* temperature profile, even one with jumps, could be built from such sines. Leading mathematicians of the day (Lagrange among them) doubted it. It took most of the 19th century, with work by Dirichlet, Riemann and others, to settle exactly when and how the series converges. The answer reshaped mathematics, leading to modern ideas of functions, integrals and infinite-dimensional spaces.`,
    why: r`The Fourier series is the first and simplest form of Fourier analysis. It turns a periodic signal into a **countable list of numbers** (the coefficients), which can be analysed, filtered, compressed or transmitted. All later tools (the Fourier transform, DFT and FFT) grow out of it.`,
    analogy: r`A Fourier series is like **mixing paint from a fixed palette**: the palette is the set of harmonics, and the coefficients say how much of each colour to use. With enough colours you can match any shade, and even shades with sharp edges, if you allow infinitely many.`,
    visual: { text: r`Choose a target shape and add harmonics one at a time. Watch the sum of smooth waves gradually take on corners and jumps.`, widget: { id: 'fourier-series', props: { N: 1 } } },
    derivation: [
      { text: 'Fourier’s heat equation: temperature u(x, t) on a rod of length π with cold ends.', tex: r`\frac{\partial u}{\partial t} = k\frac{\partial^2 u}{\partial x^2}` },
      { text: 'A single sine profile simply decays without changing shape.', tex: r`u(x,t) = e^{-kn^2 t}\sin(nx)` },
      { text: 'Because the equation is linear, sums of such solutions are also solutions.', tex: r`u(x,t) = \sum_n b_n e^{-kn^2t}\sin(nx)` },
      { text: 'So if the starting temperature can be written as a sine series, the problem is solved. That was Fourier’s bold claim.', tex: r`u(x,0) = \sum_n b_n\sin(nx)` },
    ],
    formulas: [{ label: 'Trigonometric Fourier series', tex: r`f(t) = a_0 + \sum_{n=1}^{\infty}\big(a_n\cos n\omega_0 t + b_n\sin n\omega_0 t\big)` }],
    symbols: [
      { symbol: 'T', meaning: 'Period of f.' },
      { symbol: r`\omega_0`, meaning: 'Fundamental angular frequency 2π/T.' },
      { symbol: r`a_0`, meaning: 'Average (DC) value.' },
      { symbol: r`a_n, b_n`, meaning: 'Cosine and sine coefficients of harmonic n.' },
    ],
    example: {
      problem: r`Which harmonics are present in $f(t) = 1 + 2\cos(3t) - \sin(5t)$, if $T = 2\pi$?`,
      steps: [
        { text: 'Here ω₀ = 1. Match the terms with the series.', tex: r`a_0 = 1,\quad a_3 = 2,\quad b_5 = -1` },
        { text: 'All other coefficients are zero.' },
      ],
      answer: 'A DC level of 1, the 3rd harmonic (cosine, 2) and the 5th harmonic (sine, −1).',
    },
    experiment: { widget: { id: 'fourier-series' }, tasks: ['With the square wave, how many harmonics until it "looks square"?', 'Which shape converges fastest: square, triangle or sawtooth?', 'Look at the coefficient bar chart. How do the bars shrink?'] },
    mistakes: ['Thinking a Fourier series is an approximation only. With infinitely many terms it equals the function (at points of continuity).', 'Using non-integer multiples of the fundamental. A Fourier series uses only harmonics nω₀.', 'Applying a Fourier series directly to non-periodic signals (that needs the transform).'],
    applications: ['Heat flow and vibrating strings, the original applications.', 'Analysing musical notes and timbre.', 'Harmonic distortion in power grids.', 'Electronic circuit analysis with periodic inputs.'],
    quiz: [
      { kind: 'mcq', prompt: 'What physical problem led Fourier to his series?', options: ['Planetary orbits', 'Heat conduction', 'Radio waves', 'Sound recording'], answer: 1, explanation: 'He was solving the heat equation in 1807.' },
      { kind: 'mcq', prompt: 'Which frequencies appear in a Fourier series of period T?', options: ['Any frequency', 'Only multiples of 1/T', 'Only 1/T', 'Only powers of 2'], answer: 1, explanation: 'Only harmonics n/T fit a whole number of cycles in each period.' },
      { kind: 'numeric', prompt: r`For $T = 0.01$ s, what is $\omega_0$? (nearest integer)`, answer: 628, tolerance: 1, unit: 'rad/s', explanation: r`$2\pi/0.01 \approx 628$ rad/s.` },
    ],
    summary: ['A Fourier series writes a periodic function as a0 plus harmonic sines and cosines.', 'Fourier introduced it in 1807 to solve the heat equation.', 'It is the foundation of all later Fourier tools.'],
  },

  'fs-harmonics': {
    what: r`For a periodic function of period $T$:
- The **fundamental frequency** is $f_0 = 1/T$, the lowest frequency that repeats exactly once per period.
- The **harmonics** are its whole-number multiples $f_n = nf_0$. The fundamental is the 1st harmonic; $2f_0$ is the 2nd harmonic, and so on.

In sound, the fundamental decides the **pitch** we hear, and the relative strengths of the harmonics decide the **timbre**: the reason a violin and a flute playing the same note sound different.`,
    why: r`A Fourier series uses only harmonics. Knowing which harmonics are strong, and how fast they fade, tells you a lot about a signal’s shape: sharp corners mean strong high harmonics; symmetry can remove the even ones.`,
    analogy: r`Pluck a **guitar string**: it vibrates as a whole (the fundamental), in halves (2nd harmonic), in thirds (3rd harmonic) and so on, all at once. The mix of those vibration patterns is the guitar’s voice.`,
    visual: { text: r`Each harmonic is shown as its own wave, stacked from the fundamental upwards. Toggle individual harmonics to hear and see what each one contributes.`, widget: { id: 'harmonic-explorer', props: { shape: 'sawtooth' } } },
    derivation: [
      { text: 'A sinusoid repeats every T only if it completes a whole number n of cycles in T.', tex: r`\sin(2\pi f (t + T)) = \sin(2\pi f t) \iff fT = n` },
      { text: 'So the allowed frequencies are:', tex: r`f_n = \frac{n}{T} = n f_0` },
      { text: 'In angular form:', tex: r`\omega_n = n\omega_0 = \frac{2\pi n}{T}` },
    ],
    formulas: [{ label: 'Harmonic frequencies', tex: r`f_n = nf_0,\quad f_0 = \frac1T` }],
    symbols: [
      { symbol: r`f_0`, meaning: 'Fundamental frequency.' },
      { symbol: 'n', meaning: 'Harmonic number (1 = fundamental).' },
      { symbol: r`f_n`, meaning: 'Frequency of the nth harmonic.' },
    ],
    example: {
      problem: 'A clarinet plays 147 Hz (D3). Its tube makes mainly odd harmonics. List the first three that sound strongly.',
      steps: [{ text: 'Odd multiples of 147 Hz.', tex: r`147,\ 441,\ 735\ \text{Hz}` }],
      answer: '147 Hz, 441 Hz and 735 Hz.',
    },
    experiment: { widget: { id: 'harmonic-explorer' }, tasks: ['Mute the fundamental. Does the pitch you hear change? (Often not: your brain fills it in.)', 'Switch to the square wave. Which harmonics are missing?', 'Find the harmonic number at which the sawtooth’s harmonics drop below 10% of the fundamental.'] },
    mistakes: ['Calling 2f₀ the "first harmonic". The fundamental is the first harmonic; 2f₀ is the second (sometimes called the first overtone).', 'Assuming every instrument has all harmonics.', 'Confusing pitch (f₀) with loudness.'],
    applications: ['Musical instrument design and synthesis.', 'Harmonic distortion measurements in amplifiers.', 'Power-grid harmonics from non-linear loads.', 'Vibration diagnostics: harmonics of shaft speed reveal faults.'],
    quiz: [
      { kind: 'numeric', prompt: 'What is the 4th harmonic of a 110 Hz note?', answer: 440, tolerance: 0, unit: 'Hz', explanation: '4 × 110 = 440 Hz.' },
      { kind: 'mcq', prompt: 'What mainly determines the timbre of an instrument?', options: ['The fundamental frequency', 'The relative strengths of its harmonics', 'The period', 'The duration'], answer: 1, explanation: 'Same pitch, different harmonic mix: different timbre.' },
      { kind: 'numeric', prompt: 'A signal has period 5 ms. What is its 3rd harmonic?', answer: 600, tolerance: 0.01, unit: 'Hz', explanation: 'f₀ = 200 Hz, so 3f₀ = 600 Hz.' },
    ],
    summary: ['f₀ = 1/T is the fundamental; harmonics are nf₀.', 'Pitch comes from f₀, timbre from the harmonic mix.', 'Only harmonics appear in a Fourier series.'],
  },

  'fs-equation': {
    what: r`The **trigonometric Fourier series** of a function with period $T$ is

$$f(t) = a_0 + \sum_{n=1}^{\infty}\Big(a_n\cos\frac{2\pi nt}{T} + b_n\sin\frac{2\pi nt}{T}\Big)$$

with coefficients

$$a_0 = \frac1T\int_0^T f(t)\,dt,\qquad a_n = \frac2T\int_0^T f(t)\cos\frac{2\pi nt}{T}dt,\qquad b_n = \frac2T\int_0^T f(t)\sin\frac{2\pi nt}{T}dt$$

- $a_0$ is the **DC component**: the average value.
- $a_n$ are the **cosine coefficients**; $b_n$ are the **sine coefficients**.
- The amplitude of harmonic $n$ is $\sqrt{a_n^2 + b_n^2}$.`,
    why: r`These three formulas are the recipe that turns any periodic signal into numbers. Every Fourier calculation you will do by hand follows them, and the DFT is their discrete version.`,
    analogy: r`Think of the coefficients as **readings on a set of meters**, one for the average level and two for each harmonic (a "cosine meter" and a "sine meter"). Each meter works by multiplying the signal by its own test wave and averaging.`,
    visual: { text: r`Pick a shape and a harmonic number. The product $f(t)\cdot\cos$ or $f(t)\cdot\sin$ is shaded, and its average gives the coefficient.`, widget: { id: 'coefficient-extractor', props: { shape: 'square' } } },
    derivation: [
      { text: 'Average the whole series over one period. Every sine and cosine averages to zero, leaving a₀.', tex: r`\frac1T\int_0^T f\,dt = a_0` },
      { text: 'Multiply the series by cos(2πmt/T) and integrate. By orthogonality only the n = m cosine term survives.', tex: r`\int_0^T f(t)\cos\tfrac{2\pi mt}{T}dt = a_m\cdot\frac T2` },
      { text: 'Solve for aₘ.', tex: r`a_m = \frac2T\int_0^T f(t)\cos\tfrac{2\pi mt}{T}dt` },
      { text: 'The same with sin gives bₘ.', tex: r`b_m = \frac2T\int_0^T f(t)\sin\tfrac{2\pi mt}{T}dt` },
    ],
    formulas: [
      { label: 'Series', tex: r`f(t) = a_0 + \sum_{n\ge1}\big(a_n\cos n\omega_0 t + b_n\sin n\omega_0 t\big)` },
      { label: 'DC component', tex: r`a_0 = \frac1T\int_0^T f(t)\,dt` },
      { label: 'Cosine and sine coefficients', tex: r`a_n = \frac2T\int_0^T f(t)\cos n\omega_0 t\,dt,\quad b_n = \frac2T\int_0^T f(t)\sin n\omega_0 t\,dt` },
      { label: 'Amplitude–phase form', tex: r`f(t) = a_0 + \sum_n A_n\cos(n\omega_0 t - \varphi_n),\ A_n = \sqrt{a_n^2 + b_n^2},\ \varphi_n = \operatorname{atan2}(b_n, a_n)` },
    ],
    symbols: [
      { symbol: r`a_0`, meaning: 'DC component (mean value).' },
      { symbol: r`a_n`, meaning: 'Cosine coefficient of harmonic n.' },
      { symbol: r`b_n`, meaning: 'Sine coefficient of harmonic n.' },
      { symbol: r`A_n, \varphi_n`, meaning: 'Amplitude and phase of harmonic n.' },
      { symbol: r`\omega_0`, meaning: '2π/T.' },
    ],
    example: {
      problem: r`Find $a_0$ for a pulse train that equals 1 for the first quarter of each period and 0 otherwise.`,
      steps: [
        { text: 'a₀ is the average value.', tex: r`a_0 = \frac1T\int_0^{T/4}1\,dt = \frac1T\cdot\frac T4` },
        { text: 'Simplify.', tex: r`a_0 = 0.25` },
      ],
      answer: 'a₀ = 0.25 (the duty cycle).',
    },
    experiment: { widget: { id: 'coefficient-extractor', props: { shape: 'sawtooth' } }, tasks: ['Measure b₁, b₂, b₃ for the sawtooth and compare with 2(−1)ⁿ⁺¹/(πn).', 'Measure a₁ for the sawtooth. Why is it zero?', 'Switch to the half-wave rectified sine. Which coefficient is the DC component?'] },
    mistakes: ['Using 1/T instead of 2/T for aₙ and bₙ (and vice versa for a₀).', 'Forgetting that some books write a₀/2 in the series; then a₀ is defined with 2/T. Check which convention is used.', 'Integrating over a range that is not exactly one period.'],
    applications: ['Computing harmonic content of periodic waveforms.', 'Designing waveform synthesizers.', 'Power quality analysis (THD).', 'Solving differential equations with periodic forcing.'],
    quiz: [
      { kind: 'mcq', prompt: 'What does a₀ represent?', options: ['The amplitude of the fundamental', 'The average (DC) value', 'The phase', 'The highest harmonic'], answer: 1, explanation: 'a₀ = (1/T)∫f dt is the mean.' },
      { kind: 'numeric', prompt: r`For $f(t) = 3 + 4\cos(\omega_0 t) + 3\sin(\omega_0 t)$, what is the amplitude of the fundamental?`, answer: 5, tolerance: 0.001, explanation: r`$\sqrt{4^2 + 3^2} = 5$.` },
      { kind: 'mcq', prompt: 'Why can each coefficient be computed separately?', options: ['Because of orthogonality of the harmonics', 'Because the function is periodic', 'Because the integrals are easy', 'They cannot'], answer: 0, explanation: 'Orthogonality removes all other terms when you multiply and integrate.' },
    ],
    summary: ['f(t) = a₀ + Σ(aₙcos + bₙsin).', 'a₀ = mean; aₙ, bₙ = (2/T)∫f·cos/sin.', 'Amplitude Aₙ = √(aₙ² + bₙ²).'],
  },

  'fs-derivation': {
    what: r`This lesson **derives** the coefficient formulas from scratch, using only one tool: **orthogonality**. The idea is to multiply both sides of the Fourier series by one particular basis wave and integrate over a period. Every term except one vanishes, so that coefficient is isolated.`,
    why: r`Understanding the derivation means you never need to memorise the formulas, and you can adapt them to new situations: complex series, half-range series, the DFT, and other orthogonal bases such as wavelets or the DCT.`,
    analogy: r`It is like finding **how far north** a hiker has gone after a winding walk: you do not need to undo every step; you just measure the final position against the north direction (a dot product). Every east-west step contributes nothing.`,
    visual: { text: r`Choose the harmonic to extract. The product with the matching test wave has a nonzero average; all the others average to zero.`, widget: { id: 'coefficient-extractor', props: { shape: 'triangle' } } },
    derivation: [
      { text: 'Start from the assumed series (period T, ω₀ = 2π/T).', tex: r`f(t) = a_0 + \sum_{n=1}^\infty\big(a_n\cos n\omega_0t + b_n\sin n\omega_0t\big)` },
      { text: 'Multiply both sides by cos(mω₀t) for a fixed m ≥ 1.', tex: r`f(t)\cos m\omega_0t = a_0\cos m\omega_0t + \sum_n\big(a_n\cos n\omega_0t\cos m\omega_0t + b_n\sin n\omega_0t\cos m\omega_0t\big)` },
      { text: 'Integrate over one period, term by term.', tex: r`\int_0^T f\cos m\omega_0t\,dt = a_0\!\int_0^T\!\cos m\omega_0t\,dt + \sum_n a_n\!\int_0^T\!\cos n\omega_0t\cos m\omega_0t\,dt + \sum_n b_n\!\int_0^T\!\sin n\omega_0t\cos m\omega_0t\,dt` },
      { text: 'Orthogonality: the first integral is 0, the sin·cos integrals are all 0, and cos·cos is T/2 only when n = m.', tex: r`= 0 + a_m\frac T2 + 0` },
      { text: 'Solve for aₘ.', tex: r`a_m = \frac2T\int_0^T f(t)\cos m\omega_0t\,dt` },
      { text: 'Repeating with sin(mω₀t) gives bₘ; integrating f directly (multiplying by 1) gives a₀.', tex: r`b_m = \frac2T\int_0^T f\sin m\omega_0t\,dt,\qquad a_0 = \frac1T\int_0^T f\,dt` },
    ],
    formulas: [{ label: 'The key orthogonality relations', tex: r`\int_0^T\cos n\omega_0t\cos m\omega_0t\,dt = \tfrac T2\delta_{nm},\quad \int_0^T\sin n\omega_0t\cos m\omega_0t\,dt = 0` }, { label: 'Result', tex: r`a_m = \frac2T\int_0^T f\cos m\omega_0t\,dt,\quad b_m = \frac2T\int_0^T f\sin m\omega_0t\,dt` }],
    symbols: [
      { symbol: 'm', meaning: 'The harmonic we are extracting.' },
      { symbol: 'n', meaning: 'Summation index over all harmonics in the series.' },
      { symbol: r`\delta_{nm}`, meaning: '1 if n = m, else 0.' },
    ],
    example: {
      problem: r`Derive $b_n$ for the square wave $f = +1$ on $(0, \tfrac T2)$, $-1$ on $(\tfrac T2, T)$.`,
      steps: [
        { text: 'Split the integral at T/2.', tex: r`b_n = \frac2T\Big[\int_0^{T/2}\sin n\omega_0t\,dt - \int_{T/2}^T\sin n\omega_0t\,dt\Big]` },
        { text: 'Integrate sin: −cos/(nω₀). With ω₀T = 2π, cos(nω₀T/2) = cos(nπ) = (−1)ⁿ.', tex: r`\int_0^{T/2}\sin n\omega_0t\,dt = \frac{1 - (-1)^n}{n\omega_0}` },
        { text: 'The second integral is the negative of the first, so they add.', tex: r`b_n = \frac2T\cdot\frac{2(1 - (-1)^n)}{n\omega_0} = \frac{2(1 - (-1)^n)}{\pi n}` },
        { text: 'For odd n, 1 − (−1)ⁿ = 2; for even n it is 0.', tex: r`b_n = \begin{cases}\dfrac{4}{\pi n} & n \text{ odd}\\ 0 & n \text{ even}\end{cases}` },
      ],
      answer: r`$b_n = 4/(\pi n)$ for odd $n$, 0 for even $n$.`,
    },
    experiment: { widget: { id: 'coefficient-extractor', props: { shape: 'triangle' } }, tasks: ['Measure b₁ and b₃ for the triangle and compare with 8/π² and −8/(9π²).', 'Why are all the aₙ of the triangle zero?', 'Pick an even n. Why is the coefficient zero?'] },
    mistakes: ['Swapping the sum and integral without thinking. It is fine here because the series converges well enough, but not always.', 'Forgetting the sin·cos cross terms vanish for all n, m.', 'Losing the (−1)ⁿ when evaluating cos(nπ).'],
    applications: ['Any orthogonal basis expansion uses the same derivation (Legendre, Bessel, wavelets, DCT).', 'Quantum mechanics: projecting onto energy states.', 'Image compression: projecting onto DCT basis images.', 'The DFT formula follows the same pattern.'],
    quiz: [
      { kind: 'mcq', prompt: 'Which step isolates a single coefficient?', options: ['Differentiating', 'Multiplying by a basis wave and integrating over a period', 'Squaring the series', 'Taking a logarithm'], answer: 1, explanation: 'Orthogonality makes all other terms integrate to zero.' },
      { kind: 'numeric', prompt: r`For the ±1 square wave, what is $b_3$? (three decimals)`, answer: 0.424, tolerance: 0.002, explanation: r`$4/(3\pi) \approx 0.424$.` },
      { kind: 'numeric', prompt: r`$\cos(n\pi)$ for $n = 5$ equals?`, answer: -1, tolerance: 0, explanation: r`$(-1)^5 = -1$.` },
    ],
    summary: ['Multiply by a basis wave and integrate: orthogonality isolates one coefficient.', 'This gives aₙ and bₙ with the 2/T factor.', 'The square wave has bₙ = 4/(πn) for odd n.'],
  },

  'fs-square': {
    what: r`A square wave (±1, period $T$) has the Fourier series

$$\text{sq}(t) = \frac{4}{\pi}\left(\sin\omega_0t + \frac13\sin3\omega_0t + \frac15\sin5\omega_0t + \cdots\right) = \frac4\pi\sum_{k=0}^{\infty}\frac{\sin\big((2k+1)\omega_0t\big)}{2k+1}$$

Only **odd** harmonics appear, and their amplitudes fall as $1/n$.`,
    why: r`The square wave is the most famous Fourier series. It shows that **smooth waves can add up to sharp jumps**, it is the basic signal of all digital electronics, and it reveals the Gibbs phenomenon at the jumps.`,
    analogy: r`Building a square wave from sines is like **building a sharp cliff out of smooth sand dunes**. Each new, smaller dune (higher harmonic) sharpens the edge a little more, but you need infinitely many to make it vertical.`,
    visual: { text: r`Add odd harmonics one at a time. The arrows on the left (epicycles) are the harmonics turning; their combined tip draws the wave. Watch the overshoot at each jump.`, widget: { id: 'fourier-series', props: { shape: 'square', N: 1, shapes: ['square'] } } },
    derivation: [
      { text: 'Start with the fundamental.', tex: r`S_1 = \frac4\pi\sin\omega_0t` },
      { text: 'Add the 3rd harmonic at one third of the amplitude: the top flattens.', tex: r`S_3 = \frac4\pi\left(\sin\omega_0t + \tfrac13\sin3\omega_0t\right)` },
      { text: 'Add the 5th harmonic at one fifth.', tex: r`S_5 = \frac4\pi\left(\sin\omega_0t + \tfrac13\sin3\omega_0t + \tfrac15\sin5\omega_0t\right)` },
      { text: 'At t = T/4 the series gives a famous sum (Leibniz).', tex: r`1 = \frac4\pi\left(1 - \tfrac13 + \tfrac15 - \tfrac17 + \cdots\right) \Rightarrow \frac\pi4 = 1 - \tfrac13 + \tfrac15 - \cdots` },
    ],
    formulas: [{ label: 'Square wave series', tex: r`\text{sq}(t) = \frac4\pi\sum_{n\ \text{odd}}\frac{\sin n\omega_0t}{n}` }],
    symbols: [
      { symbol: 'n odd', meaning: 'n = 1, 3, 5, 7, …' },
      { symbol: r`4/\pi`, meaning: 'Amplitude of the fundamental ≈ 1.273: larger than the square’s height of 1.' },
    ],
    example: {
      problem: r`What fraction of the square wave’s power is in the fundamental?`,
      steps: [
        { text: 'The square wave’s mean square is 1 (it is always ±1).' },
        { text: 'A sinusoid of amplitude A has mean square A²/2.', tex: r`\frac{(4/\pi)^2}{2} = \frac{8}{\pi^2} \approx 0.811` },
      ],
      answer: 'About 81% of the power is in the fundamental.',
    },
    experiment: { widget: { id: 'fourier-series', props: { shape: 'square', shapes: ['square'], showGibbs: true } }, tasks: ['How many harmonics until the error is below 5% almost everywhere?', 'Measure the overshoot near the jump with N = 5, 25 and 60. Does it shrink?', 'Watch the epicycles: why do the circles get smaller?'] },
    mistakes: ['Including even harmonics (they are exactly zero for a symmetric square wave).', 'Expecting the overshoot to disappear with more terms. It narrows but stays about 9% of the jump.', 'Forgetting the 4/π factor.'],
    applications: ['Digital clocks and data signals.', 'Switching power converters (PWM).', 'Synthesizer "hollow" tones (odd harmonics only).', 'Understanding bandwidth limits of digital links.'],
    quiz: [
      { kind: 'numeric', prompt: 'Amplitude of the 7th harmonic of a ±1 square wave? (three decimals)', answer: 0.182, tolerance: 0.002, explanation: r`$4/(7\pi) \approx 0.182$.` },
      { kind: 'mcq', prompt: 'Which harmonics are in a symmetric square wave?', options: ['All', 'Odd only', 'Even only', 'Multiples of 4'], answer: 1, explanation: 'Half-wave symmetry kills all even harmonics.' },
      { kind: 'mcq', prompt: 'As more harmonics are added, the overshoot at the jump…', options: ['vanishes', 'stays about 9% but becomes narrower', 'grows without limit', 'moves away from the jump'], answer: 1, explanation: 'This is the Gibbs phenomenon.' },
    ],
    summary: ['sq(t) = (4/π) Σ sin(nω₀t)/n over odd n.', 'Amplitudes fall as 1/n.', 'The partial sums overshoot near jumps (Gibbs).'],
  },

  'fs-triangle-saw': {
    what: r`**Triangle wave** (peak ±1): only odd harmonics, falling as $1/n^2$, with alternating signs:

$$\text{tri}(t) = \frac{8}{\pi^2}\left(\sin\omega_0t - \frac19\sin3\omega_0t + \frac1{25}\sin5\omega_0t - \cdots\right)$$

**Sawtooth wave** (rising from −1 to 1): **all** harmonics, falling as $1/n$, with alternating signs:

$$\text{saw}(t) = \frac{2}{\pi}\left(\sin\omega_0t - \frac12\sin2\omega_0t + \frac13\sin3\omega_0t - \cdots\right)$$`,
    why: r`Comparing these with the square wave teaches the most useful rule of thumb in Fourier analysis: **the smoother the signal, the faster its coefficients decay**. A jump gives $1/n$ decay; a corner gives $1/n^2$; a smooth curve decays faster still.`,
    analogy: r`Sharp features are **expensive** in harmonics. A triangle has only corners, so it is "cheap" and converges quickly. A sawtooth has a cliff every period, so, like the square wave, it needs many harmonics.`,
    visual: { text: r`Switch between triangle and sawtooth and add harmonics. Compare how many terms each needs to look right.`, widget: { id: 'fourier-series', props: { shape: 'triangle', N: 1, shapes: ['triangle', 'sawtooth', 'square'] } } },
    derivation: [
      { text: 'The derivative of a triangle wave is a square wave (slope ±4/T).', tex: r`\frac{d}{dt}\text{tri}(t) = \frac{4}{T}\,\text{sq}(t)` },
      { text: 'Differentiating a harmonic multiplies its amplitude by nω₀, so integrating divides by nω₀.', tex: r`\int\sin n\omega_0t\,dt = -\frac{\cos n\omega_0t}{n\omega_0}` },
      { text: 'So integrating the square-wave series gives triangle coefficients that fall as 1/n².', tex: r`b_n^{\text{tri}} \propto \frac{1}{n}\cdot\frac{1}{n} = \frac{1}{n^2}` },
      { text: 'For the sawtooth f(t) = 2t/T − 1 on (0, T), integration by parts gives:', tex: r`b_n = \frac2T\int_0^T\Big(\frac{2t}{T} - 1\Big)\sin n\omega_0t\,dt = -\frac{2}{\pi n}` },
      { text: 'Shifting the sawtooth by half a period (so it crosses zero at t = 0) turns this into the alternating form shown above.' },
    ],
    formulas: [{ label: 'Triangle', tex: r`\text{tri}(t) = \frac{8}{\pi^2}\sum_{n\ \text{odd}}\frac{(-1)^{(n-1)/2}}{n^2}\sin n\omega_0t` }, { label: 'Sawtooth', tex: r`\text{saw}(t) = \frac{2}{\pi}\sum_{n=1}^\infty\frac{(-1)^{n+1}}{n}\sin n\omega_0t` }, { label: 'Smoothness rule', tex: r`\text{jump} \Rightarrow |c_n| \sim \tfrac1n,\qquad \text{corner} \Rightarrow |c_n| \sim \tfrac1{n^2}` }],
    symbols: [
      { symbol: r`(-1)^{n+1}`, meaning: 'Alternating sign: +, −, +, …' },
      { symbol: r`c_n`, meaning: 'Any Fourier coefficient of harmonic n.' },
      { symbol: r`\sim`, meaning: '"decays like".' },
    ],
    example: {
      problem: 'Compare the 5th-harmonic amplitudes (relative to the fundamental) of the triangle and sawtooth.',
      steps: [
        { text: 'Triangle: 1/n².', tex: r`\frac{1}{25} = 0.04` },
        { text: 'Sawtooth: 1/n.', tex: r`\frac15 = 0.2` },
      ],
      answer: 'Triangle: 4% of the fundamental; sawtooth: 20%.',
    },
    experiment: { widget: { id: 'fourier-series', props: { shape: 'sawtooth', shapes: ['triangle', 'sawtooth'] } }, tasks: ['With only 3 harmonics, which looks closer to its target?', 'Look at the coefficient bars on a log scale (if shown): which falls faster?', 'Listen: why does the sawtooth sound brighter?'] },
    mistakes: ['Thinking the triangle contains even harmonics.', 'Forgetting the alternating signs, which matter for the shape.', 'Confusing the sawtooth with the triangle: the sawtooth has a jump.'],
    applications: ['Analog synthesizers (sawtooth for brass and strings, triangle for flute-like tones).', 'Triangle waves in PWM generators and oscilloscope sweeps.', 'Sawtooth sweeps in old CRT displays and radar.', 'Function generators for testing.'],
    quiz: [
      { kind: 'mcq', prompt: 'How do triangle-wave harmonics decay?', options: ['1/n', '1/n²', 'They do not decay', 'Exponentially'], answer: 1, explanation: 'A triangle has corners but no jumps.' },
      { kind: 'mcq', prompt: 'Which wave has both odd and even harmonics?', options: ['Square', 'Triangle', 'Sawtooth', 'None'], answer: 2, explanation: 'The sawtooth lacks the half-wave symmetry that removes even harmonics.' },
      { kind: 'numeric', prompt: r`Amplitude of the 2nd harmonic of the sawtooth (peak ±1)? (three decimals)`, answer: 0.318, tolerance: 0.002, explanation: r`$2/(2\pi) = 1/\pi \approx 0.318$.` },
    ],
    summary: ['Triangle: odd harmonics, 1/n² decay.', 'Sawtooth: all harmonics, 1/n decay.', 'Smoother signals have faster-decaying coefficients.'],
  },

  'fs-even-odd': {
    what: r`A function is **even** if $f(-t) = f(t)$ (mirror-symmetric about the vertical axis, like $\cos$) and **odd** if $f(-t) = -f(t)$ (point-symmetric about the origin, like $\sin$).

Symmetry simplifies Fourier series:
- **Even** functions have only cosines: all $b_n = 0$.
- **Odd** functions have only sines: $a_0 = 0$ and all $a_n = 0$.

Every function can be split into an even part plus an odd part.

A **half-range series** expands a function given only on $[0, L]$ by choosing to extend it as even (a **cosine series**) or as odd (a **sine series**).`,
    why: r`Spotting symmetry halves your work and catches errors: if you compute a nonzero $b_n$ for an even function, something is wrong. Half-range series are how Fourier solved heat and vibration problems on rods and strings, and the cosine version is the idea behind the DCT used in JPEG.`,
    analogy: r`An even function is like a **butterfly**: the left wing mirrors the right. An odd function is like a **propeller blade pair**: rotate one half by 180° to get the other. Cosines are butterflies, sines are propellers.`,
    visual: { text: r`Split mode shows any function as even part + odd part. Half-range mode shows a function on $[0, L]$ extended both ways, and the resulting cosine or sine series.`, widget: { id: 'even-odd' } },
    derivation: [
      { text: 'Even and odd parts of any f.', tex: r`f_e(t) = \frac{f(t) + f(-t)}2,\qquad f_o(t) = \frac{f(t) - f(-t)}2` },
      { text: 'Integrate over a symmetric period [−T/2, T/2]. Odd integrands vanish.', tex: r`\int_{-T/2}^{T/2} g(t)\,dt = 0\ \text{if } g \text{ odd}` },
      { text: 'For even f, f·sin is odd, so bₙ = 0.', tex: r`b_n = \frac2T\int_{-T/2}^{T/2}\underbrace{f(t)\sin n\omega_0t}_{\text{odd}}dt = 0` },
      { text: 'For even f, f·cos is even, so we may double the half-interval integral.', tex: r`a_n = \frac4T\int_0^{T/2}f(t)\cos n\omega_0t\,dt` },
      { text: 'Half-range cosine series of f on [0, L] (period 2L).', tex: r`f(x) = a_0 + \sum_n a_n\cos\frac{n\pi x}{L},\quad a_n = \frac2L\int_0^L f(x)\cos\frac{n\pi x}{L}dx` },
    ],
    formulas: [{ label: 'Even / odd', tex: r`f(-t) = f(t)\ \text{(even)},\qquad f(-t) = -f(t)\ \text{(odd)}` }, { label: 'Half-range sine series', tex: r`f(x) = \sum_{n\ge1}b_n\sin\frac{n\pi x}{L},\quad b_n = \frac2L\int_0^L f(x)\sin\frac{n\pi x}{L}dx` }],
    symbols: [
      { symbol: r`f_e, f_o`, meaning: 'Even and odd parts.' },
      { symbol: 'L', meaning: 'Length of the half-range interval (period becomes 2L).' },
    ],
    example: {
      problem: r`Is $f(t) = t^3 + t^2$ even, odd, or neither? Split it.`,
      steps: [
        { text: 'f(−t) = −t³ + t², which equals neither f(t) nor −f(t).' },
        { text: 'Even and odd parts.', tex: r`f_e = t^2,\qquad f_o = t^3` },
      ],
      answer: 'Neither; even part t², odd part t³.',
    },
    experiment: { widget: { id: 'even-odd', props: { initialMode: 'half' } }, tasks: ['Extend the same function as even and as odd. Which series converges faster, and why? (The even extension has no jump at 0.)', 'In split mode, check that even + odd = original.', 'Find a function that is both even and odd. (Only f = 0.)'] },
    mistakes: ['Assuming every function is either even or odd. Most are neither.', 'Checking symmetry about the wrong point: shifting a function in time can destroy or create symmetry.', 'Using the half-range formula with period L instead of 2L.'],
    applications: ['The DCT (JPEG, MP3) is a discrete half-range cosine series.', 'Vibrating strings fixed at both ends: sine series.', 'Heat flow in insulated rods: cosine series.', 'Spotting real/imaginary symmetry in spectra.'],
    quiz: [
      { kind: 'mcq', prompt: 'An even periodic function has…', options: ['only sine terms', 'only cosine terms (and a₀)', 'no DC term', 'only odd harmonics'], answer: 1, explanation: 'bₙ = 0 for even functions.' },
      { kind: 'mcq', prompt: r`$f(t) = t\cos t$ is…`, options: ['even', 'odd', 'neither'], answer: 1, explanation: r`$f(-t) = -t\cos t = -f(t)$.` },
      { kind: 'mcq', prompt: 'A half-range sine series extends f on [0, L] as…', options: ['an even function', 'an odd function', 'a periodic function with period L', 'zero'], answer: 1, explanation: 'Odd extension gives sines only.' },
    ],
    summary: ['Even → cosines only; odd → sines only.', 'Every function = even part + odd part.', 'Half-range series pick an even or odd extension of [0, L].'],
  },

  'fs-complex': {
    what: r`Using Euler’s formula, the sine–cosine series can be rewritten with complex exponentials:

$$f(t) = \sum_{n=-\infty}^{\infty} c_n\,e^{i n\omega_0 t},\qquad c_n = \frac1T\int_0^T f(t)\,e^{-in\omega_0t}\,dt$$

There is now **one formula** for every coefficient, and **negative frequencies** appear ($n < 0$). For a real signal, $c_{-n} = \overline{c_n}$, so each pair of opposite arrows combines into one real cosine.

Picture each term as an **arrow spinning** at $n$ turns per period: adding the arrows tip to tail traces out $f(t)$. These are **epicycles**.`,
    why: r`The complex form is shorter, easier to manipulate, and it leads directly to the Fourier transform and the DFT, which are always written with exponentials. It also gives the most beautiful picture of Fourier series: circles on circles drawing any shape.`,
    analogy: r`Imagine a **chain of clock hands**, each attached to the tip of the previous one, each spinning at its own whole-number speed. Set their lengths and starting angles correctly and the last tip will trace any closed drawing, even a portrait.`,
    visual: { text: r`Draw any closed shape. Its complex Fourier coefficients become a chain of spinning arrows that retrace your drawing. Reduce the number of arrows to see a smoother, simpler approximation.`, widget: { id: 'epicycles' } },
    derivation: [
      { text: 'Euler’s formula expresses cos and sin with exponentials.', tex: r`\cos\theta = \frac{e^{i\theta} + e^{-i\theta}}{2},\qquad \sin\theta = \frac{e^{i\theta} - e^{-i\theta}}{2i}` },
      { text: 'Substitute into one harmonic.', tex: r`a_n\cos n\omega_0t + b_n\sin n\omega_0t = \frac{a_n - ib_n}{2}e^{in\omega_0t} + \frac{a_n + ib_n}{2}e^{-in\omega_0t}` },
      { text: 'Name the coefficients.', tex: r`c_n = \frac{a_n - ib_n}{2},\quad c_{-n} = \frac{a_n + ib_n}{2} = \overline{c_n},\quad c_0 = a_0` },
      { text: 'Complex orthogonality gives the single coefficient formula.', tex: r`\frac1T\int_0^T e^{im\omega_0t}e^{-in\omega_0t}dt = \delta_{mn} \;\Rightarrow\; c_n = \frac1T\int_0^T f(t)e^{-in\omega_0t}dt` },
      { text: 'Amplitude of harmonic n is the length of two arrows together.', tex: r`A_n = 2|c_n| = \sqrt{a_n^2 + b_n^2}` },
    ],
    formulas: [{ label: 'Complex Fourier series', tex: r`f(t) = \sum_{n=-\infty}^{\infty}c_ne^{in\omega_0t}` }, { label: 'Coefficients', tex: r`c_n = \frac1T\int_0^T f(t)e^{-in\omega_0t}dt` }, { label: 'Link to real form', tex: r`c_n = \tfrac12(a_n - ib_n),\quad c_{-n} = \overline{c_n}` }],
    symbols: [
      { symbol: r`c_n`, meaning: 'Complex coefficient: |cₙ| is arrow length, arg cₙ is starting angle.' },
      { symbol: 'n < 0', meaning: 'Negative frequency: an arrow spinning clockwise.' },
      { symbol: r`\overline{c_n}`, meaning: 'Complex conjugate.' },
    ],
    example: {
      problem: r`Find the complex coefficients of $f(t) = 3\cos(\omega_0 t)$.`,
      steps: [
        { text: 'Write cos with exponentials.', tex: r`3\cos\omega_0t = \tfrac32e^{i\omega_0t} + \tfrac32e^{-i\omega_0t}` },
        { text: 'Read off the coefficients.', tex: r`c_1 = c_{-1} = 1.5,\quad \text{all others } 0` },
      ],
      answer: 'c₁ = c₋₁ = 1.5: two arrows of length 1.5 spinning in opposite directions; their sum stays on the real axis.',
    },
    experiment: { widget: { id: 'epicycles' }, tasks: ['Draw a star. How many arrows are needed to see all five points?', 'Set the number of arrows to 1. What shape do you get? (A circle.)', 'Which arrows are the largest? Usually the lowest frequencies.'] },
    mistakes: ['Forgetting negative n. A real cosine needs both c₁ and c₋₁.', 'Using 2/T instead of 1/T in the complex formula.', 'Forgetting the minus sign in the exponent of the coefficient integral.'],
    applications: ['The Fourier transform and DFT are written this way.', 'Epicycle drawings and shape descriptors in computer vision.', 'Phasor analysis in electrical engineering.', 'Quantum mechanics and optics.'],
    quiz: [
      { kind: 'mcq', prompt: r`For a real signal, $c_{-n}$ equals…`, options: [r`$c_n$`, r`$-c_n$`, r`$\overline{c_n}$`, '0'], answer: 2, explanation: 'Conjugate symmetry makes the imaginary parts cancel.' },
      { kind: 'numeric', prompt: r`If $a_2 = 4$ and $b_2 = 0$, what is $|c_2|$?`, answer: 2, tolerance: 0.001, explanation: r`$c_2 = (4 - 0i)/2 = 2$.` },
      { kind: 'mcq', prompt: 'In the epicycle picture, each term of the complex series is…', options: ['a square', 'an arrow spinning at a whole-number rate', 'a straight line', 'a random step'], answer: 1, explanation: r`$c_ne^{in\omega_0t}$ is an arrow of length |cₙ| turning n times per period.` },
    ],
    summary: ['f(t) = Σcₙe^{inω₀t} with cₙ = (1/T)∫f e^{−inω₀t}dt.', 'cₙ = (aₙ − ibₙ)/2; c₋ₙ = conj(cₙ) for real signals.', 'Each term is a spinning arrow; together they draw the signal.'],
  },

  'fs-gibbs': {
    what: r`**Convergence**: as more terms are added, does the partial sum $S_N(t)$ approach $f(t)$?

For reasonable functions (piecewise smooth), the answer is yes, with one subtlety at **jumps**: there the series converges to the **midpoint** of the jump, and near the jump the partial sums **overshoot** by about **9% of the jump size**, however many terms are used. This overshoot is the **Gibbs phenomenon**. As $N$ grows the overshoot gets narrower and moves closer to the jump, but its height does not shrink.`,
    why: r`Gibbs ringing appears whenever a signal with sharp edges is band-limited: ripples next to edges in compressed images, "ringing" artefacts in audio filters, and overshoot in digital communications. Knowing it is a fundamental property, not a bug, tells you how to deal with it (by smoothing or windowing the coefficients).`,
    analogy: r`It is like trying to **wrap a cliff edge with a stretchy cloth**: however tight you pull, the cloth always bulges up a little at the top of the cliff before following it down.`,
    visual: { text: r`Increase $N$ and watch the overshoot near the jump. The readout measures the peak: it settles near 1.179, an overshoot of about 9% of the jump of 2.`, widget: { id: 'fourier-series', props: { shape: 'square', N: 9, showGibbs: true, shapes: ['square', 'sawtooth'] } } },
    derivation: [
      { text: 'Dirichlet’s theorem: at each point, the series converges to the average of the left and right limits.', tex: r`S_N(t) \to \frac{f(t^-) + f(t^+)}{2}` },
      { text: 'For the square wave, the partial sum peaks near t = T/(2N).', tex: r`\max S_N \approx \frac2\pi\int_0^\pi\frac{\sin u}{u}du` },
      { text: 'This integral is the Wilbraham–Gibbs constant.', tex: r`\frac{2}{\pi}\operatorname{Si}(\pi) \approx 1.1790` },
      { text: 'The jump is from −1 to +1 (size 2). The overshoot 0.179 is about 8.95% of 2.', tex: r`\frac{0.179}{2} \approx 9\%` },
      { text: 'Mean-square convergence still holds: the average squared error goes to zero, because the overshoot gets narrower.', tex: r`\frac1T\int_0^T|f - S_N|^2dt \to 0` },
    ],
    formulas: [{ label: 'Convergence at a jump', tex: r`S_N(t_0) \to \tfrac12\big(f(t_0^-) + f(t_0^+)\big)` }, { label: 'Gibbs overshoot', tex: r`\approx 0.0895 \times \text{jump size}` }],
    symbols: [
      { symbol: r`S_N`, meaning: 'Partial sum with N harmonics.' },
      { symbol: r`f(t^\pm)`, meaning: 'Limits from the right (+) and left (−).' },
      { symbol: r`\operatorname{Si}`, meaning: 'Sine integral function.' },
    ],
    example: {
      problem: 'A signal jumps from 0 V to 5 V. About how far does a band-limited Fourier reconstruction overshoot?',
      steps: [{ text: 'Overshoot ≈ 9% of the jump.', tex: r`0.09\times5 = 0.45\ \text{V}` }],
      answer: 'It peaks around 5.45 V (and dips near −0.45 V on the other side).',
    },
    experiment: { widget: { id: 'fourier-series', props: { shape: 'square', showGibbs: true } }, tasks: ['Read the peak at N = 5, 21 and 61. Does it approach 1.179?', 'Switch to the triangle (no jumps). Is there any Gibbs overshoot?', 'What value does the series give exactly at the jump?'] },
    mistakes: ['Expecting the overshoot to vanish with enough terms.', 'Thinking the series is wrong at the jump. It converges to the midpoint by design.', 'Confusing pointwise and mean-square convergence.'],
    applications: ['Ringing around edges in JPEG images.', 'Overshoot in sharply band-limited filters.', 'Spectral methods in fluid simulation must suppress Gibbs.', 'Window functions (Module 8) reduce Gibbs ringing.'],
    quiz: [
      { kind: 'numeric', prompt: 'About what percentage of the jump size is the Gibbs overshoot?', answer: 9, tolerance: 0.6, unit: '%', explanation: 'About 8.95%, independent of N.' },
      { kind: 'numeric', prompt: 'A square wave jumps from −1 to 3. What value does its Fourier series take at the jump?', answer: 1, tolerance: 0.001, explanation: 'The midpoint: (−1 + 3)/2 = 1.' },
      { kind: 'mcq', prompt: 'As N increases, the Gibbs overshoot…', options: ['gets smaller in height', 'keeps its height but gets narrower', 'gets wider', 'disappears'], answer: 1, explanation: 'Height stays ~9%; the region shrinks towards the jump.' },
    ],
    summary: ['Fourier series converge for piecewise-smooth functions; at jumps, to the midpoint.', 'Near jumps, partial sums overshoot by ~9% (Gibbs).', 'Mean-square error still goes to zero.'],
  },

  'fs-parseval': {
    what: r`**Parseval’s theorem** says the average power of a periodic signal equals the sum of the powers of its harmonics:

$$\frac1T\int_0^T|f(t)|^2dt = a_0^2 + \frac12\sum_{n=1}^\infty\big(a_n^2 + b_n^2\big) = \sum_{n=-\infty}^{\infty}|c_n|^2$$

Energy is the same whether you measure it in time or in frequency.`,
    why: r`It lets you compute power from the spectrum, tells you what fraction of a signal’s power a filter keeps, and measures how good a truncated series is: the error power is exactly the power in the harmonics you dropped. It also gives surprising sums, like $\sum 1/n^2 = \pi^2/6$.`,
    analogy: r`It is like **counting money in a till**: you get the same total whether you count note by note (time samples) or add up the totals of each denomination (frequencies).`,
    visual: { text: r`Bars show the power in each harmonic. The running total climbs towards the signal’s mean-square value computed in time.`, widget: { id: 'parseval' } },
    derivation: [
      { text: 'Square the complex series and average over a period.', tex: r`\frac1T\int_0^T|f|^2dt = \frac1T\int_0^T\Big(\sum_m c_me^{im\omega_0t}\Big)\overline{\Big(\sum_n c_ne^{in\omega_0t}\Big)}dt` },
      { text: 'Multiply out: a double sum of cross terms.', tex: r`= \sum_m\sum_n c_m\overline{c_n}\cdot\frac1T\int_0^Te^{i(m-n)\omega_0t}dt` },
      { text: 'Orthogonality: the inner average is δₘₙ.', tex: r`= \sum_n|c_n|^2` },
      { text: 'Converting to real coefficients with |cₙ|² + |c₋ₙ|² = (aₙ² + bₙ²)/2.', tex: r`= a_0^2 + \tfrac12\sum_{n\ge1}(a_n^2 + b_n^2)` },
    ],
    formulas: [{ label: 'Parseval (real form)', tex: r`\overline{f^2} = a_0^2 + \frac12\sum_{n\ge1}(a_n^2 + b_n^2)` }, { label: 'Parseval (complex form)', tex: r`\frac1T\int_0^T|f|^2dt = \sum_n|c_n|^2` }],
    symbols: [
      { symbol: r`\overline{f^2}`, meaning: 'Mean-square value (average power).' },
      { symbol: r`|c_n|^2`, meaning: 'Power in the nth complex component.' },
    ],
    example: {
      problem: r`Use Parseval on the ±1 square wave to evaluate $1 + \tfrac19 + \tfrac1{25} + \cdots$.`,
      steps: [
        { text: 'Mean square of the square wave is 1.' },
        { text: 'Coefficients: bₙ = 4/(πn) for odd n.', tex: r`1 = \frac12\sum_{n\ \text{odd}}\frac{16}{\pi^2n^2}` },
        { text: 'Rearrange.', tex: r`\sum_{n\ \text{odd}}\frac1{n^2} = \frac{\pi^2}{8} \approx 1.2337` },
      ],
      answer: 'π²/8 ≈ 1.2337.',
    },
    experiment: { widget: { id: 'parseval' }, tasks: ['How many harmonics hold 95% of the square wave’s power?', 'Compare the triangle: does its power concentrate faster?', 'What fraction of power is lost if you keep only the fundamental?'] },
    mistakes: ['Forgetting the ½ for real coefficients (the mean square of A sin is A²/2).', 'Adding amplitudes instead of squared amplitudes.', 'Leaving out the DC term.'],
    applications: ['Total harmonic distortion (THD) in audio and power systems.', 'Choosing how many coefficients to keep in compression.', 'Noise power estimation from spectra.', 'Proving convergence of Fourier series in mean square.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is the mean-square value of $3\sin(\omega t)$?`, answer: 4.5, tolerance: 0.001, explanation: r`$A^2/2 = 9/2$.` },
      { kind: 'numeric', prompt: r`A signal has $a_0 = 1$, $a_1 = 2$, $b_3 = 2$. What is its mean-square value?`, answer: 5, tolerance: 0.001, explanation: r`$1 + \tfrac12(4 + 4) = 5$.` },
      { kind: 'mcq', prompt: 'Parseval’s theorem says…', options: ['the spectrum is symmetric', 'power in time equals the sum of powers of the harmonics', 'the series converges at jumps', 'phase does not matter for shape'], answer: 1, explanation: 'Energy/power is conserved between domains.' },
    ],
    summary: ['Mean-square value = a₀² + ½Σ(aₙ² + bₙ²) = Σ|cₙ|².', 'Power is the same in time and frequency.', 'Truncation error = power of the dropped harmonics.'],
  },

  'fs-applications': {
    what: r`Fourier series appear wherever something **periodic** happens. This lesson collects the main uses and gives you a free-play **harmonic explorer**: switch individual harmonics on and off, and see and hear how each one shapes the waveform.

- **Music**: notes are periodic; harmonics give timbre.
- **Electrical engineering**: non-sinusoidal voltages and currents are analysed harmonic by harmonic.
- **Mechanics**: rotating machines vibrate at multiples of their rotation speed.
- **Differential equations**: a periodic input to a linear system can be handled one harmonic at a time.`,
    why: r`Seeing a technique in many settings is how it becomes a tool you reach for automatically. Every example here follows the same pattern: decompose, treat each harmonic simply, recombine.`,
    analogy: r`Harmonics are **ingredients**. A chef (engineer) can taste a dish (signal), name its ingredients (coefficients), take out one that does not belong (filtering), or reproduce the dish from the recipe (synthesis).`,
    visual: { text: r`Toggle harmonics individually and listen. Try to make the most "square" sound with the fewest harmonics.`, widget: { id: 'harmonic-explorer', props: { shape: 'square' } } },
    derivation: [
      { text: 'A linear system with frequency response H driven by a periodic input…', tex: r`x(t) = \sum_n c_ne^{in\omega_0t}` },
      { text: '…responds to each harmonic separately.', tex: r`y(t) = \sum_n H(n\omega_0)\,c_n\,e^{in\omega_0t}` },
      { text: 'Example: an RC low-pass filter.', tex: r`H(\omega) = \frac{1}{1 + i\omega RC}` },
      { text: 'High harmonics are reduced by about 1/(nω₀RC), which rounds the corners of a square wave.' },
    ],
    formulas: [{ label: 'Periodic input to an LTI system', tex: r`y(t) = \sum_n H(n\omega_0)c_ne^{in\omega_0t}` }, { label: 'Total harmonic distortion', tex: r`\text{THD} = \frac{\sqrt{\sum_{n\ge2}A_n^2}}{A_1}` }],
    symbols: [
      { symbol: r`H(\omega)`, meaning: 'Frequency response of the system.' },
      { symbol: 'RC', meaning: 'Resistor × capacitor time constant.' },
      { symbol: 'THD', meaning: 'Total harmonic distortion: harmonic content relative to the fundamental.' },
    ],
    example: {
      problem: r`A square wave’s first harmonics have amplitudes $A_1 = 1$, $A_3 = \tfrac13$, $A_5 = \tfrac15$. Estimate the THD using only these.`,
      steps: [
        { text: 'Root-sum-square of the harmonics.', tex: r`\sqrt{(1/3)^2 + (1/5)^2} = \sqrt{0.1111 + 0.04} \approx 0.389` },
        { text: 'Divide by A₁ = 1.', tex: r`\text{THD} \approx 38.9\%` },
      ],
      answer: 'About 39% (the full infinite series gives ≈ 48%).',
    },
    experiment: { widget: { id: 'harmonic-explorer', props: { shape: 'sawtooth' } }, tasks: ['Remove all even harmonics from the sawtooth. What shape appears?', 'Keep only harmonics 1 and 2 and change their phase. Does the sound change? (Hardly: the ear is largely phase-deaf.)', 'Find the minimum set of harmonics that still sounds "like" the sawtooth.'] },
    mistakes: ['Applying a Fourier series to a signal that is not truly periodic.', 'Ignoring phase when the waveform shape matters (e.g. peak voltage).', 'Assuming nonlinear systems treat harmonics independently.'],
    applications: ['Synthesizers and organ stops (additive synthesis).', 'Power-quality monitoring (THD).', 'Rotating machinery diagnostics.', 'Steady-state circuit analysis with periodic inputs.', 'Tidal prediction (sums of astronomical harmonics).'],
    quiz: [
      { kind: 'mcq', prompt: 'A periodic signal passes through an LTI system. The output contains…', options: ['only harmonics of the same fundamental, each scaled by H(nω₀)', 'new non-harmonic frequencies', 'only the fundamental', 'random frequencies'], answer: 0, explanation: 'Each harmonic is scaled and shifted independently.' },
      { kind: 'mcq', prompt: 'Removing the even harmonics from a sawtooth gives a waveform resembling a…', options: ['sine', 'square wave', 'triangle', 'pulse'], answer: 1, explanation: 'Odd harmonics with 1/n amplitudes are the square-wave recipe.' },
      { kind: 'numeric', prompt: 'A signal has A₁ = 10 and A₂ = 1 (no other harmonics). THD in percent?', answer: 10, tolerance: 0.01, unit: '%', explanation: '1/10 = 10%.' },
    ],
    summary: ['Fourier series apply wherever signals are periodic.', 'LTI systems act on each harmonic separately.', 'THD measures harmonic content relative to the fundamental.'],
  },
}

export default lessons
