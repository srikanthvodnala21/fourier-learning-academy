import type { LessonBody } from './types'

const r = String.raw

const lessons: Record<string, LessonBody> = {
  'what-is-math': {
    what: r`**Mathematics is the language of patterns and quantities.** It gives us precise words for "how many", "how much", "how fast" and "what shape". Its most basic words are **numbers**.

Over thousands of years people needed new kinds of numbers for new jobs, and each kind sits inside a bigger family: **natural numbers** ($1, 2, 3, \dots$) for counting, **integers** ($\dots,-2,-1,0,1,2,\dots$) for debts and temperatures below zero, **rational numbers** (fractions $p/q$) for sharing, **real numbers** (every point on a line, including $\sqrt2$ and $\pi$) for measuring, and **complex numbers** ($a + bi$) for rotations, the number system at the heart of Fourier analysis.

A **number system** is also a way of *writing* numbers. We use base 10 (ten digits). Computers use base 2 (binary), where every digit is 0 or 1.`,
    why: r`Fourier analysis turns sounds, images and radio waves into lists of numbers and then does arithmetic on them. To follow that, you need to know which kinds of numbers exist, what each is good for, and how a computer stores them.`,
    analogy: r`Think of number sets as **Russian nesting dolls**. The smallest doll holds the counting numbers. Each larger doll contains everything inside it plus new numbers it can handle: negatives, then fractions, then irrational lengths, and finally the complex numbers, which step off the line into a whole plane.`,
    visual: { text: r`Click numbers to see which doll they live in. Then switch to **Bases** and flip bits to see how one number looks in decimal, binary and hexadecimal.`, widget: { id: 'number-sets' } },
    derivation: [
      { text: r`Counting gives the **natural numbers**.`, tex: r`\mathbb{N} = \{1, 2, 3, \dots\}` },
      { text: r`Subtraction like $3 - 5$ has no natural answer, so we add zero and negatives: the **integers**.`, tex: r`\mathbb{Z} = \{\dots,-2,-1,0,1,2,\dots\}` },
      { text: r`Division like $1 \div 3$ needs **fractions**, the rational numbers.`, tex: r`\mathbb{Q} = \left\{ \tfrac{p}{q} : p, q \in \mathbb{Z},\ q \ne 0 \right\}` },
      { text: r`The diagonal of a unit square has length $\sqrt2$, which is not any fraction. Filling every gap on the line gives the **real numbers**.`, tex: r`\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}` },
      { text: r`Finally $x^2 = -1$ has no real solution, so we invent $i$ with $i^2 = -1$: the **complex numbers**. You will meet them properly in a later lesson.`, tex: r`\mathbb{R} \subset \mathbb{C} = \{a + bi\}` },
    ],
    formulas: [
      { label: 'The nested number sets', tex: r`\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R} \subset \mathbb{C}` },
      { label: 'Place value in base b', tex: r`(d_k d_{k-1}\dots d_1 d_0)_b = d_k b^k + \dots + d_1 b^1 + d_0 b^0` },
    ],
    symbols: [
      { symbol: r`\mathbb{N}`, meaning: 'Natural (counting) numbers 1, 2, 3, …' },
      { symbol: r`\mathbb{Z}`, meaning: 'Integers: whole numbers, positive, negative and zero (Z from the German "Zahlen", numbers).' },
      { symbol: r`\mathbb{Q}`, meaning: 'Rational numbers: ratios p/q of integers (Q for "quotient").' },
      { symbol: r`\mathbb{R}`, meaning: 'Real numbers: all points on the number line.' },
      { symbol: r`\subset`, meaning: '"is contained in": every member of the left set is also in the right set.' },
      { symbol: r`b`, meaning: 'The base of a number system: 10 for decimal, 2 for binary, 16 for hexadecimal.' },
    ],
    example: {
      problem: r`Write the binary number $1101_2$ in decimal, and classify $-\tfrac{6}{3}$.`,
      steps: [
        { text: 'Each binary digit is worth a power of 2, starting from the right with 2⁰ = 1.', tex: r`1101_2 = 1\cdot 2^3 + 1\cdot 2^2 + 0\cdot 2^1 + 1\cdot 2^0` },
        { text: 'Evaluate the powers and add.', tex: r`= 8 + 4 + 0 + 1 = 13` },
        { text: r`Simplify the fraction first: $-\tfrac{6}{3} = -2$.`, tex: r`-\tfrac{6}{3} = -2 \in \mathbb{Z}` },
        { text: 'Its smallest set is the integers. (It is also rational, real and complex, because the sets are nested.)' },
      ],
      answer: r`$1101_2 = 13$; $-6/3 = -2$ is an integer.`,
    },
    experiment: {
      widget: { id: 'number-sets' },
      tasks: [
        'Click π and √2. Why can they not be written as fractions? (Their decimals never repeat.)',
        'Switch to Bases. Set the slider to 255. What do all eight bits look like? That is the largest value of one byte.',
        'Flip only the leftmost bit. Which decimal value does it add?',
      ],
    },
    mistakes: [
      'Thinking that 0.333… is "not exact". It is exactly 1/3, a rational number. Irrational numbers have decimals that never settle into a repeating pattern.',
      'Forgetting that the sets are nested: 5 is natural *and* an integer *and* rational *and* real.',
      'Reading binary digits left-to-right as 1, 2, 4… The rightmost digit is worth 1.',
    ],
    applications: [
      'Every digital audio sample is an integer, typically 16 or 24 bits.',
      'Image pixels store brightness as 8-bit binary numbers from 0 to 255.',
      'Measurements such as voltage and time are real numbers.',
      'Fourier analysis uses complex numbers to store both the size and the timing (phase) of each frequency.',
    ],
    quiz: [
      { kind: 'mcq', prompt: r`Which is the smallest set that contains $-7$?`, options: [r`$\mathbb{N}$`, r`$\mathbb{Z}$`, r`$\mathbb{Q}$`, r`$\mathbb{R}$`], answer: 1, explanation: r`$-7$ is a whole number but negative, so it is not a natural number. The integers are the first set that includes negatives.` },
      { kind: 'numeric', prompt: r`Convert the binary number $101010_2$ to decimal.`, answer: 42, tolerance: 0, explanation: r`$32 + 8 + 2 = 42$.` },
      { kind: 'mcq', prompt: r`Which number is **irrational**?`, options: ['0.75', '22/7', r`$\sqrt{2}$`, '−4'], answer: 2, explanation: r`$\sqrt2$ cannot be written as a ratio of integers. 22/7 is only an approximation of π, and it is itself rational.` },
    ],
    summary: [
      'Mathematics is a precise language for quantity, pattern and shape.',
      'Number sets nest: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ.',
      'A base-b number system writes values with powers of b; computers use base 2.',
      'Complex numbers, the last step, will be essential for Fourier analysis.',
    ],
  },

  'variables-algebra': {
    what: r`A **variable** is a letter that stands for a number we do not know yet, or one that can change, such as $x$ or $t$ (time). A **constant** is a number that stays fixed, like $3$, $\pi$ or the speed of sound $c = 343\ \text{m/s}$.

**Algebra** is the set of rules for working with expressions that contain variables. The central idea: an equation is a **balance**. You may do anything to it, as long as you do the same thing to both sides.`,
    why: r`Every Fourier formula is written in algebra. Expressions such as $A\sin(2\pi f t + \varphi)$ mix variables ($t$) and constants ($A$, $f$, $\varphi$). Rearranging them, for example to solve for the frequency, is pure algebra.`,
    analogy: r`An equation is a **kitchen scale** with two pans. If they balance and you remove 4 grams from the left pan, you must remove 4 grams from the right pan to keep the balance.`,
    visual: { text: r`Guess $x$ and watch the scale tilt. The steps on the right show the algebraic moves that find the exact answer.`, widget: { id: 'equation-solver' } },
    derivation: [
      { text: 'Start with an equation containing an unknown.', tex: r`3x + 4 = 19` },
      { text: 'Subtract 4 from **both** sides so that only the x-term stays on the left.', tex: r`3x + 4 - 4 = 19 - 4 \;\Rightarrow\; 3x = 15` },
      { text: 'Divide **both** sides by 3.', tex: r`\frac{3x}{3} = \frac{15}{3} \;\Rightarrow\; x = 5` },
      { text: 'Check by substituting back: the scale balances.', tex: r`3(5) + 4 = 19 \checkmark` },
      { text: 'The same steps work for any letters. This is the general solution of a linear equation.', tex: r`ax + b = c \;\Rightarrow\; x = \frac{c - b}{a}\quad (a \ne 0)` },
    ],
    formulas: [
      { label: 'Solving a linear equation', tex: r`ax + b = c \;\Longrightarrow\; x = \frac{c-b}{a}` },
      { label: 'Distributive law', tex: r`a(b + c) = ab + ac` },
    ],
    symbols: [
      { symbol: 'x', meaning: 'The unknown (variable) we solve for.' },
      { symbol: 'a', meaning: 'Coefficient: the constant that multiplies x.' },
      { symbol: 'b', meaning: 'Constant term added to the x-term.' },
      { symbol: 'c', meaning: 'Value on the right-hand side.' },
      { symbol: '=', meaning: 'Both sides have exactly the same value (the scale balances).' },
    ],
    example: {
      problem: r`A sine wave has period $T$ and frequency $f$, related by $f = 1/T$. If $f = 50\ \text{Hz}$, find $T$.`,
      steps: [
        { text: 'Write the relationship.', tex: r`f = \frac{1}{T}` },
        { text: 'Multiply both sides by T.', tex: r`fT = 1` },
        { text: 'Divide both sides by f.', tex: r`T = \frac{1}{f}` },
        { text: 'Substitute f = 50.', tex: r`T = \frac{1}{50} = 0.02\ \text{s} = 20\ \text{ms}` },
      ],
      answer: '20 milliseconds.',
    },
    experiment: {
      widget: { id: 'equation-solver' },
      tasks: ['Set a = 2, b = 6, c = 20. Find x by moving the guess slider until the scale balances.', 'Make b negative. How do the algebra steps change?', 'Choose values so the solution is not a whole number. The scale still balances at exactly (c − b)/a.'],
    },
    mistakes: [
      'Doing an operation to only one side of the equation.',
      'Dividing by a coefficient before removing the constant term: (3x + 4)/3 is x + 4/3, not x + 4.',
      'Treating a variable as if it were a specific number before you have solved for it.',
    ],
    applications: ['Rearranging f = 1/T, λ = v/f and other wave formulas.', 'Solving for unknown filter cut-off frequencies.', 'Spreadsheet and code formulas are algebra.', 'Every Fourier coefficient formula is an algebraic expression.'],
    quiz: [
      { kind: 'numeric', prompt: r`Solve $5x - 7 = 18$.`, answer: 5, tolerance: 0.001, explanation: r`Add 7: $5x = 25$. Divide by 5: $x = 5$.` },
      { kind: 'mcq', prompt: r`In $y = A\sin(2\pi f t)$, which is the variable that usually changes as we draw the graph?`, options: ['A', 'f', 't', 'π'], answer: 2, explanation: 'Time t runs along the horizontal axis. A and f are fixed for a given wave, and π is a constant.' },
      { kind: 'numeric', prompt: r`Wavelength $\lambda = v/f$. Solve for $f$ when $v = 340$ and $\lambda = 2$.`, answer: 170, tolerance: 0.01, unit: 'Hz', explanation: r`$f = v/\lambda = 340/2 = 170$ Hz.` },
    ],
    summary: ['Variables stand for unknown or changing values; constants are fixed.', 'An equation is a balance: do the same thing to both sides.', 'ax + b = c is solved by x = (c − b)/a.'],
  },

  'equations-functions': {
    what: r`An **equation** says two expressions are equal, for example $2x + 1 = 7$. A **function** is a rule that turns each **input** into exactly **one output**. We write $f(x)$ ("f of x") for the output when the input is $x$.

For example $f(x) = x^2$ sends $3 \mapsto 9$ and $-3 \mapsto 9$. Different inputs may share an output, but one input can never give two different outputs.`,
    why: r`A signal **is** a function: it takes a time $t$ and gives a value, such as a voltage or air pressure. The Fourier transform is a function too: it takes a whole signal and returns its spectrum.`,
    analogy: r`A function is a **vending machine**: you press a button (the input) and exactly one item comes out (the output). A machine that sometimes gave crisps and sometimes chocolate for the same button would be broken. That would not be a function.`,
    visual: { text: r`Pick a family of functions, set its parameters, then move the input $x$. The machine on top shows input → output, and the dot shows that pair as a point on the graph.`, widget: { id: 'function-plotter', props: { initial: 'quadratic' } } },
    derivation: [
      { text: 'A function needs a rule, written with a placeholder variable.', tex: r`f(x) = 2x + 1` },
      { text: 'To evaluate it, replace every x with the input.', tex: r`f(3) = 2(3) + 1 = 7` },
      { text: 'Solving an **equation** runs the function backwards: which input gives output 7?', tex: r`2x + 1 = 7 \Rightarrow x = 3` },
      { text: 'Collecting every (input, output) pair gives the graph of the function.', tex: r`\{(x, f(x))\} = \{\dots,(0,1),(1,3),(2,5),(3,7),\dots\}` },
    ],
    formulas: [{ label: 'Function notation', tex: r`f : x \mapsto f(x)` }, { label: 'A signal is a function of time', tex: r`x(t) = A\sin(2\pi f t)` }],
    symbols: [
      { symbol: 'f', meaning: 'The name of the function (the rule).' },
      { symbol: 'x', meaning: 'The input (also called the argument or independent variable).' },
      { symbol: 'f(x)', meaning: 'The output for input x (the dependent variable).' },
      { symbol: r`\mapsto`, meaning: '"maps to": shows where an input is sent.' },
    ],
    example: {
      problem: r`For $g(t) = 3\cos(t) + 1$, find $g(0)$ and $g(\pi)$.`,
      steps: [
        { text: 'Substitute t = 0. cos(0) = 1.', tex: r`g(0) = 3\cos 0 + 1 = 3(1) + 1 = 4` },
        { text: 'Substitute t = π. cos(π) = −1.', tex: r`g(\pi) = 3\cos\pi + 1 = 3(-1) + 1 = -2` },
      ],
      answer: 'g(0) = 4 and g(π) = −2.',
    },
    experiment: {
      widget: { id: 'function-plotter', props: { initial: 'linear' } },
      tasks: ['With the linear family, change a. What does it do to the graph?', 'Switch to sine and move x. Find two different inputs that give the same output.', 'Try the logarithm with x ≤ 0. Why is the output "undefined"?'],
    },
    mistakes: ['Reading f(x) as "f times x". It means "f applied to x".', 'Thinking a function must have a formula. A table of measured values (like recorded audio) is a function too.', 'Allowing one input to have two outputs (for example the circle x² + y² = 1 is not a function of x).'],
    applications: ['An audio recording is a function from time to air pressure.', 'A photo is a function from (x, y) position to brightness.', 'A filter is a function from frequency to gain.', 'The Fourier transform is a function that maps signals to spectra.'],
    quiz: [
      { kind: 'numeric', prompt: r`If $f(x) = x^2 - 4x$, what is $f(5)$?`, answer: 5, tolerance: 0, explanation: r`$25 - 20 = 5$.` },
      { kind: 'mcq', prompt: 'Which statement describes a function?', options: ['Each output has exactly one input', 'Each input has exactly one output', 'Inputs and outputs are always numbers greater than zero', 'It must be a straight line'], answer: 1, explanation: 'A function assigns exactly one output to each input. Several inputs may share an output.' },
      { kind: 'mcq', prompt: 'A microphone recording can be thought of as a function. What is its input?', options: ['Loudness', 'Time', 'Frequency', 'Colour'], answer: 1, explanation: 'You give it a moment in time, and it gives back the pressure (or voltage) at that moment.' },
    ],
    summary: ['An equation states that two expressions are equal; solving finds the unknown.', 'A function maps each input to exactly one output.', 'Signals are functions of time; images are functions of position.'],
  },

  'coordinates-graphs': {
    what: r`A **coordinate system** labels every position with numbers. The **Cartesian plane** uses two perpendicular number lines: the horizontal $x$-axis and the vertical $y$-axis, crossing at the **origin** $(0,0)$. A point is written $(x, y)$: go $x$ across, then $y$ up.

The **polar** coordinate system describes the same point by its distance $r$ from the origin and its angle $\theta$ from the positive $x$-axis.

A **graph** of a function is the set of all points $(x, f(x))$: a picture of the rule.`,
    why: r`Every visualization in this course is a graph: waves plotted against time, spectra against frequency, complex numbers on a plane. Polar coordinates will become the language of rotation, and rotation is the key to Fourier analysis.`,
    analogy: r`Cartesian coordinates are **street directions** in a grid city: "3 blocks east, 2 blocks north". Polar coordinates are **radar directions**: "3.6 km away, bearing 34°". Both reach the same place.`,
    visual: { text: r`Drag the point. Turn on the polar view to see the same point as a distance and an angle. Then plot a function point by point and watch a smooth graph appear.`, widget: { id: 'coordinate-plane' } },
    derivation: [
      { text: 'A point in the plane is an ordered pair.', tex: r`P = (x, y)` },
      { text: 'Its distance from the origin follows from Pythagoras, since x and y are the legs of a right triangle.', tex: r`r = \sqrt{x^2 + y^2}` },
      { text: 'Its angle comes from the ratio of the legs.', tex: r`\theta = \operatorname{atan2}(y, x)` },
      { text: 'Going back from polar to Cartesian uses cosine and sine, which you will study soon.', tex: r`x = r\cos\theta,\qquad y = r\sin\theta` },
    ],
    formulas: [{ label: 'Distance from the origin', tex: r`r = \sqrt{x^2 + y^2}` }, { label: 'Polar to Cartesian', tex: r`(x, y) = (r\cos\theta,\ r\sin\theta)` }],
    symbols: [
      { symbol: '(x, y)', meaning: 'Cartesian coordinates: horizontal and vertical position.' },
      { symbol: 'r', meaning: 'Distance from the origin (radius).' },
      { symbol: r`\theta`, meaning: 'Angle measured anticlockwise from the positive x-axis.' },
      { symbol: r`\operatorname{atan2}`, meaning: 'The two-argument arctangent that gives the correct angle in all four quadrants.' },
    ],
    example: {
      problem: r`Find the polar coordinates of the point $(3, 4)$.`,
      steps: [
        { text: 'Distance using Pythagoras.', tex: r`r = \sqrt{3^2 + 4^2} = \sqrt{25} = 5` },
        { text: 'Angle (the point is in Quadrant I).', tex: r`\theta = \arctan(4/3) \approx 0.927\ \text{rad} \approx 53.1^\circ` },
      ],
      answer: r`$(r, \theta) \approx (5,\ 53.1^\circ)$.`,
    },
    experiment: {
      widget: { id: 'coordinate-plane' },
      tasks: ['Drag the point into each of the four quadrants. Which signs do x and y have in each?', 'Turn on polar view and place the point at (−2, 0). What is θ?', 'Plot all the table points. Notice the smooth curve between them: that is the graph.'],
    },
    mistakes: ['Swapping the order: (x, y) means across first, then up.', 'Using arctan(y/x) alone. It gives wrong angles in Quadrants II and III; use atan2.', 'Assuming a graph only shows the plotted points. The function is defined between them too.'],
    applications: ['Time-domain plots: x = time, y = signal value.', 'Spectrum plots: x = frequency, y = amplitude.', 'The complex plane: x = real part, y = imaginary part.', 'Image pixels are addressed by (x, y) coordinates.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is the distance from the origin to $(-6, 8)$?`, answer: 10, tolerance: 0.001, explanation: r`$\sqrt{36 + 64} = \sqrt{100} = 10$.` },
      { kind: 'mcq', prompt: 'In which quadrant is the point (−2, −5)?', options: ['I', 'II', 'III', 'IV'], answer: 2, explanation: 'Both coordinates are negative, so it is in Quadrant III (bottom left).' },
      { kind: 'mcq', prompt: r`The point $(r, \theta) = (2, 90^\circ)$ in Cartesian coordinates is…`, options: ['(2, 0)', '(0, 2)', '(−2, 0)', '(2, 2)'], answer: 1, explanation: r`$x = 2\cos 90^\circ = 0$, $y = 2\sin 90^\circ = 2$.` },
    ],
    summary: ['The Cartesian plane locates points with (x, y).', 'Polar coordinates use distance r and angle θ.', 'x = r cos θ, y = r sin θ link the two systems.', 'A graph is the set of points (x, f(x)).'],
  },

  'linear-nonlinear': {
    what: r`A **linear function** has a straight-line graph: $f(x) = ax + b$. The constant $a$ is the **slope** (how much $f$ rises per unit of $x$) and $b$ is the **intercept** (where the line crosses the $y$-axis).

Anything else, such as $x^2$, $2^x$, $\sin x$ or $\log x$, is **nonlinear**: the graph curves, and the rate of change itself changes.

There is a second, deeper meaning of "linear" that matters for systems: a system $L$ is linear if $L(\alpha x_1 + \beta x_2) = \alpha L(x_1) + \beta L(x_2)$. Scaling and adding inputs scales and adds the outputs.`,
    why: r`Fourier analysis is built on **linearity**: we split a signal into simple waves, process each wave separately, and add the results back. That only works for linear operations, such as the Fourier transform itself and ideal filters.`,
    analogy: r`A linear system is like a **fair shop**: buying 2 apples and 3 pears costs exactly 2 × (apple price) + 3 × (pear price). There are no bulk discounts and no surprises. A nonlinear shop has deals like "second item half price", and then the total is no longer a simple sum.`,
    visual: { text: r`Switch between families. The badge tells you whether each one is linear. Watch how a straight line keeps the same steepness everywhere, while curves bend.`, widget: { id: 'function-plotter', props: { families: ['linear', 'quadratic', 'cubic', 'exponential', 'sine', 'absolute'] } } },
    derivation: [
      { text: 'Take two points on a straight line.', tex: r`(x_1, y_1),\ (x_2, y_2)` },
      { text: 'The slope is rise over run, the same for any pair of points on a line.', tex: r`a = \frac{y_2 - y_1}{x_2 - x_1}` },
      { text: 'For a curve like x², the slope between points depends on where you look.', tex: r`\frac{(x+1)^2 - x^2}{1} = 2x + 1 \quad (\text{changes with } x)` },
      { text: 'Linearity of a system: scaling and adding commute with the system.', tex: r`L(\alpha x_1 + \beta x_2) = \alpha L(x_1) + \beta L(x_2)` },
    ],
    formulas: [{ label: 'Linear function', tex: r`f(x) = ax + b` }, { label: 'Slope from two points', tex: r`a = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}` }, { label: 'Linearity (superposition)', tex: r`L(\alpha x_1 + \beta x_2) = \alpha L(x_1) + \beta L(x_2)` }],
    symbols: [
      { symbol: 'a', meaning: 'Slope: change in output per unit change in input.' },
      { symbol: 'b', meaning: 'Intercept: output when x = 0.' },
      { symbol: r`\Delta`, meaning: '"Change in" (capital Greek delta).' },
      { symbol: 'L', meaning: 'A system or operation acting on signals.' },
      { symbol: r`\alpha, \beta`, meaning: 'Any constant scaling factors.' },
    ],
    example: {
      problem: r`Find the line through $(1, 3)$ and $(4, 9)$.`,
      steps: [
        { text: 'Slope.', tex: r`a = \frac{9 - 3}{4 - 1} = \frac{6}{3} = 2` },
        { text: 'Intercept: substitute one point into y = 2x + b.', tex: r`3 = 2(1) + b \Rightarrow b = 1` },
        { text: 'Check with the other point.', tex: r`2(4) + 1 = 9 \checkmark` },
      ],
      answer: r`$f(x) = 2x + 1$.`,
    },
    experiment: {
      widget: { id: 'function-plotter', props: { initial: 'linear', families: ['linear', 'quadratic', 'absolute'] } },
      tasks: ['Set a = 0. What kind of line do you get?', 'Make a negative. Which way does the line slope?', 'Compare the absolute-value function: it is made of two straight pieces, but is it linear overall?'],
    },
    mistakes: ['Calling y = 2x + 1 "linear" in the system sense. Strictly, it fails L(0) = 0 because of the +1; mathematicians call it *affine*.', 'Assuming a curve that looks straight when you zoom in is linear everywhere.', 'Forgetting that squaring a signal is nonlinear: (x₁ + x₂)² ≠ x₁² + x₂².'],
    applications: ['Amplifiers are designed to be linear so they do not distort sound.', 'Linear filters can be analysed one frequency at a time, which is the core idea of Fourier analysis.', 'Nonlinear effects (guitar distortion, clipping) create new frequencies called harmonics.', 'Ohm’s law V = IR is a linear relationship.'],
    quiz: [
      { kind: 'mcq', prompt: 'Which function is linear?', options: [r`$f(x) = x^2$`, r`$f(x) = 3x$`, r`$f(x) = \sin x$`, r`$f(x) = 2^x$`], answer: 1, explanation: r`$3x$ is a straight line through the origin and satisfies $L(\alpha x_1 + \beta x_2) = \alpha L(x_1) + \beta L(x_2)$.` },
      { kind: 'numeric', prompt: r`What is the slope of the line through $(0, -2)$ and $(5, 8)$?`, answer: 2, tolerance: 0.001, explanation: r`$(8 - (-2))/(5 - 0) = 10/5 = 2$.` },
      { kind: 'mcq', prompt: 'Why does Fourier analysis care about linearity?', options: ['Because linear graphs are easy to draw', 'Because a sum of inputs gives the sum of the individual outputs, so each frequency can be handled separately', 'Because all signals are straight lines', 'It does not'], answer: 1, explanation: 'Linearity (superposition) lets us split a signal into sine waves, treat each one alone and add the results.' },
    ],
    summary: ['Linear functions f(x) = ax + b have constant slope; nonlinear ones curve.', 'A linear system obeys superposition: L(αx₁ + βx₂) = αL(x₁) + βL(x₂).', 'Superposition is what makes Fourier analysis possible.'],
  },

  'angles-radians': {
    what: r`**Trigonometry** is the study of angles and the lengths they produce. An **angle** measures an amount of turning.

We can measure it in **degrees** (a full turn is $360^\circ$) or in **radians**. One radian is the angle at which the arc along a circle is exactly as long as the radius. A full turn has an arc of $2\pi r$, so a full turn is $2\pi$ radians.`,
    why: r`Radians are not just a different unit: they make the maths of waves clean. Formulas such as $\frac{d}{dx}\sin x = \cos x$ and $e^{i\theta} = \cos\theta + i\sin\theta$ are only true when $\theta$ is in radians. Every Fourier formula uses radians, which is why you see $2\pi$ everywhere.`,
    analogy: r`Imagine **wrapping a piece of string** as long as the radius around the edge of a wheel. The angle it covers is 1 radian. You can wrap a bit more than 6 such strings (6.283…) around a full wheel.`,
    visual: { text: r`Drag the radius or press play to wrap radius-length arcs around the circle. Pink dots mark each whole radian.`, widget: { id: 'angle-radian' } },
    derivation: [
      { text: 'Arc length is proportional to angle. A full turn gives the whole circumference.', tex: r`s_{\text{full}} = 2\pi r` },
      { text: 'Define the angle in radians as arc length divided by radius.', tex: r`\theta = \frac{s}{r}` },
      { text: 'So a full turn is 2π radians, which equals 360°.', tex: r`2\pi\ \text{rad} = 360^\circ \;\Rightarrow\; 1\ \text{rad} = \frac{180^\circ}{\pi} \approx 57.3^\circ` },
      { text: 'Conversions follow from that ratio.', tex: r`\theta_{\text{rad}} = \theta_{\text{deg}} \cdot \frac{\pi}{180}` },
    ],
    formulas: [{ label: 'Definition of the radian', tex: r`\theta = \frac{s}{r}` }, { label: 'Degrees ↔ radians', tex: r`\theta_{\text{rad}} = \frac{\pi}{180}\,\theta_{\text{deg}}` }, { label: 'Arc length', tex: r`s = r\theta` }],
    symbols: [
      { symbol: r`\theta`, meaning: 'Angle (Greek letter theta).' },
      { symbol: 's', meaning: 'Arc length along the circle.' },
      { symbol: 'r', meaning: 'Radius of the circle.' },
      { symbol: r`\pi`, meaning: 'Pi ≈ 3.14159, the ratio of circumference to diameter.' },
    ],
    example: {
      problem: r`Convert $45^\circ$ and $270^\circ$ to radians.`,
      steps: [
        { text: 'Multiply by π/180.', tex: r`45^\circ \cdot \frac{\pi}{180} = \frac{\pi}{4} \approx 0.785` },
        { text: 'Same for 270°.', tex: r`270^\circ \cdot \frac{\pi}{180} = \frac{3\pi}{2} \approx 4.712` },
      ],
      answer: r`$\pi/4$ and $3\pi/2$ radians.`,
    },
    experiment: {
      widget: { id: 'angle-radian' },
      tasks: ['Set the angle to exactly 1 radian. Compare the yellow arc with the radius: they are equal.', 'Change the radius. Does the angle in radians change if the angle stays the same? (No: θ = s/r.)', 'Find 180°. How many radians is it?'],
    },
    mistakes: ['Using degree mode on a calculator when a formula expects radians: sin(90) in radians is 0.894, not 1.', 'Thinking a radian depends on the size of the circle. It does not; it is a ratio.', 'Forgetting that 2π, not 2, is a full turn.'],
    applications: ['Angular frequency ω = 2πf is measured in radians per second.', 'The phase of a wave is an angle in radians.', 'Rotating machinery speeds are given in rad/s.', 'Every Fourier exponential e^{−i2πft} measures its angle in radians.'],
    quiz: [
      { kind: 'numeric', prompt: r`How many degrees is $\pi/3$ radians?`, answer: 60, tolerance: 0.01, unit: '°', explanation: r`$(\pi/3)\cdot(180/\pi) = 60^\circ$.` },
      { kind: 'numeric', prompt: 'A circle has radius 2 m. How long is the arc for an angle of 1.5 radians?', answer: 3, tolerance: 0.001, unit: 'm', explanation: r`$s = r\theta = 2 \times 1.5 = 3$ m.` },
      { kind: 'mcq', prompt: 'A full turn is…', options: ['π radians', '2π radians', '360 radians', '1 radian'], answer: 1, explanation: 'The circumference is 2πr, so the angle is 2πr / r = 2π.' },
    ],
    summary: ['A radian is the angle whose arc equals the radius: θ = s/r.', '360° = 2π rad, 180° = π rad.', 'Fourier formulas always use radians.'],
  },

  'unit-circle': {
    what: r`The **unit circle** is a circle of radius 1 centred at the origin. A point on it at angle $\theta$ has coordinates

$$(x, y) = (\cos\theta,\ \sin\theta)$$

That is the definition of **cosine** and **sine**: cosine is the horizontal position and sine is the vertical position of a point going round the unit circle. As the point turns, the two coordinates trace out the familiar wave shapes.`,
    why: r`Sine and cosine are the building blocks of Fourier analysis. Every signal will be written as a sum of them. Seeing them as **shadows of circular motion** is the intuition behind everything that follows, including complex exponentials, phase and frequency.`,
    analogy: r`Picture a **Ferris wheel** at night with a single light on one seat. A friend standing far to the side sees only the light’s height going up and down: that is sine. A friend looking from directly below sees it go left and right: that is cosine.`,
    visual: { text: r`Watch the point go round. The pink segment (its height) draws $\sin\theta$ and the cyan segment (its horizontal position) draws $\cos\theta$. Drag on the circle to choose your own angle.`, widget: { id: 'unit-circle' } },
    derivation: [
      { text: 'Put a point on the unit circle at angle θ. Drop a perpendicular to the x-axis to form a right triangle with hypotenuse 1.' },
      { text: 'In a right triangle, cosine = adjacent / hypotenuse and sine = opposite / hypotenuse. With hypotenuse 1:', tex: r`\cos\theta = \frac{x}{1} = x,\qquad \sin\theta = \frac{y}{1} = y` },
      { text: 'The point is on the unit circle, so Pythagoras gives the most important identity.', tex: r`\cos^2\theta + \sin^2\theta = 1` },
      { text: 'After a full turn the point is back where it started, so both functions repeat every 2π.', tex: r`\sin(\theta + 2\pi) = \sin\theta,\quad \cos(\theta + 2\pi) = \cos\theta` },
      { text: 'Cosine is sine shifted a quarter turn earlier.', tex: r`\cos\theta = \sin\!\left(\theta + \tfrac{\pi}{2}\right)` },
    ],
    formulas: [{ label: 'Definition', tex: r`(\cos\theta,\ \sin\theta) = \text{point on the unit circle at angle } \theta` }, { label: 'Pythagorean identity', tex: r`\sin^2\theta + \cos^2\theta = 1` }, { label: 'Periodicity', tex: r`\sin(\theta + 2\pi) = \sin\theta` }],
    symbols: [
      { symbol: r`\theta`, meaning: 'Angle in radians, measured anticlockwise from the positive x-axis.' },
      { symbol: r`\cos\theta`, meaning: 'Horizontal coordinate of the point (between −1 and 1).' },
      { symbol: r`\sin\theta`, meaning: 'Vertical coordinate of the point (between −1 and 1).' },
      { symbol: r`\sin^2\theta`, meaning: r`Shorthand for $(\sin\theta)^2$.` },
    ],
    example: {
      problem: r`Find $\sin$ and $\cos$ of $\theta = \pi/6$ ($30^\circ$) and check the identity.`,
      steps: [
        { text: 'A 30-60-90 triangle with hypotenuse 1 has short side 1/2 and long side √3/2.' },
        { text: 'The short side is opposite 30°, so it is the sine.', tex: r`\sin\tfrac{\pi}{6} = \tfrac12,\qquad \cos\tfrac{\pi}{6} = \tfrac{\sqrt3}{2} \approx 0.866` },
        { text: 'Check the identity.', tex: r`\left(\tfrac12\right)^2 + \left(\tfrac{\sqrt3}{2}\right)^2 = \tfrac14 + \tfrac34 = 1 \checkmark` },
      ],
      answer: r`$\sin(\pi/6) = 0.5$, $\cos(\pi/6) \approx 0.866$.`,
    },
    experiment: {
      widget: { id: 'unit-circle' },
      tasks: ['Pause and drag the point to θ = π/2. What are sin and cos? Explain why from the picture.', 'Find all angles where sin θ = cos θ.', 'Notice that the cos curve is the sin curve shifted left by π/2.'],
    },
    mistakes: ['Thinking sine and cosine can exceed 1 in size. On the unit circle they never do.', 'Mixing up which coordinate is which: cos ↔ x (horizontal), sin ↔ y (vertical).', 'Forgetting that angles keep going past 2π: the motion simply repeats.'],
    applications: ['Alternating current in the mains is a sine wave.', 'Pure musical tones are sine waves.', 'Pendulums and springs move sinusoidally.', 'Fourier analysis writes every signal as a sum of sines and cosines.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is $\cos(\pi)$?`, answer: -1, tolerance: 0.001, explanation: 'At θ = π the point is at (−1, 0): the far left of the circle.' },
      { kind: 'mcq', prompt: r`If $\sin\theta = 0.6$ and $\theta$ is in the first quadrant, what is $\cos\theta$?`, options: ['0.4', '0.6', '0.8', '1.6'], answer: 2, explanation: r`$\cos\theta = \sqrt{1 - 0.36} = \sqrt{0.64} = 0.8$.` },
      { kind: 'mcq', prompt: 'Over one full turn, how many times does sin θ equal zero (counting θ = 0 but not 2π)?', options: ['Once', 'Twice', 'Four times', 'Never'], answer: 1, explanation: 'At θ = 0 and θ = π the point is on the horizontal axis, where its height is zero.' },
    ],
    summary: ['On the unit circle, (cos θ, sin θ) is the point at angle θ.', 'sin² θ + cos² θ = 1.', 'Both repeat every 2π; cosine is sine shifted by π/2.', 'Sine and cosine are shadows of circular motion.'],
  },

  tangent: {
    what: r`The **tangent** of an angle is the ratio of sine to cosine:

$$\tan\theta = \frac{\sin\theta}{\cos\theta}$$

Geometrically it is the **slope** of the radius at angle $\theta$, and it is also the height where that radius, extended, meets the vertical line $x = 1$, which is why it is called the tangent. Whenever $\cos\theta = 0$ (at $\pm\pi/2$) the tangent is undefined and its graph shoots off to infinity.`,
    why: r`The tangent appears whenever you turn a ratio of two parts back into an angle. In Fourier analysis the **phase** of a frequency component with cosine part $a$ and sine part $b$ is found from $\tan\varphi = b/a$, computed safely with $\operatorname{atan2}$.`,
    analogy: r`Tangent is the **steepness of a ramp**. A ramp at 45° rises one metre per metre (tan = 1). As the angle approaches 90° the ramp becomes a wall, and its steepness grows without limit.`,
    visual: { text: r`Turn on the tangent. The yellow segment on the line $x=1$ is $\tan\theta$. Watch it explode as the angle nears $90^\circ$.`, widget: { id: 'unit-circle', props: { showTangent: true } } },
    derivation: [
      { text: 'The radius at angle θ goes from (0,0) to (cos θ, sin θ). Its slope is rise over run.', tex: r`\text{slope} = \frac{\sin\theta - 0}{\cos\theta - 0} = \tan\theta` },
      { text: 'Extend the radius to the line x = 1. Similar triangles give the height there.', tex: r`\frac{h}{1} = \frac{\sin\theta}{\cos\theta} \Rightarrow h = \tan\theta` },
      { text: 'When cos θ = 0 we would divide by zero, so tan is undefined at ±π/2.', tex: r`\tan\theta \to \pm\infty \text{ as } \theta \to \pm\tfrac{\pi}{2}` },
      { text: 'Tangent repeats every π (not 2π), because sine and cosine both flip sign after half a turn.', tex: r`\tan(\theta + \pi) = \frac{-\sin\theta}{-\cos\theta} = \tan\theta` },
    ],
    formulas: [{ label: 'Definition', tex: r`\tan\theta = \frac{\sin\theta}{\cos\theta}` }, { label: 'Inverse (angle from a ratio)', tex: r`\theta = \operatorname{atan2}(y, x)` }],
    symbols: [
      { symbol: r`\tan\theta`, meaning: 'Tangent of θ: sine divided by cosine, the slope of the radius.' },
      { symbol: r`\arctan`, meaning: 'Inverse tangent: returns an angle in (−π/2, π/2).' },
      { symbol: r`\operatorname{atan2}(y,x)`, meaning: 'Quadrant-aware inverse tangent: returns the full angle in (−π, π].' },
    ],
    example: {
      problem: r`A frequency component is $3\cos t + 3\sin t$. Write it as $A\cos(t - \varphi)$.`,
      steps: [
        { text: 'Amplitude from Pythagoras.', tex: r`A = \sqrt{3^2 + 3^2} = 3\sqrt2 \approx 4.243` },
        { text: 'Phase from the tangent.', tex: r`\tan\varphi = \frac{3}{3} = 1 \Rightarrow \varphi = \frac{\pi}{4}` },
        { text: 'Check by expanding.', tex: r`3\sqrt2\cos(t - \tfrac{\pi}{4}) = 3\sqrt2\left(\tfrac{\cos t}{\sqrt2} + \tfrac{\sin t}{\sqrt2}\right) = 3\cos t + 3\sin t\ \checkmark` },
      ],
      answer: r`$3\sqrt2\cos(t - \pi/4)$.`,
    },
    experiment: { widget: { id: 'unit-circle', props: { showTangent: true } }, tasks: ['Find the angle where tan θ = 1.', 'Approach 90° slowly. What happens to the readout?', 'Compare tan at θ and θ + π. Why are they equal?'] },
    mistakes: ['Using arctan(b/a) when a < 0: the angle is off by π. Use atan2(b, a).', 'Expecting tan to be bounded like sin and cos. It is unbounded.', 'Forgetting tan has period π, not 2π.'],
    applications: ['Computing the phase of a Fourier coefficient: φ = atan2(Im, Re).', 'Slopes of roads, roofs and ramps.', 'Navigation and surveying (bearings and heights).', 'Phase response plots of filters.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is $\tan(\pi/4)$?`, answer: 1, tolerance: 0.001, explanation: r`$\sin(\pi/4) = \cos(\pi/4)$, so their ratio is 1.` },
      { kind: 'mcq', prompt: 'Where is tan θ undefined?', options: ['θ = 0', 'θ = π/2', 'θ = π', 'θ = π/4'], answer: 1, explanation: 'At π/2, cos θ = 0 and we would divide by zero.' },
      { kind: 'mcq', prompt: r`A spectrum value is $-1 + 0i$. Its phase is…`, options: ['0', 'π/2', 'π', '−π/2'], answer: 2, explanation: r`It points along the negative real axis: $\operatorname{atan2}(0, -1) = \pi$. Plain $\arctan(0/{-1}) = 0$ would be wrong.` },
    ],
    summary: ['tan θ = sin θ / cos θ = slope of the radius.', 'Undefined at ±π/2; period π.', 'atan2 turns a (cos part, sin part) pair into a phase angle.'],
  },

  'amp-freq-phase': {
    what: r`Every sine wave is described by three numbers:

- **Amplitude** $A$: how tall the wave is (the peak value).
- **Frequency** $f$: how many full cycles happen each second, measured in **hertz** (Hz). Its reciprocal $T = 1/f$ is the **period**.
- **Phase** $\varphi$: where in its cycle the wave starts, as an angle.

Together:
$$y(t) = A\sin(2\pi f t + \varphi)$$`,
    why: r`The output of a Fourier analysis is exactly these three numbers for every frequency: how much of each frequency is present (amplitude) and how it is shifted (phase). If you understand these dials, you understand what a spectrum tells you.`,
    analogy: r`On a **swing**: amplitude is how high you go, frequency is how many swings per second, and phase is where you are in the swing when the stopwatch starts, at the top, the bottom or halfway.`,
    visual: { text: r`Move the three sliders and watch the moving wave. The dashed curve is a reference $\sin(2\pi t)$ so you can see each change. The shaded band is one period.`, widget: { id: 'wave-params' } },
    derivation: [
      { text: 'Start from the unit-circle sine: one cycle every 2π radians.', tex: r`\sin\theta` },
      { text: 'To make f cycles per second, the angle must grow by 2π·f each second.', tex: r`\theta = 2\pi f t` },
      { text: 'Shift the starting angle by φ.', tex: r`\theta = 2\pi f t + \varphi` },
      { text: 'Scale the height by A.', tex: r`y(t) = A\sin(2\pi f t + \varphi)` },
      { text: 'Writing ω = 2πf (angular frequency, in rad/s) gives a compact form.', tex: r`y(t) = A\sin(\omega t + \varphi)` },
    ],
    formulas: [{ label: 'Sinusoid', tex: r`y(t) = A\sin(2\pi f t + \varphi)` }, { label: 'Period and angular frequency', tex: r`T = \frac{1}{f},\qquad \omega = 2\pi f` }, { label: 'Phase as a time shift', tex: r`\Delta t = -\frac{\varphi}{2\pi f}` }],
    symbols: [
      { symbol: 'A', meaning: 'Amplitude: peak height of the wave.' },
      { symbol: 'f', meaning: 'Frequency in hertz (cycles per second).' },
      { symbol: 'T', meaning: 'Period: duration of one cycle, in seconds.' },
      { symbol: r`\varphi`, meaning: 'Phase: starting angle in radians (phi).' },
      { symbol: r`\omega`, meaning: 'Angular frequency in radians per second (omega).' },
      { symbol: 't', meaning: 'Time in seconds.' },
    ],
    example: {
      problem: r`For $y(t) = 3\sin(2\pi\cdot 5t + \pi/2)$, find amplitude, frequency, period and the value at $t = 0$.`,
      steps: [
        { text: 'Read the amplitude and frequency directly from the formula.', tex: r`A = 3,\quad f = 5\ \text{Hz}` },
        { text: 'Period is the reciprocal of frequency.', tex: r`T = 1/5 = 0.2\ \text{s}` },
        { text: 'At t = 0 the angle is just the phase.', tex: r`y(0) = 3\sin(\pi/2) = 3` },
      ],
      answer: 'A = 3, f = 5 Hz, T = 0.2 s, y(0) = 3 (the wave starts at a peak, like a cosine).',
    },
    experiment: { widget: { id: 'wave-params' }, tasks: ['Double the frequency. What happens to the period band?', 'Set φ = π/2. Which familiar wave do you get?', 'Set φ = π. How does your wave compare with the reference?'] },
    mistakes: ['Confusing frequency (cycles per second) with angular frequency ω (radians per second): ω = 2πf.', 'Thinking a positive phase moves the wave right. It moves it **left** (earlier in time).', 'Mixing peak amplitude with peak-to-peak height, which is 2A.'],
    applications: ['Musical pitch is frequency: A4 = 440 Hz.', 'Loudness relates to amplitude.', 'Noise-cancelling headphones rely on phase (a 180° shift cancels sound).', 'Fourier spectra report amplitude and phase for every frequency.'],
    quiz: [
      { kind: 'numeric', prompt: 'A wave completes 25 cycles in 0.5 s. What is its frequency?', answer: 50, tolerance: 0.01, unit: 'Hz', explanation: '25 cycles / 0.5 s = 50 cycles per second.' },
      { kind: 'numeric', prompt: r`What is the period of a $2\ \text{kHz}$ tone, in milliseconds?`, answer: 0.5, tolerance: 0.001, unit: 'ms', explanation: r`$T = 1/2000 = 0.0005$ s = 0.5 ms.` },
      { kind: 'mcq', prompt: r`$\sin(2\pi t + \pi)$ compared with $\sin(2\pi t)$ is…`, options: ['twice as fast', 'twice as tall', 'flipped upside down', 'identical'], answer: 2, explanation: r`A phase of π (180°) gives $\sin(x + \pi) = -\sin x$: an inverted copy.` },
    ],
    summary: ['A sinusoid is fully described by amplitude, frequency and phase.', 'T = 1/f and ω = 2πf.', 'Phase is a shift: positive φ moves the wave earlier.'],
  },

  'periodic-functions': {
    what: r`A function is **periodic** if it repeats exactly after some fixed shift $T > 0$:

$$f(t + T) = f(t)\quad\text{for every } t$$

The smallest such $T$ is the **fundamental period**. Sine, cosine, square waves and a steady heartbeat are periodic. A single clap, a decaying bell or a parabola are **non-periodic**: no shift ever makes them line up with themselves again.`,
    why: r`This is the dividing line of Fourier analysis. Periodic functions are described by a **Fourier series** (a list of separate harmonics). Non-periodic functions need the **Fourier transform** (a continuous spectrum). Knowing which one you have tells you which tool to use.`,
    analogy: r`A periodic function is **wallpaper**: cut out one tile and you can repeat it forever. A non-periodic function is a **painting**: no piece of it repeats to make the whole.`,
    visual: { text: r`Slide a copy of the graph. When it lines up perfectly, you have found a period. Try the sum and the irrational mix: one has a period, the other never repeats exactly.`, widget: { id: 'periodic-test' } },
    derivation: [
      { text: 'A sine wave of frequency f returns to the same value after one period.', tex: r`\sin(2\pi f(t + \tfrac1f)) = \sin(2\pi f t + 2\pi) = \sin(2\pi f t)` },
      { text: 'For a sum of two sines, both must complete whole numbers of cycles in T.', tex: r`f_1 T = m,\quad f_2 T = n\quad (m, n \text{ whole numbers})` },
      { text: 'This is possible only if the frequency ratio is rational.', tex: r`\frac{f_1}{f_2} = \frac{m}{n}` },
      { text: 'Example: 1 Hz + 1.5 Hz. The ratio is 2/3, so T = 2 s works.', tex: r`1 \cdot 2 = 2,\quad 1.5 \cdot 2 = 3\ \checkmark` },
      { text: 'With 1 Hz + √2 Hz the ratio is irrational, so no T exists. The sum is not periodic, even though each part is.' },
    ],
    formulas: [{ label: 'Periodicity', tex: r`f(t + T) = f(t)\ \ \forall t` }, { label: 'Fundamental frequency', tex: r`f_0 = \frac{1}{T}` }],
    symbols: [
      { symbol: 'T', meaning: 'Period: the repeat length.' },
      { symbol: r`\forall`, meaning: '"for all".' },
      { symbol: r`f_0`, meaning: 'Fundamental frequency: how many repeats per second.' },
    ],
    example: {
      problem: r`Find the period of $\sin(2\pi\cdot 4t) + \sin(2\pi\cdot 6t)$.`,
      steps: [
        { text: 'Individual periods: 1/4 s and 1/6 s.' },
        { text: 'We need T to be a whole number of each period: the least common multiple.', tex: r`T = \operatorname{lcm}\left(\tfrac14, \tfrac16\right) = \tfrac12\ \text{s}` },
        { text: 'Equivalently, the fundamental frequency is the greatest common divisor of 4 and 6 Hz.', tex: r`f_0 = \gcd(4, 6) = 2\ \text{Hz} \Rightarrow T = 0.5\ \text{s}` },
      ],
      answer: 'T = 0.5 s (fundamental 2 Hz; the components are its 2nd and 3rd harmonics).',
    },
    experiment: { widget: { id: 'periodic-test' }, tasks: ['For "sin", find the smallest period. Are 2 and 3 also periods?', 'For "sum", find the period. Is it the period of either part?', 'For "irrational mix", try hard to make it line up. Why can you not?'] },
    mistakes: ['Assuming a sum of periodic functions is always periodic.', 'Confusing "any period" with "the fundamental period": if T works, so do 2T, 3T, …', 'Calling a decaying oscillation periodic: its shape repeats but its size does not.'],
    applications: ['Mains electricity (50/60 Hz) is periodic.', 'Musical notes held steadily are periodic and have harmonics.', 'Clock signals in computers are periodic square waves.', 'Speech and music overall are non-periodic, and need the Fourier transform or STFT.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is the fundamental period of $\cos(4\pi t)$?`, answer: 0.5, tolerance: 0.001, unit: 's', explanation: r`$4\pi t = 2\pi(2)t$, so f = 2 Hz and T = 0.5 s.` },
      { kind: 'mcq', prompt: 'Which of these is periodic?', options: [r`$e^{-t}$`, r`$t^2$`, r`$\sin(3t) + \cos(6t)$`, r`$\sin(t) + \sin(\pi t)$`], answer: 2, explanation: r`3 and 6 have a rational ratio. In the last option the ratio of 1 to π is irrational.` },
      { kind: 'mcq', prompt: 'Which tool describes a periodic signal as separate harmonics?', options: ['Fourier series', 'Laplace transform', 'Derivative', 'Logarithm'], answer: 0, explanation: 'Periodic signals have a Fourier series: a discrete list of harmonic frequencies.' },
    ],
    summary: ['Periodic: f(t + T) = f(t) for all t.', 'A sum of sinusoids is periodic only when the frequency ratios are rational.', 'Periodic → Fourier series; non-periodic → Fourier transform.'],
  },

  'complex-numbers': {
    what: r`A **complex number** has two parts: $z = a + bi$, where $a$ is the **real part**, $b$ is the **imaginary part**, and $i$ is a new number with $i^2 = -1$.

The best way to picture $z$ is as a **point or arrow in a plane**: $a$ across, $b$ up. This is the **complex plane**. An arrow has a length $|z| = \sqrt{a^2 + b^2}$ (the **magnitude**) and a direction $\arg z$ (the **angle**).

The magic: **multiplying two complex numbers multiplies their lengths and adds their angles.** Multiplication is rotation.`,
    why: r`A Fourier coefficient must record two facts about each frequency: how strong it is and how shifted (phase). A complex number holds both, as its length and its angle. Because multiplying by a complex number rotates, complex numbers describe spinning motion perfectly, and Fourier analysis is all about spinning.`,
    analogy: r`A complex number is a **GPS instruction** with two parts: "go 3 east and 2 north". Multiplying by $i$ is like telling everyone to **turn left 90°**: east becomes north, north becomes west.`,
    visual: { text: r`Drag the arrows. Try **Multiply**: the result’s length is the product of the lengths and its angle is the sum of the angles.`, widget: { id: 'complex-plane' } },
    derivation: [
      { text: 'Define i by its key property.', tex: r`i^2 = -1` },
      { text: 'Add complex numbers part by part, like arrows tip to tail.', tex: r`(a + bi) + (c + di) = (a + c) + (b + d)i` },
      { text: 'Multiply using the distributive law and i² = −1.', tex: r`(a + bi)(c + di) = (ac - bd) + (ad + bc)i` },
      { text: 'Write each number in polar form with length r and angle θ.', tex: r`z = r(\cos\theta + i\sin\theta)` },
      { text: 'Multiplying polar forms (using the angle-sum identities) multiplies lengths and adds angles.', tex: r`z_1 z_2 = r_1 r_2\big(\cos(\theta_1 + \theta_2) + i\sin(\theta_1 + \theta_2)\big)` },
      { text: 'The conjugate flips the sign of the imaginary part (a mirror image), and z·z̄ is the squared length.', tex: r`\bar z = a - bi,\qquad z\bar z = a^2 + b^2 = |z|^2` },
    ],
    formulas: [{ label: 'Rectangular form', tex: r`z = a + bi` }, { label: 'Magnitude and angle', tex: r`|z| = \sqrt{a^2 + b^2},\qquad \arg z = \operatorname{atan2}(b, a)` }, { label: 'Multiplication rule', tex: r`|z_1 z_2| = |z_1||z_2|,\qquad \arg(z_1 z_2) = \arg z_1 + \arg z_2` }],
    symbols: [
      { symbol: 'i', meaning: 'The imaginary unit, defined by i² = −1. (Engineers often write j.)' },
      { symbol: r`\operatorname{Re} z`, meaning: 'Real part a: horizontal coordinate.' },
      { symbol: r`\operatorname{Im} z`, meaning: 'Imaginary part b: vertical coordinate (a real number!).' },
      { symbol: '|z|', meaning: 'Magnitude (modulus): length of the arrow.' },
      { symbol: r`\arg z`, meaning: 'Argument: angle of the arrow.' },
      { symbol: r`\bar z`, meaning: 'Complex conjugate: mirror image across the real axis.' },
    ],
    example: {
      problem: r`Compute $(2 + i)(1 + 3i)$ and check the length rule.`,
      steps: [
        { text: 'Expand.', tex: r`(2 + i)(1 + 3i) = 2 + 6i + i + 3i^2` },
        { text: 'Use i² = −1.', tex: r`= 2 + 7i - 3 = -1 + 7i` },
        { text: 'Lengths: |2 + i| = √5, |1 + 3i| = √10.', tex: r`\sqrt5\cdot\sqrt{10} = \sqrt{50} \approx 7.071` },
        { text: 'Length of the result.', tex: r`|-1 + 7i| = \sqrt{1 + 49} = \sqrt{50}\ \checkmark` },
      ],
      answer: r`$-1 + 7i$, with length $\sqrt{50}$ as predicted.`,
    },
    experiment: { widget: { id: 'complex-plane', props: { initialOp: 'multiply' } }, tasks: ['Set z₂ = i (0, 1). What does multiplying by i do to z₁?', 'Set z₂ on the unit circle. Does the length of z₁ change? (No: length 1 means pure rotation.)', 'Switch to Add and verify the parallelogram rule.'] },
    mistakes: ['Thinking imaginary numbers are "not real" or useless. They are an extra direction, as concrete as north.', 'Saying the imaginary part of 3 + 4i is 4i. It is 4.', 'Adding magnitudes when adding complex numbers: |z₁ + z₂| ≤ |z₁| + |z₂|, with equality only when they point the same way.'],
    applications: ['Every DFT/FFT output value is a complex number (magnitude = strength, angle = phase).', 'AC circuit analysis uses complex impedance.', 'Wi-Fi and 4G/5G transmit data as complex symbols (QAM constellations).', 'Rotations in 2-D graphics.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is $|3 - 4i|$?`, answer: 5, tolerance: 0.001, explanation: r`$\sqrt{9 + 16} = 5$.` },
      { kind: 'mcq', prompt: r`Multiplying a complex number by $i$…`, options: ['doubles its length', 'rotates it by 90° anticlockwise', 'reflects it across the real axis', 'makes it real'], answer: 1, explanation: r`$i$ has length 1 and angle 90°, so it rotates by 90° without changing length.` },
      { kind: 'mcq', prompt: r`$(1 + i)^2 = $`, options: ['2', '2i', '0', '1 + i²'], answer: 1, explanation: r`$1 + 2i + i^2 = 1 + 2i - 1 = 2i$. In polar form: length √2 squared is 2, angle 45° doubled is 90°.` },
    ],
    summary: ['z = a + bi is an arrow in the complex plane.', 'Magnitude |z| and angle arg z describe it in polar form.', 'Multiplication multiplies lengths and adds angles: it rotates.', 'Fourier coefficients are complex: length = amplitude, angle = phase.'],
  },

  'exponents-logs': {
    what: r`An **exponent** says how many times to multiply a number by itself: $2^3 = 2\cdot2\cdot2 = 8$. The rules extend this to zero, negative and fractional powers, and **exponential functions** such as $2^x$ or $e^x$ grow (or decay) faster and faster.

A **logarithm** undoes an exponent: $\log_2 8 = 3$ because $2^3 = 8$. It answers "what power do I need?". The special number $e \approx 2.71828$ gives the **natural logarithm** $\ln x = \log_e x$.`,
    why: r`Three reasons. (1) **Decibels**: spectra are almost always plotted in dB, a logarithmic scale, because sound and signal strengths span huge ranges. (2) The FFT’s speed is $N\log_2 N$: logarithms count how many times you can halve a problem. (3) The exponential $e^{i\theta}$ is the heart of Euler’s formula and every Fourier transform.`,
    analogy: r`Exponents are **folding paper**: each fold doubles the thickness, so 10 folds give $2^{10} = 1024$ layers. The logarithm asks the reverse: "how many folds to get 1024 layers?" The answer is $\log_2 1024 = 10$.`,
    visual: { text: r`Compare exponential and logarithm graphs. They are mirror images of each other across the line $y = x$.`, widget: { id: 'function-plotter', props: { families: ['exponential', 'logarithm', 'linear'], initial: 'exponential' } } },
    derivation: [
      { text: 'Multiplying powers of the same base adds exponents.', tex: r`a^m \cdot a^n = a^{m+n}` },
      { text: 'Hence a⁰ = 1 and negative exponents are reciprocals.', tex: r`a^0 = 1,\qquad a^{-n} = \frac{1}{a^n}` },
      { text: 'The logarithm is the inverse of the exponential.', tex: r`y = a^x \iff x = \log_a y` },
      { text: 'Because exponents add when numbers multiply, logs turn multiplication into addition.', tex: r`\log(xy) = \log x + \log y` },
      { text: 'Decibels use this: a ratio of amplitudes becomes a difference in dB.', tex: r`L_{\text{dB}} = 20\log_{10}\frac{A}{A_{\text{ref}}}` },
    ],
    formulas: [{ label: 'Exponent rules', tex: r`a^m a^n = a^{m+n},\quad (a^m)^n = a^{mn}` }, { label: 'Logarithm definition', tex: r`\log_a y = x \iff a^x = y` }, { label: 'Decibels (amplitude)', tex: r`\text{dB} = 20\log_{10}(A/A_{\text{ref}})` }],
    symbols: [
      { symbol: 'a', meaning: 'Base (a positive number other than 1).' },
      { symbol: 'e', meaning: "Euler's number ≈ 2.71828, the natural base." },
      { symbol: r`\ln`, meaning: 'Natural logarithm, base e.' },
      { symbol: r`\log_{10}`, meaning: 'Common logarithm, base 10 (used for decibels).' },
      { symbol: 'dB', meaning: 'Decibel: a logarithmic measure of ratio.' },
    ],
    example: {
      problem: r`A frequency peak has amplitude 0.01 relative to the largest peak. How many dB below the peak is it?`,
      steps: [
        { text: 'Apply the amplitude decibel formula.', tex: r`20\log_{10}(0.01)` },
        { text: '0.01 = 10⁻², so the log is −2.', tex: r`= 20\times(-2) = -40\ \text{dB}` },
      ],
      answer: '−40 dB (one hundredth of the amplitude).',
    },
    experiment: { widget: { id: 'function-plotter', props: { families: ['exponential', 'logarithm'], initial: 'logarithm' } }, tasks: ['With base 2, find x where log₂(x) = 3.', 'Make the exponential base less than 1. What happens? (Decay.)', 'Why is log(0) undefined? Try approaching x = 0.'] },
    mistakes: ['Thinking log(x + y) = log x + log y. The rule is for products: log(xy) = log x + log y.', 'Using 10·log₁₀ for amplitude ratios. Use 20·log₁₀ for amplitudes and 10·log₁₀ for powers.', 'Taking the logarithm of zero or a negative number.'],
    applications: ['Spectrum plots in dB (audio analysers, radio receivers).', 'The FFT needs N log₂N operations.', 'Exponential decay of sound in a room or of a capacitor charging.', 'Musical octaves are a log₂ scale of frequency.'],
    quiz: [
      { kind: 'numeric', prompt: r`What is $\log_2 64$?`, answer: 6, tolerance: 0, explanation: r`$2^6 = 64$.` },
      { kind: 'numeric', prompt: 'An amplitude ratio of 10 is how many decibels?', answer: 20, tolerance: 0.01, unit: 'dB', explanation: r`$20\log_{10}10 = 20$ dB.` },
      { kind: 'mcq', prompt: r`$e^0 = $`, options: ['0', '1', 'e', 'undefined'], answer: 1, explanation: 'Any nonzero base to the power 0 equals 1.' },
    ],
    summary: ['Exponents count repeated multiplication; logs undo them.', 'Logs turn products into sums, which is how decibels work.', 'e ≈ 2.718 is the natural base; e^{iθ} is next.'],
  },

  'euler-formula': {
    what: r`**Euler’s formula** connects the exponential function with trigonometry:

$$e^{i\theta} = \cos\theta + i\sin\theta$$

In pictures: $e^{i\theta}$ is the point on the **unit circle** at angle $\theta$. As $\theta$ increases, $e^{i\theta}$ spins round the circle. With $\theta = 2\pi f t$, the arrow $e^{i2\pi f t}$ spins $f$ times per second: a **phasor**.

Setting $\theta = \pi$ gives the famous identity $e^{i\pi} + 1 = 0$.`,
    why: r`This one formula is the engine of Fourier analysis. Instead of juggling separate sines and cosines, we use a single spinning arrow $e^{i\omega t}$. Multiplying by $e^{-i\omega t}$ "unspins" a signal, which is exactly what the Fourier transform does to measure each frequency.`,
    analogy: r`$e^{i\theta}$ is a **clock hand of length 1** that you can set to any angle. Cosine is where its shadow falls on the floor; sine is where its shadow falls on the wall. Let time run and the hand spins at a steady rate.`,
    visual: { text: r`Three views of the same idea. **Circle**: the point $e^{i\theta}$ with its cosine and sine parts. **Power series**: arrows $(i\theta)^n/n!$, each turned 90° from the last, spiral in onto the circle. **3-D helix**: spin while time moves forward, and the shadows are cosine and sine waves.`, widget: { id: 'euler-helix' } },
    derivation: [
      { text: 'The exponential has a power series (an infinite sum).', tex: r`e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \frac{x^4}{4!} + \cdots` },
      { text: 'Substitute x = iθ. Powers of i cycle: i, −1, −i, 1, …', tex: r`e^{i\theta} = 1 + i\theta - \frac{\theta^2}{2!} - i\frac{\theta^3}{3!} + \frac{\theta^4}{4!} + \cdots` },
      { text: 'Group the real terms and the imaginary terms.', tex: r`= \Big(1 - \frac{\theta^2}{2!} + \frac{\theta^4}{4!} - \cdots\Big) + i\Big(\theta - \frac{\theta^3}{3!} + \cdots\Big)` },
      { text: 'Those two brackets are exactly the power series of cosine and sine.', tex: r`e^{i\theta} = \cos\theta + i\sin\theta` },
      { text: 'Adding and subtracting with e^{−iθ} expresses cos and sin through exponentials, a trick used constantly in Fourier analysis.', tex: r`\cos\theta = \frac{e^{i\theta} + e^{-i\theta}}{2},\qquad \sin\theta = \frac{e^{i\theta} - e^{-i\theta}}{2i}` },
    ],
    formulas: [{ label: "Euler's formula", tex: r`e^{i\theta} = \cos\theta + i\sin\theta` }, { label: 'Polar form of any complex number', tex: r`z = r e^{i\theta}` }, { label: 'A spinning phasor', tex: r`e^{i 2\pi f t}\ \text{turns } f \text{ times per second}` }],
    symbols: [
      { symbol: 'e', meaning: "Euler's number ≈ 2.71828." },
      { symbol: 'i', meaning: 'Imaginary unit, i² = −1.' },
      { symbol: r`\theta`, meaning: 'Angle in radians.' },
      { symbol: r`re^{i\theta}`, meaning: 'Complex number of length r and angle θ.' },
      { symbol: 'n!', meaning: 'n factorial: 1·2·3·…·n.' },
    ],
    example: {
      problem: r`Evaluate $e^{i\pi/2}$ and $2e^{i\pi/3}$.`,
      steps: [
        { text: 'Apply Euler with θ = π/2.', tex: r`e^{i\pi/2} = \cos\tfrac{\pi}{2} + i\sin\tfrac{\pi}{2} = 0 + i = i` },
        { text: 'For length 2, angle π/3 (60°).', tex: r`2e^{i\pi/3} = 2\left(\tfrac12 + i\tfrac{\sqrt3}{2}\right) = 1 + \sqrt3\, i` },
      ],
      answer: r`$e^{i\pi/2} = i$ and $2e^{i\pi/3} = 1 + 1.732i$.`,
    },
    experiment: { widget: { id: 'euler-helix', props: { initialMode: 'series' } }, tasks: ['Set θ = π and increase the number of terms. Where does the spiral land? (At −1: e^{iπ} = −1.)', 'With few terms the spiral misses the circle. How many terms until it is close for θ = 2π?', 'Open the 3-D helix and rotate it until you see a circle; then until you see a sine wave.'] },
    mistakes: ['Treating e^{iθ} as "e to a strange power" with no meaning. It is simply a point on the unit circle.', 'Forgetting that |e^{iθ}| = 1 for every real θ.', 'Mixing up the sign: e^{−iθ} spins clockwise.'],
    applications: ['The Fourier transform kernel e^{−i2πft}.', 'Phasors in AC circuit analysis.', 'Rotations in signal processing (frequency shifting, I/Q modulation).', 'Quantum mechanics wavefunctions.'],
    quiz: [
      { kind: 'mcq', prompt: r`What is $e^{i\pi}$?`, options: ['1', '−1', 'i', '0'], answer: 1, explanation: r`$\cos\pi + i\sin\pi = -1 + 0i$.` },
      { kind: 'mcq', prompt: r`How many times per second does $e^{i2\pi\cdot 3t}$ go round the unit circle?`, options: ['1', '2π', '3', '6π'], answer: 2, explanation: r`The angle grows by $2\pi\cdot 3$ each second, which is 3 full turns.` },
      { kind: 'numeric', prompt: r`What is the real part of $4e^{i\pi/3}$?`, answer: 2, tolerance: 0.001, explanation: r`$4\cos(\pi/3) = 4 \times 0.5 = 2$.` },
    ],
    summary: ['e^{iθ} = cos θ + i sin θ: a point on the unit circle.', 'e^{i2πft} is an arrow spinning f times per second.', 'cos and sin can be written with e^{±iθ}.', 'This is the language of every Fourier transform.'],
  },

  limits: {
    what: r`**Calculus** is the mathematics of **change** (derivatives) and **accumulation** (integrals). Both rest on one idea: the **limit**.

A limit asks what value $f(x)$ approaches as $x$ gets closer and closer to some point $a$, without needing $x$ to actually reach $a$:

$$\lim_{x\to a} f(x) = L$$

Limits let us talk sensibly about things like $0/0$ and infinite sums.`,
    why: r`Derivatives and integrals are both defined as limits. Fourier series are infinite sums, and asking whether they **converge** is a limit question. The Fourier transform itself arises as the limit of a Fourier series whose period grows to infinity.`,
    analogy: r`Walking **halfway to a wall**, then halfway again, and again: you never touch it, but your position clearly approaches the wall. The wall is the limit.`,
    visual: { text: r`Shrink $h$ and watch values on both sides squeeze towards the limit, even where the formula itself breaks down (the hollow dot).`, widget: { id: 'limit-explorer' } },
    derivation: [
      { text: r`At $x = 1$, $\frac{x^2-1}{x-1}$ gives 0/0, which is undefined.`, tex: r`\frac{1^2 - 1}{1 - 1} = \frac{0}{0}` },
      { text: 'For x ≠ 1, factor the numerator.', tex: r`\frac{x^2 - 1}{x - 1} = \frac{(x-1)(x+1)}{x-1} = x + 1` },
      { text: 'Now let x approach 1.', tex: r`\lim_{x\to1}\frac{x^2-1}{x-1} = \lim_{x\to1}(x+1) = 2` },
      { text: r`A famous limit used in Fourier analysis (the sinc function) cannot be factored, but the squeeze picture shows it equals 1.`, tex: r`\lim_{x\to0}\frac{\sin x}{x} = 1` },
    ],
    formulas: [{ label: 'Limit notation', tex: r`\lim_{x\to a} f(x) = L` }, { label: 'Important limits', tex: r`\lim_{x\to0}\frac{\sin x}{x} = 1,\qquad \lim_{n\to\infty}\left(1 + \tfrac1n\right)^n = e` }],
    symbols: [
      { symbol: r`\lim`, meaning: 'Limit: the value approached.' },
      { symbol: r`x\to a`, meaning: 'x approaches a (from both sides unless stated).' },
      { symbol: r`\infty`, meaning: 'Infinity: grows without bound.' },
      { symbol: 'h', meaning: 'A small distance from the point, shrinking towards zero.' },
    ],
    example: {
      problem: r`Find $\lim_{x\to 3}\frac{x^2 - 9}{x - 3}$.`,
      steps: [
        { text: 'Direct substitution gives 0/0, so simplify first.', tex: r`\frac{x^2-9}{x-3} = \frac{(x-3)(x+3)}{x-3} = x + 3` },
        { text: 'Now substitute.', tex: r`\lim_{x\to3}(x+3) = 6` },
      ],
      answer: '6',
    },
    experiment: { widget: { id: 'limit-explorer' }, tasks: ['With sin x / x, make h as small as possible. How many correct digits of 1 do you get?', 'Switch to (1 + 1/n)ⁿ. How large must n be to get 2.718?', 'Why is the value at the hole itself undefined, even though the limit exists?'] },
    mistakes: ['Thinking the limit is the value of the function at the point. They can differ, or the function may be undefined there.', 'Concluding 0/0 = 0 or 0/0 = 1. It is undefined; the limit depends on how you approach it.', 'Ignoring one side: a limit exists only if both sides approach the same value.'],
    applications: ['Derivatives (rates of change) are limits.', 'Integrals (areas) are limits of sums.', 'Convergence of Fourier series is a limit.', 'sinc(x) = sin(πx)/(πx), defined using sinc(0) = 1, is the spectrum of a rectangular pulse.'],
    quiz: [
      { kind: 'numeric', prompt: r`$\lim_{x\to2}\frac{x^2 - 4}{x - 2} = $ ?`, answer: 4, tolerance: 0.001, explanation: r`Factor: $(x-2)(x+2)/(x-2) = x + 2 \to 4$.` },
      { kind: 'numeric', prompt: r`$\lim_{x\to0}\frac{\sin x}{x} = $ ?`, answer: 1, tolerance: 0.001, explanation: 'A fundamental limit, visible in the explorer.' },
      { kind: 'mcq', prompt: 'Why are limits needed for Fourier series?', options: ['Because the series has infinitely many terms, and we must ask what the partial sums approach', 'Because sine is undefined at 0', 'They are not needed', 'Because frequencies must be integers'], answer: 0, explanation: 'An infinite series means the limit of its partial sums.' },
    ],
    summary: ['Calculus studies change and accumulation.', 'A limit is the value approached, not necessarily reached.', 'sin x / x → 1 and (1 + 1/n)ⁿ → e are key limits.'],
  },

  derivatives: {
    what: r`The **derivative** $f'(x)$ measures how fast $f$ is changing at the point $x$: the **slope of the tangent line** there.

It is defined as the limit of the slope of a secant line through two nearby points as they merge:

$$f'(x) = \lim_{h\to0}\frac{f(x+h) - f(x)}{h}$$`,
    why: r`Derivatives describe velocity, acceleration, and rates of change in circuits and waves. For Fourier analysis there is a remarkable fact: **differentiating a sinusoid gives another sinusoid at the same frequency**, scaled by $2\pi f$ and shifted by 90°. This is why Fourier methods turn differential equations into simple algebra.`,
    analogy: r`The derivative is your **speedometer**. Distance travelled is the function; the speedometer tells you how fast that distance is changing right now, not on average over the whole trip.`,
    visual: { text: r`Shrink $h$ to watch the secant line (dashed) turn into the tangent line (green). The bottom plot traces the slope at every point: the derivative curve.`, widget: { id: 'derivative-explorer' } },
    derivation: [
      { text: 'Slope of the secant through x and x + h.', tex: r`\frac{f(x+h) - f(x)}{h}` },
      { text: 'For f(x) = x², expand.', tex: r`\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h` },
      { text: 'Let h → 0.', tex: r`f'(x) = 2x` },
      { text: 'Doing the same for sin gives cos, a quarter-cycle shift. With a frequency inside, the chain rule brings out the factor ω.', tex: r`\frac{d}{dt}\sin(\omega t) = \omega\cos(\omega t)` },
    ],
    formulas: [{ label: 'Definition', tex: r`f'(x) = \lim_{h\to0}\frac{f(x+h) - f(x)}{h}` }, { label: 'Common derivatives', tex: r`(x^n)' = nx^{n-1},\quad (\sin x)' = \cos x,\quad (\cos x)' = -\sin x,\quad (e^x)' = e^x` }, { label: 'Derivative of a complex exponential', tex: r`\frac{d}{dt}e^{i\omega t} = i\omega\,e^{i\omega t}` }],
    symbols: [
      { symbol: "f'(x)", meaning: 'Derivative of f at x (also written df/dx).' },
      { symbol: 'h', meaning: 'Small step size shrinking to zero.' },
      { symbol: r`\omega`, meaning: 'Angular frequency 2πf.' },
      { symbol: r`\frac{d}{dt}`, meaning: '"Rate of change with respect to time".' },
    ],
    example: {
      problem: r`A position is $s(t) = 3\sin(2t)$ metres. What is the velocity at $t = 0$?`,
      steps: [
        { text: 'Differentiate using (sin ωt)′ = ω cos ωt with ω = 2.', tex: r`v(t) = s'(t) = 3\cdot 2\cos(2t) = 6\cos(2t)` },
        { text: 'Evaluate at t = 0.', tex: r`v(0) = 6\cos 0 = 6\ \text{m/s}` },
      ],
      answer: '6 m/s.',
    },
    experiment: { widget: { id: 'derivative-explorer', props: { initial: 'sine' } }, tasks: ['For sin x, where is the slope zero? Compare with where cos x is zero.', 'For x³ − 3x, find the two points where the tangent is horizontal.', 'For eˣ, notice the derivative curve equals the function itself.'] },
    mistakes: ['Dividing by h = 0 directly instead of taking a limit.', 'Forgetting the inner factor: (sin 5t)′ = 5 cos 5t, not cos 5t.', 'Confusing the value of a function with its slope.'],
    applications: ['Velocity and acceleration from position.', 'Current through a capacitor: I = C dV/dt.', 'Edge detection in images uses derivatives (big change = edge).', 'In the Fourier domain, differentiation becomes multiplication by i2πf.'],
    quiz: [
      { kind: 'numeric', prompt: r`If $f(x) = x^3$, what is $f'(2)$?`, answer: 12, tolerance: 0.001, explanation: r`$f'(x) = 3x^2$, so $f'(2) = 12$.` },
      { kind: 'mcq', prompt: r`$\frac{d}{dt}\cos(5t) = $`, options: [r`$-5\sin(5t)$`, r`$5\sin(5t)$`, r`$-\sin(5t)$`, r`$\cos(5t)/5$`], answer: 0, explanation: r`$(\cos u)' = -\sin u\cdot u'$ with $u' = 5$.` },
      { kind: 'mcq', prompt: 'Differentiating a sinusoid of frequency f gives…', options: ['a sinusoid of frequency 2f', 'a sinusoid of the same frequency, scaled and phase-shifted', 'a constant', 'a square wave'], answer: 1, explanation: 'The frequency is unchanged; the amplitude is multiplied by 2πf and the phase shifts by 90°.' },
    ],
    summary: ["f′(x) is the slope of the tangent line, defined by a limit.", 'Derivatives of sinusoids are sinusoids of the same frequency.', 'd/dt e^{iωt} = iω e^{iωt}: differentiation becomes multiplication.'],
  },

  integrals: {
    what: r`An **integral** adds up infinitely many infinitely thin pieces. The **definite integral**

$$\int_a^b f(x)\,dx$$

is the **signed area** between the graph of $f$ and the $x$-axis from $x = a$ to $x = b$ (area below the axis counts as negative). It is defined as the limit of sums of thin rectangles (**Riemann sums**).

The **indefinite integral** (antiderivative) $F(x) = \int f(x)\,dx$ is a function whose derivative is $f$. The **Fundamental Theorem of Calculus** connects them: $\int_a^b f(x)\,dx = F(b) - F(a)$.`,
    why: r`Every Fourier coefficient and every Fourier transform is an integral: "multiply the signal by a wave and add up the result over time". When you see $\int x(t)e^{-i2\pi f t}dt$, read it as "the total amount of agreement between the signal and a spinning wave".`,
    analogy: r`Integration is **filling a tank from a tap whose flow changes**. The flow rate at each moment is $f(t)$; the water collected between two times is the integral. To estimate it, multiply flow by a short time step and add up the steps.`,
    visual: { text: r`Increase the number of rectangles. Their total area converges to the exact integral. Green counts as positive, pink as negative. Notice how $\sin x$ over a full period gives zero.`, widget: { id: 'integral-explorer' } },
    derivation: [
      { text: 'Split [a, b] into n strips of width Δx = (b − a)/n.', tex: r`\Delta x = \frac{b-a}{n}` },
      { text: 'Approximate each strip by a rectangle of height f(xₖ) and add.', tex: r`S_n = \sum_{k=1}^{n} f(x_k)\,\Delta x` },
      { text: 'As the strips get thinner, the sum approaches the exact area.', tex: r`\int_a^b f(x)\,dx = \lim_{n\to\infty} S_n` },
      { text: 'If F′ = f, the exact area is a difference of F values (Fundamental Theorem).', tex: r`\int_a^b f(x)\,dx = F(b) - F(a)` },
      { text: 'Example: ∫₀^π sin x dx with F(x) = −cos x.', tex: r`[-\cos x]_0^\pi = -\cos\pi + \cos 0 = 1 + 1 = 2` },
    ],
    formulas: [{ label: 'Riemann sum → integral', tex: r`\int_a^b f(x)\,dx = \lim_{n\to\infty}\sum_{k=1}^n f(x_k)\Delta x` }, { label: 'Fundamental Theorem of Calculus', tex: r`\int_a^b f(x)\,dx = F(b) - F(a),\quad F' = f` }, { label: 'Over one full period', tex: r`\int_0^{2\pi}\sin(nx)\,dx = \int_0^{2\pi}\cos(nx)\,dx = 0\quad (n \ge 1)` }],
    symbols: [
      { symbol: r`\int`, meaning: 'Integral sign: a stretched S for "sum".' },
      { symbol: 'a, b', meaning: 'Lower and upper limits of integration.' },
      { symbol: 'dx', meaning: 'An infinitely thin width in x.' },
      { symbol: 'F(x)', meaning: 'Antiderivative: F′(x) = f(x).' },
      { symbol: r`\Delta x`, meaning: 'Width of each rectangle in a Riemann sum.' },
    ],
    example: {
      problem: r`Compute $\int_0^2 x^2\,dx$.`,
      steps: [
        { text: 'Find an antiderivative of x².', tex: r`F(x) = \frac{x^3}{3}` },
        { text: 'Evaluate at the limits.', tex: r`F(2) - F(0) = \frac{8}{3} - 0 = \frac83 \approx 2.667` },
      ],
      answer: '8/3 ≈ 2.667',
    },
    experiment: { widget: { id: 'integral-explorer', props: { initial: 'sinsq' } }, tasks: ['For sin² x over [0, 2π], what is the area? (π: this number appears in every Fourier coefficient formula.)', 'For sin x over [0, 2π], why is the total zero?', 'Compare left, midpoint and right rules with n = 4. Which is most accurate?'] },
    mistakes: ['Forgetting that area below the axis is negative in a definite integral.', 'Dropping the +C in an indefinite integral (it cancels in definite integrals).', 'Mixing up limits: swapping a and b flips the sign.'],
    applications: ['Fourier coefficients: aₙ = (2/T)∫ f(t) cos(2πnt/T) dt.', 'The Fourier transform: X(f) = ∫ x(t)e^{−i2πft} dt.', 'Energy of a signal: ∫ |x(t)|² dt.', 'Distance from velocity, charge from current.'],
    quiz: [
      { kind: 'numeric', prompt: r`$\int_0^{\pi}\sin x\,dx = $ ?`, answer: 2, tolerance: 0.001, explanation: r`$[-\cos x]_0^\pi = 1 + 1 = 2$.` },
      { kind: 'numeric', prompt: r`$\int_0^{2\pi}\cos(3x)\,dx = $ ?`, answer: 0, tolerance: 0.001, explanation: 'Over whole periods, positive and negative areas cancel.' },
      { kind: 'mcq', prompt: 'What does a definite integral of a signal over time compute?', options: ['Its maximum value', 'Its accumulated signed area', 'Its frequency', 'Its slope'], answer: 1, explanation: 'Integration accumulates (adds up) the signal over the interval.' },
    ],
    summary: ['A definite integral is signed area, the limit of Riemann sums.', 'F(b) − F(a) evaluates it when F′ = f.', 'Sines and cosines integrate to zero over whole periods.', 'Fourier coefficients and transforms are integrals.'],
  },

  'summation-series': {
    what: r`A **sequence** is an ordered list of numbers $a_1, a_2, a_3, \dots$, for example $1, \tfrac12, \tfrac14, \tfrac18,\dots$.

**Summation notation** writes long sums compactly with the Greek capital sigma:

$$\sum_{n=1}^{N} a_n = a_1 + a_2 + \cdots + a_N$$

A **series** is the sum of a sequence. If the **partial sums** $S_N$ approach a finite limit as $N\to\infty$, the series **converges**; otherwise it **diverges**.`,
    why: r`A Fourier series is literally a series: $f(t) = a_0 + \sum_{n=1}^{\infty}(a_n\cos + b_n\sin)$. The DFT is a finite sum $\sum_{n=0}^{N-1}$. Reading $\Sigma$ fluently is essential, and convergence explains phenomena like Gibbs ringing.`,
    analogy: r`Eating **half of the remaining cake** each day: you eat ½, then ¼, then ⅛… You never run out, yet the total you have eaten creeps up to exactly one cake. That is a convergent series.`,
    visual: { text: r`Bars are the terms of a sequence; the line is the running total. Compare a series that converges with the harmonic series, which keeps growing forever even though its terms shrink.`, widget: { id: 'series-explorer' } },
    derivation: [
      { text: 'Geometric series with ratio r: write the partial sum.', tex: r`S_N = r + r^2 + \cdots + r^N` },
      { text: 'Multiply by r and subtract: almost everything cancels.', tex: r`S_N - rS_N = r - r^{N+1}` },
      { text: 'Solve for S_N.', tex: r`S_N = \frac{r(1 - r^N)}{1 - r}` },
      { text: 'If |r| < 1, rᴺ → 0 as N grows.', tex: r`\sum_{n=1}^\infty r^n = \frac{r}{1-r}` },
      { text: 'With r = ½ the total is exactly 1.', tex: r`\sum_{n=1}^\infty \frac{1}{2^n} = \frac{1/2}{1/2} = 1` },
    ],
    formulas: [{ label: 'Sigma notation', tex: r`\sum_{n=1}^{N} a_n = a_1 + \cdots + a_N` }, { label: 'Geometric series', tex: r`\sum_{n=0}^{\infty} r^n = \frac{1}{1-r},\quad |r| < 1` }, { label: 'Partial sum and convergence', tex: r`S = \lim_{N\to\infty} S_N` }],
    symbols: [
      { symbol: r`\Sigma`, meaning: 'Sum of the terms that follow.' },
      { symbol: 'n', meaning: 'Index of summation, counting up.' },
      { symbol: 'N', meaning: 'Upper limit (number of terms).' },
      { symbol: r`a_n`, meaning: 'The nth term of the sequence.' },
      { symbol: r`S_N`, meaning: 'Partial sum of the first N terms.' },
    ],
    example: {
      problem: r`Evaluate $\sum_{k=0}^{3}(2k + 1)$.`,
      steps: [
        { text: 'Write out each term with k = 0, 1, 2, 3.', tex: r`(1) + (3) + (5) + (7)` },
        { text: 'Add.', tex: r`= 16` },
      ],
      answer: '16',
    },
    experiment: { widget: { id: 'series-explorer' }, tasks: ['For ½ⁿ, how many terms until the sum exceeds 0.999?', 'For 1/n², compare the limit with π²/6. (This was proved by Euler, using Fourier-like ideas.)', 'For the harmonic series, push N to 60. Does it look like it settles? (It never does.)'] },
    mistakes: ['Assuming that terms going to zero guarantees convergence. The harmonic series is a counterexample.', 'Off-by-one errors: Σ from n = 0 to N − 1 has N terms.', 'Confusing a sequence (a list) with a series (a sum).'],
    applications: ['Fourier series: infinite sums of sines and cosines.', 'The DFT: X[k] = Σ x[n]e^{−i2πkn/N}.', 'Digital filters compute running sums of weighted samples.', 'Compound interest and geometric decay.'],
    quiz: [
      { kind: 'numeric', prompt: r`$\sum_{n=1}^{4} n^2 = $ ?`, answer: 30, tolerance: 0, explanation: '1 + 4 + 9 + 16 = 30.' },
      { kind: 'numeric', prompt: r`$\sum_{n=0}^{\infty}\left(\tfrac13\right)^n = $ ?`, answer: 1.5, tolerance: 0.001, explanation: r`$1/(1 - 1/3) = 3/2$.` },
      { kind: 'mcq', prompt: r`How many terms are in $\sum_{n=0}^{N-1}$?`, options: ['N − 1', 'N', 'N + 1', '2N'], answer: 1, explanation: 'n runs 0, 1, …, N − 1: that is N values. The DFT uses this form.' },
    ],
    summary: ['Σ compactly writes sums; the index runs between the limits.', 'A series converges if its partial sums approach a limit.', 'Geometric series: Σrⁿ = 1/(1 − r) for |r| < 1.', 'Fourier series and the DFT are sums.'],
  },

  'vectors-dot': {
    what: r`A **vector** is a quantity with both size and direction, drawn as an arrow and written as a list of components, e.g. $\mathbf a = (3, 1)$.

The **dot product** multiplies matching components and adds:

$$\mathbf a\cdot\mathbf b = a_x b_x + a_y b_y$$

Geometrically, $\mathbf a\cdot\mathbf b = |\mathbf a||\mathbf b|\cos\theta$: it measures **how much one vector points along the other**. It is large when they align, zero when they are perpendicular, and negative when they oppose.`,
    why: r`Here is the big secret: **a signal is a vector** (a list of samples is a list of components), and a Fourier coefficient is a **dot product** between the signal and a sine wave. The dot product measures "how much of this wave is inside the signal". The DFT is nothing but N dot products.`,
    analogy: r`Pushing a **shopping trolley by its handle at an angle**: only the part of your push that points along the trolley’s path moves it forward. The dot product measures that useful part.`,
    visual: { text: r`Drag the arrows. Watch the dot product computed two ways, by components and by lengths and angle, give the same number. The yellow arrow is the projection of b onto a.`, widget: { id: 'vector-dot' } },
    derivation: [
      { text: 'Components of a vector in 2-D.', tex: r`\mathbf a = (a_x, a_y),\quad |\mathbf a| = \sqrt{a_x^2 + a_y^2}` },
      { text: 'Algebraic dot product.', tex: r`\mathbf a\cdot\mathbf b = a_x b_x + a_y b_y` },
      { text: 'Geometric meaning, from the law of cosines.', tex: r`\mathbf a\cdot\mathbf b = |\mathbf a||\mathbf b|\cos\theta` },
      { text: 'The projection of b onto a: how far b reaches in a’s direction.', tex: r`\operatorname{proj}_{\mathbf a}\mathbf b = \frac{\mathbf a\cdot\mathbf b}{\mathbf a\cdot\mathbf a}\,\mathbf a` },
      { text: 'The same formula works for vectors with N components, like N audio samples.', tex: r`\mathbf x\cdot\mathbf y = \sum_{n=0}^{N-1} x_n y_n` },
    ],
    formulas: [{ label: 'Dot product', tex: r`\mathbf a\cdot\mathbf b = \sum_k a_k b_k = |\mathbf a||\mathbf b|\cos\theta` }, { label: 'Projection', tex: r`\operatorname{proj}_{\mathbf a}\mathbf b = \frac{\mathbf a\cdot\mathbf b}{|\mathbf a|^2}\mathbf a` }],
    symbols: [
      { symbol: r`\mathbf a`, meaning: 'A vector (bold letter).' },
      { symbol: r`a_x, a_y`, meaning: 'Components along the x and y axes.' },
      { symbol: r`|\mathbf a|`, meaning: 'Length (magnitude) of the vector.' },
      { symbol: r`\theta`, meaning: 'Angle between the two vectors.' },
      { symbol: r`\cdot`, meaning: 'Dot product: gives a number, not a vector.' },
    ],
    example: {
      problem: r`Find $\mathbf a\cdot\mathbf b$ and the angle between $\mathbf a = (1, 2)$ and $\mathbf b = (3, -1)$.`,
      steps: [
        { text: 'Component formula.', tex: r`\mathbf a\cdot\mathbf b = (1)(3) + (2)(-1) = 1` },
        { text: 'Lengths.', tex: r`|\mathbf a| = \sqrt5,\quad |\mathbf b| = \sqrt{10}` },
        { text: 'Solve for the angle.', tex: r`\cos\theta = \frac{1}{\sqrt{50}} \approx 0.1414 \Rightarrow \theta \approx 81.9^\circ` },
      ],
      answer: r`$\mathbf a\cdot\mathbf b = 1$, $\theta \approx 81.9^\circ$.`,
    },
    experiment: { widget: { id: 'vector-dot' }, tasks: ['Make the vectors perpendicular. What is the dot product?', 'Point b exactly opposite to a. What sign does the dot product have?', 'Keep b fixed and lengthen a. How does the projection change?'] },
    mistakes: ['Thinking the dot product is a vector. It is a single number.', 'Forgetting that a zero dot product means perpendicular (orthogonal), not "equal to zero length".', 'Adding components instead of multiplying them pairwise.'],
    applications: ['Each DFT output is a dot product of the signal with a complex sinusoid.', 'Correlation (similarity) between signals is a dot product.', 'Computer graphics lighting (angle to the light).', 'Work in physics: W = F · d.'],
    quiz: [
      { kind: 'numeric', prompt: r`$(2, 3)\cdot(4, -1) = $ ?`, answer: 5, tolerance: 0, explanation: '8 − 3 = 5.' },
      { kind: 'mcq', prompt: 'If a · b = 0 for nonzero vectors, they are…', options: ['parallel', 'perpendicular', 'equal', 'opposite'], answer: 1, explanation: 'cos θ = 0 means θ = 90°.' },
      { kind: 'mcq', prompt: 'How is a DFT coefficient related to the dot product?', options: ['It is unrelated', 'It is the dot product of the signal with a sampled complex sinusoid', 'It is the length of the signal', 'It is the angle between two samples'], answer: 1, explanation: r`$X[k] = \sum x[n]e^{-i2\pi kn/N}$ is exactly a dot product.` },
    ],
    summary: ['Vectors have size and direction; components list them.', 'a · b = Σ aₖbₖ = |a||b|cos θ measures alignment.', 'Signals are vectors; Fourier coefficients are dot products.'],
  },

  orthogonality: {
    what: r`Two vectors are **orthogonal** when their dot product is zero: they are perpendicular, sharing nothing in common. The axes $\hat{\mathbf x} = (1,0)$ and $\hat{\mathbf y} = (0,1)$ are orthogonal.

Functions can be orthogonal too. For functions, the "dot product" (called the **inner product**) replaces the sum by an integral:

$$\langle f, g\rangle = \int_0^{2\pi} f(x)\,g(x)\,dx$$

The amazing fact: **sines and cosines of different whole-number frequencies are orthogonal to each other.**`,
    why: r`Orthogonality is why Fourier analysis works. If basis functions are orthogonal, you can measure how much of each is present **independently**, with one inner product each, just as you find a vector’s x-component by dotting with $\hat{\mathbf x}$ without worrying about y.`,
    analogy: r`Orthogonal directions are like **independent dials on a mixing desk**: turning up the bass does not change the treble. Each frequency is its own independent direction, and Fourier analysis reads each dial separately.`,
    visual: { text: r`Pick two waves. Their product’s positive area (green) and negative area (pink) cancel exactly unless both waves are the same type and frequency.`, widget: { id: 'orthogonality' } },
    derivation: [
      { text: 'Use the product-to-sum identity.', tex: r`\sin(mx)\sin(nx) = \tfrac12\big[\cos((m-n)x) - \cos((m+n)x)\big]` },
      { text: 'Integrate over a full period. Any cos(kx) with k ≠ 0 integrates to zero.', tex: r`\int_0^{2\pi}\cos(kx)\,dx = 0\quad (k \ne 0)` },
      { text: 'If m ≠ n, both terms vanish.', tex: r`\int_0^{2\pi}\sin(mx)\sin(nx)\,dx = 0` },
      { text: 'If m = n, the first term is cos(0) = 1, which gives π.', tex: r`\int_0^{2\pi}\sin^2(nx)\,dx = \pi` },
      { text: 'Similarly sin(mx)·cos(nx) always integrates to 0, and cos·cos behaves like sin·sin. Together:', tex: r`\int_0^{2\pi}\sin(mx)\sin(nx)\,dx = \pi\,\delta_{mn}` },
    ],
    formulas: [{ label: 'Inner product of functions', tex: r`\langle f, g\rangle = \int_0^{2\pi} f(x)g(x)\,dx` }, { label: 'Orthogonality relations (m, n ≥ 1)', tex: r`\int_0^{2\pi}\!\sin mx\,\sin nx\,dx = \int_0^{2\pi}\!\cos mx\,\cos nx\,dx = \pi\delta_{mn},\quad \int_0^{2\pi}\!\sin mx\,\cos nx\,dx = 0` }],
    symbols: [
      { symbol: r`\langle f, g\rangle`, meaning: 'Inner product: the function version of the dot product.' },
      { symbol: r`\delta_{mn}`, meaning: 'Kronecker delta: 1 if m = n, otherwise 0.' },
      { symbol: 'm, n', meaning: 'Whole-number frequencies (cycles per 2π).' },
      { symbol: r`\perp`, meaning: '"is orthogonal to".' },
    ],
    example: {
      problem: r`Show that $\langle \sin x, \sin 2x\rangle = 0$ on $[0, 2\pi]$.`,
      steps: [
        { text: 'Product to sum with m = 1, n = 2.', tex: r`\sin x\sin 2x = \tfrac12[\cos x - \cos 3x]` },
        { text: 'Integrate each cosine over a full period.', tex: r`\tfrac12\Big[\int_0^{2\pi}\cos x\,dx - \int_0^{2\pi}\cos 3x\,dx\Big] = \tfrac12[0 - 0] = 0` },
      ],
      answer: '0, so sin x and sin 2x are orthogonal.',
    },
    experiment: { widget: { id: 'orthogonality' }, tasks: ['Set both to sin with m = n = 3. Why is the area π now?', 'Choose sin(2x) and cos(2x): same frequency, different type. Orthogonal or not?', 'Try m = 1, n = 6. Can you see why the green and pink areas balance?'] },
    mistakes: ['Thinking functions with the same frequency are always orthogonal. sin(nx) with itself gives π, not 0.', 'Integrating over a non-whole number of periods: the orthogonality relations require full periods.', 'Assuming orthogonal means "unrelated in every way". It specifically means zero inner product.'],
    applications: ['The Fourier coefficient formulas come directly from orthogonality.', 'OFDM (Wi-Fi, 4G, 5G) packs orthogonal subcarriers side by side.', 'Orthogonal codes let many phones share a channel (CDMA).', 'Wavelets and the DCT (JPEG) are orthogonal bases too.'],
    quiz: [
      { kind: 'numeric', prompt: r`$\int_0^{2\pi}\cos(4x)\cos(4x)\,dx = $ ?`, answer: 3.14159, tolerance: 0.01, explanation: r`Same frequency and type: the integral is π ≈ 3.1416.` },
      { kind: 'numeric', prompt: r`$\int_0^{2\pi}\sin(2x)\cos(5x)\,dx = $ ?`, answer: 0, tolerance: 0.001, explanation: 'A sine and a cosine with whole-number frequencies are always orthogonal over a full period.' },
      { kind: 'mcq', prompt: 'Why does orthogonality make Fourier coefficients easy to compute?', options: ['Because it removes the need for integrals', 'Because each coefficient can be found by one inner product, with all other components dropping out', 'Because all coefficients become equal', 'Because signals become periodic'], answer: 1, explanation: 'Inner products with every other basis wave are zero, so only the matching component survives.' },
    ],
    summary: ['Orthogonal means zero inner product.', 'sin(mx), cos(nx) for different whole numbers m, n are mutually orthogonal over [0, 2π].', 'Orthogonality lets us measure each frequency independently. It is the foundation of Fourier analysis.'],
  },
}

export default lessons
