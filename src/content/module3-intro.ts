import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'what-is-fourier': {
    what: r`**Fourier analysis** is the mathematics of splitting a signal into **pure sine waves** of different frequencies, and of building signals back up from them.

Its central claim, made by Joseph Fourier around 1807, is surprising: practically **any** signal, whether a voice, a photograph or a heartbeat, can be written as a sum of sines and cosines. The list of "how much of each frequency" is called the signal’s **spectrum**.`,
    why: r`Many problems are hard when you look at a signal over time but easy when you look at its frequencies:
- **Hidden structure**: a noisy recording may hide a steady 50 Hz hum that is obvious in the spectrum.
- **Simple processing**: removing a frequency band (filtering) becomes "set those numbers to zero".
- **Efficient storage**: MP3 and JPEG keep the important frequencies and discard the rest.
- **Physics**: waves, vibrations, heat and quantum systems behave simply one frequency at a time.`,
    analogy: r`A **glass prism** splits white light into a rainbow, showing which colours (frequencies of light) it contains. Fourier analysis is a mathematical prism for any signal. A **recipe** is another view: the dish is the signal, and the spectrum is the list of ingredients with their amounts.`,
    visual: { text: r`Three waves are mixed together into one complicated-looking signal (top). The spectrum (bottom) reveals the three ingredients instantly. Add, remove and change the components.`, widget: { id: 'wave-mixer' } },
    derivation: [
      { text: 'Start with a few pure tones.', tex: r`s_1 = \sin(2\pi\,1t),\quad s_2 = 0.5\sin(2\pi\,3t),\quad s_3 = 0.3\sin(2\pi\,5t)` },
      { text: 'Their sum looks complicated in time.', tex: r`x(t) = s_1 + s_2 + s_3` },
      { text: 'Fourier analysis asks the reverse question: given x(t), find each amplitude Aₖ and frequency fₖ.', tex: r`x(t) = \sum_k A_k\sin(2\pi f_k t + \varphi_k)` },
      { text: 'The answer, plotted as amplitude against frequency, is the spectrum: here three spikes at 1, 3 and 5 Hz with heights 1, 0.5 and 0.3.' },
    ],
    formulas: [{ label: 'The Fourier idea', tex: r`\text{signal} = \sum \text{amplitude}\times\text{sinusoid at a frequency}` }, { label: 'Preview: the Fourier transform', tex: r`X(f) = \int_{-\infty}^{\infty} x(t)\,e^{-i2\pi f t}\,dt` }],
    symbols: [
      { symbol: 'x(t)', meaning: 'The signal in the time domain.' },
      { symbol: r`A_k, f_k, \varphi_k`, meaning: 'Amplitude, frequency and phase of the kth component.' },
      { symbol: 'X(f)', meaning: 'The spectrum: how much of frequency f is present.' },
    ],
    example: {
      problem: r`What is the spectrum of $x(t) = 2\sin(2\pi\cdot 50t) + 0.5\sin(2\pi\cdot 120t)$?`,
      steps: [
        { text: 'Read the components directly: a 50 Hz term with amplitude 2 and a 120 Hz term with amplitude 0.5.' },
        { text: 'The spectrum has two spikes.', tex: r`|X| = 2 \text{ at } 50\ \text{Hz},\quad 0.5 \text{ at } 120\ \text{Hz}` },
      ],
      answer: 'Two lines: height 2 at 50 Hz and height 0.5 at 120 Hz. Everything else is zero.',
    },
    experiment: { widget: { id: 'wave-mixer' }, tasks: ['Add a fourth component at 7 Hz. Where does it appear in the spectrum?', 'Set two components to the same frequency. How many spikes remain?', 'Play the sound and listen as you change the components.'] },
    mistakes: ['Thinking Fourier analysis changes the signal. It only re-describes it; nothing is lost.', 'Expecting only "musical" signals to have spectra. Any signal does.', 'Believing the spectrum tells you when something happened. A plain spectrum does not (that needs the STFT, Module 8).'],
    applications: ['Audio equalizers and MP3 compression.', 'JPEG image compression.', 'MRI scanners measure the Fourier transform of the body directly.', 'Wi-Fi, 4G and 5G send data on many frequencies at once.', 'Vibration analysis predicts machine failures.'],
    quiz: [
      { kind: 'mcq', prompt: 'What does a spectrum show?', options: ['Signal value over time', 'How much of each frequency the signal contains', 'The signal’s average value only', 'The file size'], answer: 1, explanation: 'A spectrum plots amplitude (and phase) against frequency.' },
      { kind: 'mcq', prompt: 'Which is the best analogy for Fourier analysis?', options: ['A thermometer', 'A prism splitting light into colours', 'A ruler', 'A clock'], answer: 1, explanation: 'Like a prism, it separates a mixture into its pure frequency components.' },
      { kind: 'numeric', prompt: r`How many spikes does the spectrum of $\sin(2\pi 3t) + \sin(2\pi 3t) + \sin(2\pi 8t)$ have (positive frequencies)?`, answer: 2, tolerance: 0, explanation: 'Two terms share 3 Hz and merge into one spike of height 2; the third is at 8 Hz.' },
    ],
    summary: ['Fourier analysis splits signals into sine waves and rebuilds them.', 'The spectrum lists amplitude (and phase) per frequency.', 'Many problems become simple in the frequency domain.'],
  },

  decomposition: {
    what: r`**Decomposing** a signal means writing it as a sum of simpler pieces. In Fourier analysis the pieces are **frequency components**: sinusoids, each with its own frequency, amplitude and phase.

To find how much of frequency $f$ is in a signal, we **multiply the signal by a test wave of that frequency and average the result**. If the frequency is present, the product is mostly positive and the average is large. If it is absent, positive and negative parts cancel to zero.`,
    why: r`This "multiply and average" trick is the single most important operation in Fourier analysis. Every formula you will meet (Fourier series coefficients, the Fourier transform, the DFT) is a version of it.`,
    analogy: r`Imagine finding out whether a **choir** contains a singer on a particular note. You hum that note quietly along with the recording: if someone sings it, you feel a strong **resonance** that builds up; if not, the beats come and go and average out to nothing.`,
    visual: { text: r`Pick a test frequency. The product of signal and test wave is shown with its average. Sweep the test frequency and watch the average jump exactly at the frequencies inside the signal.`, widget: { id: 'coefficient-extractor', props: { shape: 'square' } } },
    derivation: [
      { text: 'Suppose the signal contains a sine at frequency f₁ with amplitude A.', tex: r`x(t) = A\sin(2\pi f_1 t) + \text{(other frequencies)}` },
      { text: 'Multiply by a test sine at the same frequency.', tex: r`A\sin^2(2\pi f_1 t) = \frac{A}{2}\big(1 - \cos(4\pi f_1 t)\big)` },
      { text: 'Averaging over a long time, the cosine averages to zero, leaving A/2.', tex: r`\overline{x(t)\sin(2\pi f_1 t)} = \frac{A}{2}` },
      { text: 'Components at other frequencies give products whose average is zero (orthogonality).', tex: r`\overline{\sin(2\pi f_2 t)\sin(2\pi f_1 t)} = 0\quad (f_2 \ne f_1)` },
      { text: 'So the amplitude is recovered as twice the average.', tex: r`A = 2\,\overline{x(t)\sin(2\pi f_1 t)}` },
    ],
    formulas: [{ label: 'Measuring a component', tex: r`A = \frac{2}{T}\int_0^T x(t)\sin(2\pi f t)\,dt` }],
    symbols: [
      { symbol: r`\overline{\ \cdot\ }`, meaning: 'Average over time.' },
      { symbol: r`f_1`, meaning: 'The test frequency.' },
      { symbol: 'T', meaning: 'Averaging duration (a whole number of periods).' },
    ],
    example: {
      problem: r`$x(t) = 3\sin(2\pi t) + \sin(2\pi\cdot 2t)$. Measure the 1 Hz component over $T = 1$ s.`,
      steps: [
        { text: 'Multiply by sin(2πt) and integrate over one second.', tex: r`\int_0^1 3\sin^2(2\pi t)\,dt + \int_0^1 \sin(4\pi t)\sin(2\pi t)\,dt` },
        { text: 'The first integral is 3 × ½ = 1.5; the second is 0 by orthogonality.', tex: r`= 1.5 + 0` },
        { text: 'Multiply by 2/T = 2.', tex: r`A = 2\times1.5 = 3\ \checkmark` },
      ],
      answer: 'The 1 Hz amplitude is 3.',
    },
    experiment: { widget: { id: 'coefficient-extractor', props: { shape: 'sawtooth' } }, tasks: ['For the sawtooth, measure harmonics 1 to 4. Do they follow 2/(πn)?', 'Switch to the square wave. Why do even harmonics give zero?', 'Look at the product curve when the harmonic is absent: how do the positive and negative areas compare?'] },
    mistakes: ['Averaging over a non-whole number of periods, which leaves leftover error.', 'Forgetting the factor 2: the average of sin² is ½, not 1.', 'Testing only with sine. A component may be a cosine, so both must be tested.'],
    applications: ['Lock-in amplifiers measure tiny signals at a known frequency this way.', 'Radio receivers mix with a local oscillator.', 'Each DFT bin is exactly this multiply-and-sum.', 'Power meters measure harmonic content.'],
    quiz: [
      { kind: 'mcq', prompt: 'How do we measure how much of frequency f is in a signal?', options: ['Take the maximum value', 'Multiply by a test wave at f and average', 'Differentiate', 'Count zero crossings'], answer: 1, explanation: 'The product averages to a nonzero value only if f is present.' },
      { kind: 'numeric', prompt: r`What is the average of $\sin^2(\theta)$ over a full cycle?`, answer: 0.5, tolerance: 0.001, explanation: r`$\sin^2\theta = (1 - \cos2\theta)/2$, whose average is ½.` },
      { kind: 'mcq', prompt: 'Why do other frequencies not disturb the measurement?', options: ['They are filtered out first', 'Products of sinusoids at different frequencies average to zero (orthogonality)', 'They are smaller', 'They do disturb it'], answer: 1, explanation: 'Orthogonality makes each measurement independent.' },
    ],
    summary: ['Decomposition writes a signal as a sum of frequency components.', 'Multiply by a test wave and average to measure each component.', 'Orthogonality makes other frequencies average out.'],
  },

  'time-vs-frequency': {
    what: r`The **time domain** shows a signal as value versus time: **when** things happen. The **frequency domain** shows it as amplitude versus frequency: **which** frequencies are present and how strongly.

They are two complete descriptions of the **same** signal, and Fourier analysis converts between them without losing information (if phase is kept).`,
    why: r`Some features are obvious in one domain and invisible in the other. A click is a spike in time but spreads over all frequencies. A pure tone is a long wave in time but a single spike in frequency. Engineers constantly switch views to pick the easier one.`,
    analogy: r`A **piano roll** (or sheet music) is a frequency-domain description: it lists which notes to play. A **recording** is the time-domain description: the air pressure at each instant. Both describe the same performance.`,
    visual: { text: r`Pick a signal: notice how a short event in time is wide in frequency, and a long steady tone is narrow.`, widget: { id: 'time-freq-view' } },
    derivation: [
      { text: 'A pure tone lasting forever is one spike in frequency.', tex: r`\cos(2\pi f_0 t) \;\longleftrightarrow\; \tfrac12\delta(f - f_0) + \tfrac12\delta(f + f_0)` },
      { text: 'An instantaneous click is flat across all frequencies.', tex: r`\delta(t) \;\longleftrightarrow\; 1` },
      { text: 'In between, a short burst of duration Δt has a spectrum of width about 1/Δt.', tex: r`\Delta t\cdot\Delta f \gtrsim 1` },
      { text: 'This trade-off, the uncertainty principle of signals, recurs throughout Fourier analysis.' },
    ],
    formulas: [{ label: 'Duality of views', tex: r`x(t) \;\overset{\mathcal F}{\longleftrightarrow}\; X(f)` }, { label: 'Time–frequency trade-off', tex: r`\Delta t\,\Delta f \gtrsim 1` }],
    symbols: [
      { symbol: r`\longleftrightarrow`, meaning: '"is the Fourier pair of".' },
      { symbol: r`\delta`, meaning: 'Dirac delta: an infinitely narrow spike.' },
      { symbol: r`\Delta t, \Delta f`, meaning: 'Duration in time and width in frequency.' },
    ],
    example: {
      problem: r`A radar pulse lasts $1\ \mu\text{s}$. Roughly how wide is its spectrum?`,
      steps: [{ text: 'Use Δf ≈ 1/Δt.', tex: r`\Delta f \approx \frac{1}{10^{-6}\ \text{s}} = 1\ \text{MHz}` }],
      answer: 'About 1 MHz of bandwidth.',
    },
    experiment: { widget: { id: 'time-freq-view' }, tasks: ['Compare the pure tone and the short click.', 'Make the pulse shorter: does its spectrum get wider or narrower?', 'Find a signal where both views look "busy".'] },
    mistakes: ['Thinking the frequency domain loses timing information. Phase holds it.', 'Expecting short events to have narrow spectra.', 'Reading a spectrum as if it were a time plot.'],
    applications: ['Audio engineers use both waveform and spectrum views.', 'Oscilloscopes (time) and spectrum analysers (frequency).', 'Radar pulse design balances duration and bandwidth.', 'Medical: ECG in time, EEG rhythms in frequency.'],
    quiz: [
      { kind: 'mcq', prompt: 'A pure, endless sine tone appears in the frequency domain as…', options: ['a flat line', 'a single spike', 'a ramp', 'noise'], answer: 1, explanation: 'One frequency gives one spike.' },
      { kind: 'mcq', prompt: 'A very short click appears in the frequency domain as…', options: ['a single spike', 'a broad, flat spread over many frequencies', 'nothing', 'a sine wave'], answer: 1, explanation: 'Short in time ⇔ wide in frequency.' },
      { kind: 'numeric', prompt: 'A burst lasts 10 ms. About how wide (in Hz) is its spectrum?', answer: 100, tolerance: 1, unit: 'Hz', explanation: '1 / 0.01 s = 100 Hz.' },
    ],
    summary: ['Time domain: when. Frequency domain: which frequencies.', 'Both describe the same signal completely (with phase).', 'Short in time means wide in frequency: Δt·Δf ≳ 1.'],
  },

  superposition: {
    what: r`**Superposition** means adding signals together point by point: at each instant, the combined value is the sum of the individual values.

$$x(t) = x_1(t) + x_2(t) + \cdots$$

For a **linear system**, superposition also applies to outputs: the response to a sum of inputs is the sum of the individual responses. Sine and cosine waves are the ideal building blocks because a linear, time-invariant system can only **scale and shift** a sinusoid. It never changes its frequency.`,
    why: r`This is the whole strategy of Fourier analysis: (1) split the input into sinusoids, (2) work out what the system does to each one (just a gain and a phase shift), (3) add the results. A hard problem becomes many easy ones.`,
    analogy: r`Ripples from **two stones dropped in a pond** pass through each other. Where they overlap, the water height is simply the sum of both ripples; afterwards each continues as if the other had never been there.`,
    visual: { text: r`Choose wave types, amplitudes and frequencies. The sum (bright line) is built point by point from the components. Try making a square-ish wave from odd sines.`, widget: { id: 'wave-mixer', props: { allowTypes: true, initial: [{ type: 'sine', amplitude: 1, frequency: 1, phase: 0 }, { type: 'sine', amplitude: 0.333, frequency: 3, phase: 0 }, { type: 'sine', amplitude: 0.2, frequency: 5, phase: 0 }] } } },
    derivation: [
      { text: 'A linear, time-invariant (LTI) system L has a response to the complex exponential e^{i2πft}.', tex: r`L\{e^{i2\pi f t}\} = H(f)\,e^{i2\pi f t}` },
      { text: 'The output is the same exponential, multiplied by a complex number H(f): a gain |H| and a phase shift arg H.' },
      { text: 'Write the input as a sum of exponentials.', tex: r`x(t) = \sum_k c_k e^{i2\pi f_k t}` },
      { text: 'By linearity, each term is processed separately.', tex: r`L\{x\}(t) = \sum_k c_k H(f_k)\,e^{i2\pi f_k t}` },
      { text: 'So the system is fully described by H(f), its frequency response.' },
    ],
    formulas: [{ label: 'Superposition', tex: r`L\{a x_1 + b x_2\} = a L\{x_1\} + b L\{x_2\}` }, { label: 'Sinusoids are eigenfunctions of LTI systems', tex: r`L\{e^{i2\pi ft}\} = H(f)e^{i2\pi ft}` }],
    symbols: [
      { symbol: 'L', meaning: 'A linear, time-invariant system.' },
      { symbol: 'H(f)', meaning: 'Frequency response: gain and phase at frequency f.' },
      { symbol: r`c_k`, meaning: 'Complex amplitude of the kth component.' },
    ],
    example: {
      problem: r`A filter halves the amplitude of 100 Hz and leaves 1 kHz unchanged. Input: $\sin(2\pi\,100t) + \sin(2\pi\,1000t)$. Output?`,
      steps: [
        { text: 'Treat each component separately.', tex: r`\sin(2\pi\,100t) \to 0.5\sin(2\pi\,100t),\quad \sin(2\pi\,1000t) \to \sin(2\pi\,1000t)` },
        { text: 'Add.', tex: r`y(t) = 0.5\sin(2\pi\,100t) + \sin(2\pi\,1000t)` },
      ],
      answer: r`$0.5\sin(2\pi\,100t) + \sin(2\pi\,1000t)$.`,
    },
    experiment: { widget: { id: 'wave-mixer', props: { allowTypes: true } }, tasks: ['Build an approximate square wave from 1, 3, 5 and 7 Hz sines with amplitudes 1/n.', 'Add two sines with nearly equal frequencies (e.g. 5 and 5.5 Hz). What do you see? (Beats.)', 'Add a sine and the same sine shifted by π. What is the result?'] },
    mistakes: ['Assuming superposition holds for nonlinear systems (distortion, clipping).', 'Adding amplitudes of different frequencies as if they were the same wave.', 'Forgetting phase: two equal sines can add to double or cancel to zero.'],
    applications: ['Filters and equalizers.', 'Noise-cancelling headphones.', 'Structural engineering: loads at different frequencies analysed separately.', 'Circuit analysis with phasors.'],
    quiz: [
      { kind: 'mcq', prompt: 'A linear time-invariant system receives a 200 Hz sine. The output contains…', options: ['200 Hz only (scaled and shifted)', '200 Hz and 400 Hz', 'any frequency', 'nothing'], answer: 0, explanation: 'LTI systems never create new frequencies.' },
      { kind: 'numeric', prompt: r`Two waves $\sin\theta$ and $\sin(\theta + \pi)$ are added. What is the peak amplitude of the sum?`, answer: 0, tolerance: 0.001, explanation: 'They are exact opposites and cancel completely (destructive interference).' },
      { kind: 'mcq', prompt: 'Why are sinusoids such good building blocks?', options: ['They are easy to draw', 'An LTI system only scales and shifts them, keeping their frequency', 'They have no phase', 'They are always positive'], answer: 1, explanation: 'Sinusoids (complex exponentials) are eigenfunctions of LTI systems.' },
    ],
    summary: ['Superposition adds signals point by point.', 'Linear systems treat each component separately.', 'Sinusoids keep their frequency through LTI systems, so H(f) describes the system.'],
  },

  'sine-orthogonality': {
    what: r`Sines and cosines at **different whole-number multiples** of a base frequency are **orthogonal** over a full period: the average of their product is zero.

$$\frac{1}{T}\int_0^T \sin\!\left(\tfrac{2\pi mt}{T}\right)\sin\!\left(\tfrac{2\pi nt}{T}\right)dt = \begin{cases}\tfrac12 & m = n \ne 0\\ 0 & m \ne n\end{cases}$$

The same holds for cosine with cosine, while **sine with cosine** is always orthogonal.`,
    why: r`Orthogonality is what lets Fourier analysis measure each frequency **independently**, with no interference between them. Without it, the amount of 3 Hz you measured would depend on how much 5 Hz was there, and the coefficients could not be computed one at a time.`,
    analogy: r`It is like the **directions north, east and up**. Walking east tells you nothing about how far north you went. Each harmonic is a separate direction in "signal space", and measuring one never changes another.`,
    visual: { text: r`Pick two waves and frequencies. The product’s positive (green) and negative (pink) areas cancel unless the frequencies and types match.`, widget: { id: 'orthogonality', props: { initial: { k1: 'sin', m: 2, k2: 'sin', n: 3 } } } },
    derivation: [
      { text: 'Use the product-to-sum identity.', tex: r`\cos A\cos B = \tfrac12[\cos(A - B) + \cos(A + B)]` },
      { text: 'With A = 2πmt/T and B = 2πnt/T, both terms are cosines at whole-number frequencies |m − n| and m + n.' },
      { text: 'A cosine with a nonzero whole number of cycles integrates to zero over T.', tex: r`\int_0^T\cos\!\left(\tfrac{2\pi kt}{T}\right)dt = 0,\quad k \ne 0` },
      { text: 'Only when m = n does the first term become cos 0 = 1, giving T/2.', tex: r`\int_0^T\cos^2\!\left(\tfrac{2\pi nt}{T}\right)dt = \frac T2` },
      { text: 'In complex form all of this is one clean statement.', tex: r`\frac1T\int_0^T e^{i2\pi mt/T}\,\overline{e^{i2\pi nt/T}}\,dt = \delta_{mn}` },
    ],
    formulas: [{ label: 'Real orthogonality', tex: r`\int_0^T \cos\tfrac{2\pi mt}{T}\cos\tfrac{2\pi nt}{T}dt = \tfrac{T}{2}\delta_{mn},\quad \int_0^T\sin\tfrac{2\pi mt}{T}\cos\tfrac{2\pi nt}{T}dt = 0` }, { label: 'Complex orthogonality', tex: r`\frac1T\int_0^T e^{i2\pi (m-n)t/T}dt = \delta_{mn}` }],
    symbols: [
      { symbol: 'm, n', meaning: 'Harmonic numbers (whole numbers).' },
      { symbol: 'T', meaning: 'Period of the fundamental.' },
      { symbol: r`\delta_{mn}`, meaning: 'Kronecker delta: 1 if m = n, otherwise 0.' },
      { symbol: r`\overline{z}`, meaning: 'Complex conjugate.' },
    ],
    example: {
      problem: r`Compute $\int_0^1 \cos(2\pi\cdot2t)\cos(2\pi\cdot2t)\,dt$ and $\int_0^1\cos(2\pi\cdot2t)\sin(2\pi\cdot2t)\,dt$.`,
      steps: [
        { text: 'Same type and frequency: T/2 with T = 1.', tex: r`\int_0^1\cos^2(4\pi t)\,dt = \tfrac12` },
        { text: 'Sine times cosine: use sin A cos A = ½ sin 2A.', tex: r`\int_0^1\tfrac12\sin(8\pi t)\,dt = 0` },
      ],
      answer: '½ and 0.',
    },
    experiment: { widget: { id: 'orthogonality' }, tasks: ['Find all pairs among sin(x), sin(2x), cos(x) that are NOT orthogonal.', 'Set m = n for sin × cos. Still orthogonal?', 'How does the area change if you integrate over only half a period? (Use the explanation: orthogonality needs whole periods.)'] },
    mistakes: ['Applying orthogonality over intervals that are not whole periods.', 'Thinking frequencies must be far apart. 3 and 4 are just as orthogonal as 3 and 300.', 'Forgetting the conjugate in the complex inner product.'],
    applications: ['Fourier coefficients are computed one at a time thanks to orthogonality.', 'OFDM subcarriers overlap in frequency yet do not interfere.', 'Orthogonal frequency-hopping and spreading codes.', 'The DFT matrix has orthogonal rows.'],
    quiz: [
      { kind: 'numeric', prompt: r`$\int_0^{1}\sin(2\pi\cdot3t)\sin(2\pi\cdot5t)\,dt = $ ?`, answer: 0, tolerance: 0.001, explanation: 'Different whole-number frequencies over a full period: orthogonal.' },
      { kind: 'numeric', prompt: r`$\int_0^{2}\sin^2(\pi t)\,dt = $ ? (Here T = 2.)`, answer: 1, tolerance: 0.001, explanation: r`T/2 = 1.` },
      { kind: 'mcq', prompt: 'Which statement is true over one full period?', options: ['sin(nt) and cos(nt) are not orthogonal', 'sin(mt) and cos(nt) are always orthogonal', 'Only frequencies far apart are orthogonal', 'Orthogonality holds over any interval'], answer: 1, explanation: 'A sine and a cosine of whole-number frequencies always integrate to zero over a full period.' },
    ],
    summary: ['Harmonic sines and cosines are mutually orthogonal over a full period.', 'Matching terms give T/2; mismatched terms give 0.', 'This makes every Fourier coefficient independently measurable.'],
  },
}

export default lessons
