import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'fft-what': {
    what: r`The **Fast Fourier Transform (FFT)** is not a different transform. It is a family of **algorithms** that compute **exactly the same result as the DFT**, but much faster: about $N\log_2N$ operations instead of $N^2$.

The best-known version, the **Cooley–Tukey radix-2 FFT** (published in 1965, though Gauss had used the idea around 1805), works when $N$ is a power of two. It splits the DFT into two half-size DFTs, splits those again, and so on, reusing shared work.

| | DFT (direct) | FFT |
|---|---|---|
| Result | $X[k]$ | identical $X[k]$ |
| Operations | $\sim N^2$ | $\sim N\log_2 N$ |
| $N = 1024$ | ~1 million | ~10 thousand |`,
    why: r`The FFT is one of the most important algorithms ever devised. Without it, real-time audio effects, digital TV, Wi-Fi, mobile phones, MRI scanners and modern image processing would be far too slow. The speed-up grows with $N$: for a million samples it is about 50 000×.`,
    analogy: r`Looking up a word in a dictionary: you **don’t read every page** (that’s the DFT). You open the middle, decide which half the word is in, and keep halving. About 20 halvings find any word among a million. The FFT halves the problem in the same way.`,
    visual: { text: r`Drag $N$ upwards and compare the operation counts. The gap between $N^2$ and $N\log_2N$ explodes.`, widget: { id: 'complexity' } },
    derivation: [
      { text: 'A direct DFT computes N bins, each a sum of N products.', tex: r`N \times N = N^2\ \text{multiplications}` },
      { text: 'The FFT splits into even- and odd-indexed samples, giving two DFTs of size N/2.', tex: r`2\times\left(\tfrac N2\right)^2 = \tfrac{N^2}{2}` },
      { text: 'Splitting repeatedly gives log₂N levels, each needing about N operations.', tex: r`\text{cost} \approx N\log_2 N` },
      { text: 'For N = 1024: 1 048 576 versus 10 240 operations, about 100× fewer.', tex: r`\frac{N^2}{N\log_2N} = \frac{N}{\log_2N} = \frac{1024}{10} \approx 102` },
    ],
    formulas: [{ label: 'Cost', tex: r`\text{DFT}: O(N^2)\qquad\text{FFT}: O(N\log N)` }, { label: 'Speed-up', tex: r`\frac{N^2}{N\log_2 N} = \frac{N}{\log_2 N}` }],
    symbols: [
      { symbol: 'O(·)', meaning: '"Order of": how the cost grows with N.' },
      { symbol: r`\log_2 N`, meaning: 'Number of times N can be halved: the number of FFT stages.' },
      { symbol: 'radix-2', meaning: 'Splitting into two halves at each stage (N a power of 2).' },
    ],
    example: {
      problem: r`A computer does $10^9$ complex multiplications per second. How long do a DFT and an FFT of $N = 2^{20}$ (about a million) take?`,
      steps: [
        { text: 'Direct DFT.', tex: r`N^2 = 2^{40} \approx 1.1\times10^{12} \Rightarrow \approx 1100\ \text{s}` },
        { text: 'FFT.', tex: r`N\log_2N = 2^{20}\times20 \approx 2.1\times10^7 \Rightarrow \approx 0.02\ \text{s}` },
      ],
      answer: 'About 18 minutes versus 20 milliseconds.',
    },
    experiment: { widget: { id: 'complexity' }, tasks: ['At what N does the FFT become 100× faster?', 'Run the timing race in your browser. Does the measured gap match the operation counts?', 'Why does the FFT barely help for N = 8?'] },
    mistakes: ['Thinking the FFT gives an approximate or different answer. It is exact (up to rounding).', 'Believing the FFT only works for powers of 2. Other algorithms (mixed radix, Bluestein) handle any N.', 'Calling every spectrum an "FFT". The FFT is the algorithm; the DFT is the transform.'],
    applications: ['Real-time audio analysers and effects.', 'OFDM modems (Wi-Fi, LTE, 5G, DSL).', 'Fast convolution and correlation.', 'Image and video processing; MRI reconstruction.', 'Multiplying huge numbers and polynomials.'],
    quiz: [
      { kind: 'mcq', prompt: 'Compared with the DFT, the FFT gives…', options: ['an approximation', 'exactly the same result, faster', 'a different transform', 'only magnitudes'], answer: 1, explanation: 'It is an algorithm for the same DFT.' },
      { kind: 'numeric', prompt: r`How many stages does a radix-2 FFT of $N = 256$ have?`, answer: 8, tolerance: 0, explanation: r`$\log_2 256 = 8$.` },
      { kind: 'numeric', prompt: r`Approximate speed-up $N/\log_2N$ for $N = 4096$? (nearest integer)`, answer: 341, tolerance: 1, explanation: '4096 / 12 ≈ 341.' },
    ],
    summary: ['The FFT computes the DFT exactly in O(N log N).', 'Radix-2 Cooley–Tukey splits in halves repeatedly.', 'It makes real-time spectral processing possible.'],
  },

  'fft-complexity': {
    what: r`**Computational complexity** describes how the work grows as the input grows. **Big-O notation** keeps only the dominant term: $O(N^2)$ means doubling $N$ roughly **quadruples** the work; $O(N\log N)$ means doubling $N$ slightly more than **doubles** it.

- Direct DFT: $N$ outputs × $N$ terms each = $O(N^2)$.
- Radix-2 FFT: $\log_2N$ stages × $N/2$ butterflies each = $O(N\log N)$. Precisely, $\tfrac N2\log_2N$ complex multiplications.`,
    why: r`Complexity, not processor speed, decides what is feasible. Computers got about a thousand times faster between 1990 and 2020, but going from $N^2$ to $N\log N$ gives speed-ups of tens of thousands at once, and they grow with $N$.`,
    analogy: r`Shaking hands at a party: if **everyone shakes everyone’s hand**, 100 people need about 5000 handshakes ($O(N^2)$). If instead people pass a message along a **tree** (each tells two others), the news reaches everyone in about 7 rounds ($O(\log N)$ rounds).`,
    visual: { text: r`Operation counts on logarithmic axes. Move the slider to read the values at any $N$, and race the two algorithms in your browser.`, widget: { id: 'complexity' } },
    derivation: [
      { text: 'Let C(N) be the cost of an FFT of size N. Splitting costs two half-size FFTs plus N/2 butterflies.', tex: r`C(N) = 2C\!\left(\tfrac N2\right) + \tfrac N2` },
      { text: 'Unroll once.', tex: r`C(N) = 4C\!\left(\tfrac N4\right) + \tfrac N2 + \tfrac N2` },
      { text: 'After L levels, each level has added N/2.', tex: r`C(N) = 2^LC\!\left(\tfrac N{2^L}\right) + L\cdot\tfrac N2` },
      { text: 'Stop when N/2ᴸ = 1, i.e. L = log₂N, with C(1) = 0.', tex: r`C(N) = \tfrac N2\log_2N` },
    ],
    formulas: [{ label: 'FFT recurrence', tex: r`C(N) = 2C(N/2) + \tfrac N2` }, { label: 'Solution', tex: r`C(N) = \tfrac N2\log_2N\ \text{complex multiplications}` }],
    symbols: [
      { symbol: 'C(N)', meaning: 'Cost (multiplications) of an N-point FFT.' },
      { symbol: 'L', meaning: 'Number of splitting levels.' },
    ],
    example: {
      problem: 'How many complex multiplications does a radix-2 FFT of N = 8 need, compared with the direct DFT?',
      steps: [
        { text: 'FFT.', tex: r`\tfrac82\times\log_28 = 4\times3 = 12` },
        { text: 'DFT.', tex: r`8^2 = 64` },
      ],
      answer: '12 versus 64 (and many of the 12 are trivial multiplications by 1 or −i).',
    },
    experiment: { widget: { id: 'complexity' }, tasks: ['Double N from 1024 to 2048. By what factor does each cost grow?', 'Both axes are logarithmic. Why are the curves almost straight lines, and why is the DFT line steeper?', 'Find N where the DFT needs one billion operations.'] },
    mistakes: ['Ignoring constants entirely: for tiny N a direct DFT can be faster in practice.', 'Thinking O(N log N) means "N times log N exactly".', 'Assuming memory access does not matter (real FFT speed depends heavily on cache behaviour).'],
    applications: ['Choosing algorithms in DSP software.', 'Estimating real-time feasibility on embedded chips.', 'Big-number multiplication (Schönhage–Strassen uses FFTs).', 'Scientific computing (spectral methods).'],
    quiz: [
      { kind: 'mcq', prompt: r`For an $O(N^2)$ algorithm, doubling $N$ multiplies the work by about…`, options: ['2', '4', '8', 'log 2'], answer: 1, explanation: r`$(2N)^2 = 4N^2$.` },
      { kind: 'numeric', prompt: r`Exact complex multiplications $\tfrac N2\log_2N$ for $N = 16$?`, answer: 32, tolerance: 0, explanation: '8 × 4 = 32.' },
      { kind: 'mcq', prompt: 'Which recurrence describes the radix-2 FFT?', options: ['C(N) = C(N − 1) + N', 'C(N) = 2C(N/2) + N/2', 'C(N) = N·C(N/2)', 'C(N) = C(N/2) + 1'], answer: 1, explanation: 'Two half-size FFTs plus N/2 butterflies.' },
    ],
    summary: ['Big-O describes growth: O(N²) vs O(N log N).', 'FFT cost: (N/2)log₂N multiplications.', 'The advantage grows with N.'],
  },

  'fft-divide': {
    what: r`**Divide and conquer**: split a problem into smaller copies of itself, solve them, and combine the answers.

The **radix-2 decimation-in-time** FFT splits the samples into **even-indexed** and **odd-indexed** halves. Each half is an ordinary DFT of size $N/2$. The full DFT is then rebuilt with

$$X[k] = E[k] + W_N^k\,O[k],\qquad X[k + \tfrac N2] = E[k] - W_N^k\,O[k]$$

for $k = 0, \dots, \tfrac N2 - 1$. One pair of half-size results produces **two** outputs. Applying the same split again and again, down to size 1, is the **Cooley–Tukey algorithm**.`,
    why: r`This one identity is the whole FFT. The rest (bit reversal, butterflies, twiddle factors) is bookkeeping for applying it recursively and in place.`,
    analogy: r`Counting the votes of a whole country: instead of one person counting every ballot, each region counts its own, regions are combined into provinces, provinces into the national total. Each level only combines a few **already-finished** subtotals.`,
    visual: { text: r`Watch an 8-point DFT split into evens and odds, then into pairs, then single samples, and the results recombine level by level.`, widget: { id: 'fft-divide' } },
    derivation: [
      { text: 'Split the DFT sum into even n = 2m and odd n = 2m + 1.', tex: r`X[k] = \sum_{m=0}^{N/2-1}x[2m]W_N^{2mk} + \sum_{m=0}^{N/2-1}x[2m+1]W_N^{(2m+1)k}` },
      { text: 'Use W_N² = W_{N/2} and pull W_Nᵏ out of the odd sum.', tex: r`X[k] = \underbrace{\sum_m x[2m]W_{N/2}^{mk}}_{E[k]} + W_N^k\underbrace{\sum_m x[2m+1]W_{N/2}^{mk}}_{O[k]}` },
      { text: 'E and O are N/2-point DFTs, so they repeat with period N/2.', tex: r`E[k + \tfrac N2] = E[k],\quad O[k + \tfrac N2] = O[k]` },
      { text: 'The twiddle factor flips sign after half a turn.', tex: r`W_N^{k + N/2} = -W_N^k` },
      { text: 'So the second half of the outputs reuses the same E and O.', tex: r`X[k + \tfrac N2] = E[k] - W_N^kO[k]` },
    ],
    formulas: [{ label: 'Radix-2 split', tex: r`X[k] = E[k] + W_N^kO[k],\quad X[k + \tfrac N2] = E[k] - W_N^kO[k]` }, { label: 'Key identities', tex: r`W_N^2 = W_{N/2},\qquad W_N^{N/2} = -1` }],
    symbols: [
      { symbol: 'E[k]', meaning: 'DFT of the even-indexed samples.' },
      { symbol: 'O[k]', meaning: 'DFT of the odd-indexed samples.' },
      { symbol: r`W_N^k`, meaning: 'Twiddle factor e^{−i2πk/N}.' },
    ],
    example: {
      problem: r`Use the split to compute the DFT of $x = [1, 2, 3, 4]$.`,
      steps: [
        { text: 'Evens [1, 3] and odds [2, 4]. 2-point DFTs are [a + b, a − b].', tex: r`E = [4, -2],\quad O = [6, -2]` },
        { text: 'Twiddles for N = 4: W⁰ = 1, W¹ = −i.' },
        { text: 'k = 0.', tex: r`X[0] = 4 + 6 = 10,\quad X[2] = 4 - 6 = -2` },
        { text: 'k = 1.', tex: r`X[1] = -2 + (-i)(-2) = -2 + 2i,\quad X[3] = -2 - 2i` },
      ],
      answer: r`$[10, -2 + 2i, -2, -2 - 2i]$: the same as the direct DFT.`,
    },
    experiment: { widget: { id: 'fft-divide' }, tasks: ['How many levels of splitting does N = 8 need?', 'At the last level, what is the DFT of a single sample?', 'Count the combine operations at each level.'] },
    mistakes: ['Splitting into first half / second half: that is decimation in frequency, a different (also valid) variant with different formulas.', 'Forgetting that the second half of X uses a minus sign.', 'Applying the radix-2 split when N is odd.'],
    applications: ['Every radix-2 FFT library routine.', 'Recursive FFTs on GPUs.', 'The same idea gives fast algorithms for sorting (merge sort) and multiplication.', 'Mixed-radix FFTs split by 3, 4, 5, … as well.'],
    quiz: [
      { kind: 'mcq', prompt: 'Decimation-in-time first splits the samples into…', options: ['first and second halves', 'even and odd indices', 'positive and negative values', 'real and imaginary parts'], answer: 1, explanation: 'x[2m] and x[2m+1].' },
      { kind: 'mcq', prompt: r`$W_N^{k + N/2}$ equals…`, options: [r`$W_N^k$`, r`$-W_N^k$`, r`$iW_N^k$`, '1'], answer: 1, explanation: 'Half a turn flips the sign.' },
      { kind: 'numeric', prompt: 'E[1] = 3 and O[1] = 2i, N = 4 (W₄¹ = −i). What is X[1]?', answer: 5, tolerance: 0.001, explanation: r`$3 + (-i)(2i) = 3 + 2 = 5$.` },
    ],
    summary: ['Split into even and odd samples: two half-size DFTs.', 'X[k] = E + WᵏO and X[k + N/2] = E − WᵏO.', 'Repeat recursively: Cooley–Tukey.'],
  },

  'fft-bit-reversal': {
    what: r`When the even/odd split is applied over and over, the samples end up in a scrambled order. Remarkably, that order is simple: **write each index in binary and reverse its bits**.

For $N = 8$ (3 bits): index $1 = 001_2 \to 100_2 = 4$, index $3 = 011_2 \to 110_2 = 6$. The full order is
$$0, 4, 2, 6, 1, 5, 3, 7$$

An **in-place** FFT first rearranges the input into this **bit-reversed order**, after which every stage combines neighbouring blocks and the output comes out in natural order.`,
    why: r`Bit reversal lets the FFT run **in place**, overwriting one array without extra memory, using simple loops instead of recursion. That is how fast FFT code on processors and dedicated hardware is written.`,
    analogy: r`Dealing a deck of cards into two piles (even and odd positions), then dealing each pile into two again, and again. The final order of cards follows the **reversed binary** pattern of their original positions.`,
    visual: { text: r`Each index is written in binary; reversing the bits shows where it moves. Toggle between natural and bit-reversed order.`, widget: { id: 'bit-reversal' } },
    derivation: [
      { text: 'The first split sends index n to the even group if its last bit is 0 and to the odd group if it is 1.' },
      { text: 'So the last bit of n becomes the most significant bit of the new position.' },
      { text: 'The next split looks at the second-to-last bit, which becomes the second most significant bit, and so on.' },
      { text: 'After log₂N splits the bits are completely reversed.', tex: r`n = (b_{L-1}\dots b_1 b_0)_2 \;\mapsto\; (b_0 b_1\dots b_{L-1})_2` },
    ],
    formulas: [{ label: 'Bit-reversal permutation', tex: r`\operatorname{rev}_L\big((b_{L-1}\dots b_0)_2\big) = (b_0\dots b_{L-1})_2,\quad L = \log_2 N` }],
    symbols: [
      { symbol: 'L', meaning: 'Number of bits: log₂N.' },
      { symbol: r`b_i`, meaning: 'The ith binary digit of the index.' },
      { symbol: 'rev', meaning: 'Reverse the order of the bits.' },
    ],
    example: {
      problem: 'For N = 16, where does index 6 go?',
      steps: [
        { text: 'Four bits: 6 = 0110₂.' },
        { text: 'Reverse: 0110 → 0110.', tex: r`0110_2 = 6` },
        { text: 'Index 6 is a binary palindrome, so it stays put. Index 1 (0001) would go to 1000 = 8.' },
      ],
      answer: 'Index 6 stays at position 6.',
    },
    experiment: { widget: { id: 'bit-reversal' }, tasks: ['For N = 8, which indices do not move?', 'For N = 16, find where 3 goes.', 'Show that applying bit reversal twice returns the original order.'] },
    mistakes: ['Reversing the decimal digits instead of the binary digits.', 'Using the wrong number of bits (it must be exactly log₂N).', 'Applying the reversal to the output as well as the input in a decimation-in-time FFT.'],
    applications: ['In-place FFT implementations.', 'Hardware FFT cores in modems and radar.', 'DSP processors have bit-reversed addressing modes built in.', 'Some sorting and permutation networks.'],
    quiz: [
      { kind: 'numeric', prompt: 'N = 8. Where does index 3 (011) go?', answer: 6, tolerance: 0, explanation: '011 → 110 = 6.' },
      { kind: 'numeric', prompt: 'N = 16. Where does index 1 go?', answer: 8, tolerance: 0, explanation: '0001 → 1000 = 8.' },
      { kind: 'mcq', prompt: 'Why is bit reversal used?', options: ['To encrypt the data', 'So the FFT can run in place with simple loops and produce natural-order output', 'To make the FFT exact', 'To remove aliasing'], answer: 1, explanation: 'It pre-arranges the data for in-place butterflies.' },
    ],
    summary: ['Repeated even/odd splitting reverses the binary index.', 'N = 8 order: 0, 4, 2, 6, 1, 5, 3, 7.', 'Bit reversal enables in-place FFTs.'],
  },

  'fft-butterfly': {
    what: r`The basic FFT operation takes two complex numbers $a$ and $b$ and a **twiddle factor** $W$, and produces

$$a' = a + W b,\qquad b' = a - W b$$

Drawn as a diagram, the crossing lines look like a **butterfly**. A radix-2 FFT of size $N$ has $\log_2N$ **stages**, each with $N/2$ butterflies.

The **twiddle factors** $W_N^k = e^{-i2\pi k/N}$ are points equally spaced around the unit circle. In stage $s$ the butterflies use $W_{2^s}^k$: the first stage needs only $W = 1$, the second needs $1$ and $-i$, and so on.`,
    why: r`The butterfly is the unit of work in every FFT. Counting them gives the $\tfrac N2\log_2N$ cost; hardware FFT chips are literally arrays of butterfly circuits.`,
    analogy: r`A butterfly is like **two friends comparing notes**: each starts with a partial answer, and they produce two new answers, "what we get together" and "the difference between us", with one of them first turning their notes by an angle (the twiddle factor).`,
    visual: { text: r`Step through an FFT butterfly by butterfly. The panel shows the twiddle factor on the unit circle and the arithmetic of the active butterfly. At the end, the outputs are compared with a direct DFT.`, widget: { id: 'butterfly' } },
    derivation: [
      { text: 'From the radix-2 split, with a = E[k] and b = O[k]:', tex: r`X[k] = a + W_N^kb,\quad X[k + N/2] = a - W_N^kb` },
      { text: 'Each butterfly costs one complex multiplication (W·b) and two additions.' },
      { text: 'N/2 butterflies per stage, log₂N stages.', tex: r`\text{multiplications} = \tfrac N2\log_2N` },
      { text: 'In stage s (block size 2ˢ), the twiddles are:', tex: r`W_{2^s}^k = e^{-i2\pi k/2^s},\quad k = 0, \dots, 2^{s-1} - 1` },
      { text: 'Stage 1 uses only W₂⁰ = 1: it is just additions and subtractions.' },
    ],
    formulas: [{ label: 'Butterfly', tex: r`\begin{aligned}a' &= a + Wb\\ b' &= a - Wb\end{aligned}` }, { label: 'Twiddle factor', tex: r`W_N^k = e^{-i2\pi k/N} = \cos\tfrac{2\pi k}{N} - i\sin\tfrac{2\pi k}{N}` }],
    symbols: [
      { symbol: 'a, b', meaning: 'The two inputs of a butterfly.' },
      { symbol: 'W', meaning: 'Twiddle factor (a point on the unit circle).' },
      { symbol: "a', b'", meaning: 'The two outputs.' },
      { symbol: 's', meaning: 'Stage number (1 … log₂N).' },
    ],
    example: {
      problem: r`One butterfly with $a = 1 + i$, $b = 2$, $W = -i$.`,
      steps: [
        { text: 'Twiddle the bottom input.', tex: r`Wb = -2i` },
        { text: 'Sum and difference.', tex: r`a' = 1 + i - 2i = 1 - i,\qquad b' = 1 + i + 2i = 1 + 3i` },
      ],
      answer: 'a′ = 1 − i, b′ = 1 + 3i.',
    },
    experiment: { widget: { id: 'butterfly' }, tasks: ['With N = 8, step through stage 1. Which twiddle factors appear?', 'In stage 3, find the butterfly that uses W₈³. Where is that point on the circle?', 'Finish the FFT and check the maximum difference from the direct DFT.'] },
    mistakes: ['Multiplying the top input by W instead of the bottom.', 'Using twiddles for the full N in every stage.', 'Forgetting that the outputs overwrite the inputs in place, so order matters.'],
    applications: ['Hardware FFT accelerators (pipelined butterflies).', 'GPU FFT libraries.', 'Real-time spectrum analysers.', 'Software-defined radio.'],
    quiz: [
      { kind: 'numeric', prompt: 'How many butterflies are in an N = 32 radix-2 FFT?', answer: 80, tolerance: 0, explanation: '16 per stage × 5 stages = 80.' },
      { kind: 'mcq', prompt: 'Which twiddle factors appear in the first stage?', options: ['Only 1', '1 and −i', 'All Nth roots of unity', 'None'], answer: 0, explanation: 'Stage 1 combines pairs with W₂⁰ = 1.' },
      { kind: 'numeric', prompt: r`Butterfly: $a = 3$, $b = 1$, $W = -1$. What is $a'$?`, answer: 2, tolerance: 0, explanation: r`$3 + (-1)(1) = 2$.` },
    ],
    summary: ['Butterfly: a′ = a + Wb, b′ = a − Wb.', 'N/2 butterflies × log₂N stages.', 'Twiddles are roots of unity; early stages use simple ones.'],
  },

  'fft-inverse-practice': {
    what: r`**Inverse FFT.** The same FFT routine computes the inverse DFT with a small trick:
$$x = \frac1N\,\overline{\operatorname{FFT}\big(\overline{X}\big)}$$
Conjugate the input, run the forward FFT, conjugate the output, divide by $N$.

**Practical implementation** issues every FFT user meets:
- **Length**: pad to a power of two for radix-2 code (or use a library that handles any $N$).
- **Real input**: specialised real FFTs (rfft) return only the $N/2 + 1$ non-redundant bins and run about twice as fast.
- **Scaling**: libraries differ on where $1/N$ goes; check before comparing magnitudes.
- **Ordering**: many tools offer an **fftshift** to put zero frequency in the middle.
- **Windowing** before the FFT to control leakage.
- **Numerical precision**: rounding errors grow only like $\log N$, so FFTs are very accurate.`,
    why: r`Knowing these conventions prevents the most common bugs: spectra scaled by $N$, mirrored halves treated as real peaks, and wrong frequency axes.`,
    analogy: r`The inverse FFT is the forward FFT **in a mirror**: conjugation reverses the direction of every spinning arrow, so the same machine runs backwards.`,
    visual: { text: r`Enter samples, compute the spectrum and invert. The round trip is exact to about $10^{-15}$.`, widget: { id: 'dft-calculator', props: { initial: '0.5, 1, -0.3, 2, 0, -1, 0.7, 0.2' } } },
    derivation: [
      { text: 'Inverse DFT definition.', tex: r`x[n] = \frac1N\sum_kX[k]e^{+i2\pi kn/N}` },
      { text: 'Conjugate both sides.', tex: r`\overline{x[n]} = \frac1N\sum_k\overline{X[k]}e^{-i2\pi kn/N}` },
      { text: 'The right side is a forward DFT of conj(X), divided by N.', tex: r`\overline{x[n]} = \frac1N\operatorname{FFT}(\overline X)[n]` },
      { text: 'Conjugate again.', tex: r`x = \frac1N\overline{\operatorname{FFT}(\overline X)}` },
    ],
    formulas: [{ label: 'Inverse via forward FFT', tex: r`\operatorname{IFFT}(X) = \tfrac1N\overline{\operatorname{FFT}(\overline X)}` }, { label: 'Frequency axis for real FFT output', tex: r`f_k = k f_s/N,\quad k = 0, \dots, N/2` }],
    symbols: [
      { symbol: 'FFT, IFFT', meaning: 'Forward and inverse fast transforms.' },
      { symbol: 'rfft', meaning: 'Real-input FFT returning N/2 + 1 bins.' },
      { symbol: 'fftshift', meaning: 'Reorder bins so zero frequency is centred.' },
    ],
    example: {
      problem: 'You have 1000 samples and a radix-2 FFT. What N do you use, and what happens to the bin spacing at fₛ = 1 kHz?',
      steps: [
        { text: 'Next power of two.', tex: r`N = 1024` },
        { text: 'Bin spacing.', tex: r`\Delta f = 1000/1024 \approx 0.977\ \text{Hz}` },
        { text: 'Zero padding makes the bins denser but does not add real resolution (Module 8).' },
      ],
      answer: 'Pad to 1024; bins every 0.977 Hz.',
    },
    experiment: { widget: { id: 'butterfly' }, tasks: ['Run the FFT to completion and compare with the direct DFT values.', 'Explain how you could use this same diagram to compute an inverse.', 'Why is N = 16 still fast to compute by hand with butterflies but not with the direct formula?'] },
    mistakes: ['Forgetting the 1/N in the inverse.', 'Comparing magnitudes between libraries that scale differently.', 'Ignoring the mirrored upper half for real signals.', 'Not windowing when the signal does not fit the frame.'],
    applications: ['FFT libraries such as FFTW, KissFFT, cuFFT and the ones built into numerical environments.', 'OFDM transmit (IFFT) and receive (FFT).', 'Fast convolution in audio plug-ins.', 'Spectral synthesis.'],
    quiz: [
      { kind: 'mcq', prompt: 'How can a forward FFT routine compute an inverse?', options: ['Run it twice', 'Conjugate input, FFT, conjugate output, divide by N', 'Reverse the output', 'It cannot'], answer: 1, explanation: 'Conjugation reverses the rotation direction.' },
      { kind: 'numeric', prompt: 'An rfft of 512 real samples returns how many bins?', answer: 257, tolerance: 0, explanation: 'N/2 + 1 = 257.' },
      { kind: 'numeric', prompt: 'What power of two would you pad 3000 samples to?', answer: 4096, tolerance: 0, explanation: 'Next power of two above 3000.' },
    ],
    summary: ['IFFT = (1/N)·conj(FFT(conj X)).', 'Mind scaling, mirrored halves, ordering and padding.', 'FFTs are numerically very accurate.'],
  },
}

export default lessons
