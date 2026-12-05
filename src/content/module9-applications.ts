import type { ApplicationBody } from './types'

const r = String.raw

const lessons: Record<string, ApplicationBody> = {
  'app-audio': {
    kind: 'application',
    intro: r`Sound is pressure changing over time, and our ears are biological spectrum analysers: the cochlea separates sound by frequency along its length. That is why nearly all audio technology works in the frequency domain. Equalizers boost or cut bands, compressors such as MP3 and AAC throw away frequencies you cannot hear, pitch-correction tools find and shift the fundamental, and music visualizers draw the spectrum as it plays.`,
    demo: {
      text: r`Click piano keys to build a chord and see each note’s spike plus its harmonics. Switch the timbre to change the harmonic recipe. Turn on the microphone to see your own voice or music live (audio never leaves your browser).`,
      widget: { id: 'audio-synth' },
      tasks: ['Play a single note with the "Pure" timbre, then "Bright". What changes in the spectrum, and why does it sound different?', 'Play C–E–G. Read off the three fundamentals. What are their ratios? (Close to 4 : 5 : 6.)', 'Turn on the microphone and whistle. How many peaks do you see?'],
    },
    cases: [
      {
        name: 'Audio processing: equalizers and codecs',
        problem: r`Recordings need tone shaping (too much bass, harsh treble), and raw audio is large: CD quality is about 1.4 Mbit/s.`,
        whyFourier: r`Tone is about **how much of each frequency** there is, so it is controlled in the frequency domain. Human hearing ignores quiet sounds near loud ones (**masking**), and masking is defined in frequency, so compression decisions are made per frequency band.`,
        how: [
          { text: 'Split the audio into short overlapping frames (≈ 20 ms) and window each one.' },
          { text: 'Transform each frame. MP3 and AAC use the MDCT, a close relative of the DFT.', tex: r`X_m[k] = \sum_n x[n + mH]\,w[n]\,\cos\!\Big(\tfrac{\pi}{N}(n + \tfrac12 + \tfrac N2)(k + \tfrac12)\Big)` },
          { text: 'Equalizer: multiply each band by a gain. Codec: use a psychoacoustic model to quantise inaudible bands coarsely or drop them.' },
          { text: 'Inverse transform and overlap-add the frames to rebuild the audio.' },
        ],
        industry: ['Music streaming', 'Broadcast', 'Recording studios', 'Hearing aids', 'Smart speakers'],
      },
      {
        name: 'Music visualization and analysis',
        problem: r`Show what music "looks like" in real time, or identify notes, chords, tempo and even the song itself.`,
        whyFourier: r`Notes are frequencies and chords are sets of frequencies. A spectrum, or a spectrogram over time, displays them directly. Song-recognition apps match a "fingerprint" of spectrogram peaks against a database.`,
        how: [
          { text: 'Capture ~2048 samples at a time from the microphone or audio stream.' },
          { text: 'Apply a Hann window and an FFT; convert magnitudes to dB.' },
          { text: 'Group bins into bars on a logarithmic (musical) frequency scale and animate them.' },
          { text: 'For recognition, keep the strongest spectrogram peaks and hash pairs of them as a fingerprint.' },
        ],
        industry: ['Music players', 'DJ software', 'Song recognition', 'Tuners and pitch detectors', 'Live events'],
      },
    ],
    formulas: [{ label: 'Equal-tempered pitch of key n (A4 = key 49)', tex: r`f_n = 440\cdot2^{(n - 49)/12}\ \text{Hz}` }, { label: 'Equalizer', tex: r`Y(f) = G(f)\,X(f)` }],
    quiz: [
      { kind: 'mcq', prompt: 'Why can MP3 discard data without obvious loss?', options: ['It removes the phase', 'It removes frequency components that are masked or inaudible', 'It lowers the sampling rate to 1 kHz', 'It only keeps the fundamental'], answer: 1, explanation: 'Psychoacoustic masking is decided per frequency band.' },
      { kind: 'numeric', prompt: 'One octave above A4 (440 Hz) is what frequency?', answer: 880, tolerance: 0, unit: 'Hz', explanation: 'An octave doubles the frequency.' },
      { kind: 'mcq', prompt: 'Two instruments play the same note. What differs in their spectra?', options: ['The fundamental frequency', 'The relative strengths of the harmonics', 'Nothing', 'The sampling rate'], answer: 1, explanation: 'Timbre is the harmonic recipe.' },
    ],
    summary: ['The ear analyses frequency, so audio tools work per frequency.', 'Equalizers multiply bands by gains; codecs drop masked bands.', 'Visualizers and recognisers use FFT spectra and spectrograms.'],
  },

  'app-noise': {
    kind: 'application',
    intro: r`Unwanted sound and interference are everywhere: engine drone in planes, hum from power lines, hiss from microphones. Fourier analysis helps in two ways. **Active noise cancellation** creates "anti-noise" with the opposite phase so the two cancel in the air. **Spectral noise reduction** finds the frequencies where noise lives and turns them down in a recording.`,
    demo: {
      text: r`Anti-noise mode: adjust the phase and level of the anti-noise until the drone disappears. Spectral mode: notch out the hum’s frequencies and compare the spectra.`,
      widget: { id: 'noise-cancel' },
      tasks: ['Find the phase shift that gives maximum reduction. Why is it 180°?', 'Set the level to 0.9 instead of 1. How much reduction do you still get?', 'In spectral mode, widen the notch. What starts to happen to the wanted signal?'],
    },
    cases: [
      {
        name: 'Active noise-cancelling headphones',
        problem: r`Low-frequency engine and road noise passes through ear cups and is tiring to listen to.`,
        whyFourier: r`A sinusoid plus the same sinusoid shifted by $180^\circ$ is zero. Low-frequency noise is slow and predictable, so it can be measured and inverted quickly enough. Each frequency needs the right amplitude and phase, which is a frequency-domain description of the cancelling filter.`,
        how: [
          { text: 'An outer microphone measures incoming noise; an inner one measures what remains at the ear.' },
          { text: 'An adaptive filter (e.g. LMS) estimates the noise path’s frequency response H(f).' },
          { text: 'The speaker plays the anti-noise.', tex: r`a(t) = -h * n(t)\ \Leftrightarrow\ A(f) = -H(f)N(f)` },
          { text: 'Cancellation works best below ~1 kHz, where delays are small compared with the period.' },
        ],
        industry: ['Consumer headphones', 'Aviation headsets', 'Car cabins', 'Industrial hearing protection'],
      },
      {
        name: 'Spectral noise reduction in recordings',
        problem: r`A recording has steady hiss or hum mixed with speech or music.`,
        whyFourier: r`Steady noise has a stable spectrum that can be measured during a pause. Speech and music occupy different time–frequency regions, so they can be kept while the noise floor is pulled down.`,
        how: [
          { text: 'Compute a spectrogram (STFT) of the recording.' },
          { text: 'Estimate the noise spectrum from a section with no speech.' },
          { text: 'Reduce each bin by a gain depending on its signal-to-noise ratio (spectral subtraction / Wiener filter).', tex: r`G(m,k) = \max\!\Big(0,\ 1 - \frac{\hat N(k)}{|X(m,k)|^2}\Big)` },
          { text: 'Notch filters remove hum at 50/60 Hz and its harmonics.' },
          { text: 'Inverse STFT to rebuild the cleaned audio.' },
        ],
        industry: ['Podcasting and broadcast', 'Video conferencing', 'Forensic audio', 'Hearing aids'],
      },
    ],
    formulas: [{ label: 'Destructive interference', tex: r`\sin(\omega t) + \sin(\omega t + \pi) = 0` }, { label: 'Residual noise (relative) with anti-noise gain g and phase error ε', tex: r`\left|1 - g\,e^{i\varepsilon}\right|` }],
    quiz: [
      { kind: 'numeric', prompt: 'What phase shift (in degrees) makes anti-noise cancel a tone?', answer: 180, tolerance: 0, unit: '°', explanation: 'Opposite phase: the waves add to zero.' },
      { kind: 'mcq', prompt: 'Why does active noise cancellation work best at low frequencies?', options: ['Low frequencies are louder', 'Delays are small compared with the period, so the anti-noise stays in phase', 'High frequencies cannot be measured', 'Headphones cannot play high notes'], answer: 1, explanation: 'At high frequencies a tiny delay becomes a large phase error.' },
      { kind: 'mcq', prompt: 'Which tool removes 50 Hz hum and its harmonics from a recording?', options: ['A comb of notch filters', 'A high gain', 'Zero padding', 'Increasing the sampling rate'], answer: 0, explanation: 'Notches at 50, 100, 150 Hz, …' },
    ],
    summary: ['Anti-noise = same amplitude, opposite phase.', 'Spectral reduction lowers bins dominated by noise.', 'Notch filters remove hum and its harmonics.'],
  },

  'app-speech': {
    kind: 'application',
    intro: r`Speech is produced by a source (the vocal cords buzzing at a pitch $f_0$) shaped by a filter (the throat, mouth and lips). The filter creates broad peaks in the spectrum called **formants**, and their positions identify the vowel. Speech recognition systems start by turning audio into a time–frequency picture that captures these shapes.`,
    demo: {
      text: r`Choose a vowel and a voice pitch. The harmonics (spikes) come from the vocal cords; the envelope (formants) comes from the mouth shape. Change the pitch: the spikes move, but the formant peaks stay where they are.`,
      widget: { id: 'vowel-formants' },
      tasks: ['Compare "ee" and "ah". Where are their first two formants?', 'Raise the pitch from 100 Hz to 250 Hz (a child’s voice). Does the vowel’s envelope change?', 'Find the vowel with the lowest second formant.'],
    },
    cases: [
      {
        name: 'Speech recognition front end',
        problem: r`Turn a raw waveform (16 000 numbers per second) into compact features that capture *what* was said, regardless of who said it.`,
        whyFourier: r`Words differ in their spectral envelopes over time (formants, bursts, hiss), not in raw waveform details. A short-time spectrum with a perceptual (mel) frequency scale captures exactly that and discards pitch and phase, which vary between speakers.`,
        how: [
          { text: 'Frame the audio: 25 ms windows every 10 ms, Hann/Hamming window.' },
          { text: 'FFT each frame and take the power spectrum.' },
          { text: 'Sum the power in ~40–80 triangular mel-spaced bands.', tex: r`m = 2595\log_{10}\!\left(1 + \frac{f}{700}\right)` },
          { text: 'Take the log. Optionally a DCT of the log energies gives MFCCs.' },
          { text: 'Feed the resulting mel spectrogram to a neural network that outputs letters or words.' },
        ],
        industry: ['Voice assistants', 'Dictation software', 'Call-centre analytics', 'Subtitling', 'Accessibility tools'],
      },
    ],
    formulas: [{ label: 'Source–filter model', tex: r`S(f) = G(f)\cdot V(f)\cdot R(f)` }, { label: 'Mel scale', tex: r`m = 2595\log_{10}(1 + f/700)` }],
    quiz: [
      { kind: 'mcq', prompt: 'What identifies a vowel in the spectrum?', options: ['The pitch f₀', 'The formant peaks of the envelope', 'The loudness', 'The phase'], answer: 1, explanation: 'Mouth shape sets the formants.' },
      { kind: 'numeric', prompt: '25 ms windows at 16 kHz contain how many samples?', answer: 400, tolerance: 0, explanation: '0.025 × 16000 = 400.' },
      { kind: 'mcq', prompt: 'Why do recognisers use a log mel spectrogram instead of the raw waveform?', options: ['It is larger', 'It captures the spectral envelope like human hearing and removes speaker-specific details', 'It contains phase', 'It is required by law'], answer: 1, explanation: 'Perceptual scale + envelope focus.' },
    ],
    summary: ['Speech = pitch harmonics shaped by formants.', 'Formants identify vowels; pitch identifies the speaker’s voice.', 'Recognisers use framed FFTs → mel bands → log → neural network.'],
  },

  'app-image': {
    kind: 'application',
    intro: r`An image is a 2-D signal: brightness as a function of position. Its **2-D Fourier transform** describes it as a sum of stripe patterns (2-D waves) of different spacing and direction. **Low spatial frequencies** hold the broad shapes and smooth shading; **high spatial frequencies** hold edges, texture and fine detail. Blurring, sharpening, pattern removal and many computer-vision features are frequency-domain operations.`,
    demo: {
      text: r`Pick an image (or upload your own). The 2-D spectrum is shown with zero frequency at the centre. Apply a low-pass, high-pass or band-pass mask and see the reconstructed image.`,
      widget: { id: 'image-analyzer' },
      tasks: ['Low-pass with a small radius: what survives in the image?', 'High-pass: why does the result look like an edge drawing?', 'Choose the stripes image. Where are its bright spots in the spectrum, and how do they relate to the stripe direction?', 'Upload a photo of fabric or a brick wall and look for repeating-pattern peaks.'],
    },
    cases: [
      {
        name: 'Image processing: blur, sharpen and pattern removal',
        problem: r`Remove noise, sharpen soft photos, or remove periodic interference (scan lines, moiré, halftone dots).`,
        whyFourier: r`Noise is spread over high frequencies; periodic interference appears as isolated bright peaks; blur is a low-pass filter. Each problem becomes a simple mask in the 2-D spectrum.`,
        how: [
          { text: 'Compute the 2-D FFT of the image.', tex: r`F(u, v) = \sum_x\sum_y f(x,y)\,e^{-i2\pi(ux/W + vy/H)}` },
          { text: 'Shift zero frequency to the centre for display.' },
          { text: 'Multiply by a mask: a smooth disc for blur, its complement for edges, small notches for periodic patterns.' },
          { text: 'Inverse 2-D FFT to get the processed image. Smooth mask edges avoid ringing.' },
        ],
        industry: ['Photography software', 'Document scanning', 'Astronomy', 'Microscopy', 'Satellite imaging'],
      },
      {
        name: 'Computer vision features',
        problem: r`Find and match objects, textures and motion between images quickly and robustly.`,
        whyFourier: r`Convolutional filters (edge detectors, Gabor filters) are frequency-selective; large convolutions and template matching are fastest via the FFT. **Phase correlation** finds the shift between two images from the phase difference of their spectra.`,
        how: [
          { text: 'Compute F₁ and F₂, the spectra of two images.' },
          { text: 'Form the normalised cross-power spectrum.', tex: r`R = \frac{F_1\overline{F_2}}{|F_1\overline{F_2}|}` },
          { text: 'Its inverse FFT has a sharp peak at the shift (Δx, Δy) between the images.' },
          { text: 'Use it for image stitching (panoramas), video stabilisation and registration.' },
        ],
        industry: ['Panorama stitching', 'Video stabilisation', 'Medical image registration', 'Industrial inspection', 'Robotics'],
      },
    ],
    formulas: [{ label: '2-D DFT', tex: r`F(u,v) = \sum_{x,y}f(x,y)e^{-i2\pi(ux/W + vy/H)}` }, { label: 'Filtering', tex: r`G(u,v) = H(u,v)F(u,v)` }],
    quiz: [
      { kind: 'mcq', prompt: 'Edges and fine texture live mainly in…', options: ['low spatial frequencies', 'high spatial frequencies', 'only the DC term', 'the phase of DC'], answer: 1, explanation: 'Rapid changes in brightness need high frequencies.' },
      { kind: 'mcq', prompt: 'Horizontal stripes in an image produce spectrum peaks along…', options: ['the horizontal axis', 'the vertical axis', 'the diagonal', 'nowhere'], answer: 1, explanation: 'Brightness varies vertically, so the frequency is vertical.' },
      { kind: 'mcq', prompt: 'Why use a smooth mask edge instead of a sharp one?', options: ['It is faster', 'A sharp cut in frequency causes ringing in the image (Gibbs)', 'It increases resolution', 'It removes colour'], answer: 1, explanation: 'Sharp spectral edges ↔ oscillating sinc in space.' },
    ],
    summary: ['Images have 2-D spectra: low = shapes, high = edges and detail.', 'Blur, sharpen and pattern removal are spectral masks.', 'Phase correlation aligns images via the FFT.'],
  },

  'app-jpeg': {
    kind: 'application',
    intro: r`A photo straight from a camera sensor can be tens of megabytes; the same photo as a JPEG is often less than one. JPEG works because natural images are mostly smooth: in each small block, a few low-frequency **cosine patterns** describe almost everything, and the eye barely notices if fine high-frequency detail is approximated. JPEG uses the **Discrete Cosine Transform (DCT)**, a real-valued cousin of the DFT.`,
    demo: {
      text: r`Click a block of the image to see its 8×8 DCT coefficients. Lower the quality: more coefficients are quantised to zero, the file shrinks, and blocky artefacts appear.`,
      widget: { id: 'jpeg-dct' },
      tasks: ['At quality 50, what fraction of coefficients are zero?', 'Find the quality where blocks become visible.', 'Select a smooth block (sky) and a detailed one (edges). Which needs more non-zero coefficients?'],
    },
    cases: [
      {
        name: 'Baseline JPEG compression',
        problem: r`Store and send photos with a fraction of the data while keeping them looking the same.`,
        whyFourier: r`The DCT packs a smooth block’s energy into a few low-frequency coefficients (**energy compaction**). The eye is less sensitive to high spatial frequencies, so those can be quantised coarsely or dropped.`,
        how: [
          { text: 'Convert colour to brightness (Y) and colour (Cb, Cr); reduce colour resolution.' },
          { text: 'Split each channel into 8×8 blocks and subtract 128.' },
          { text: 'Apply the 2-D DCT to each block.', tex: r`F(u,v) = \tfrac14C_uC_v\sum_{x=0}^7\sum_{y=0}^7f(x,y)\cos\tfrac{(2x+1)u\pi}{16}\cos\tfrac{(2y+1)v\pi}{16}` },
          { text: 'Quantise: divide by a table Q(u, v) (larger for high frequencies) and round.', tex: r`\hat F(u,v) = \operatorname{round}\big(F(u,v)/Q(u,v)\big)` },
          { text: 'Read coefficients in zig-zag order (low to high frequency); long runs of zeros compress well with run-length + Huffman coding.' },
          { text: 'Decoding reverses the steps: multiply by Q, inverse DCT, reassemble the blocks.' },
        ],
        industry: ['Digital cameras and phones', 'The web and social media', 'Video codecs (MPEG, H.264 use the same idea)', 'Medical and satellite imaging archives'],
      },
    ],
    formulas: [{ label: '2-D DCT of an 8×8 block', tex: r`F(u,v) = \tfrac14C_uC_v\sum_{x,y}f(x,y)\cos\tfrac{(2x+1)u\pi}{16}\cos\tfrac{(2y+1)v\pi}{16},\quad C_0 = \tfrac{1}{\sqrt2}` }, { label: 'Quantisation', tex: r`\hat F = \operatorname{round}(F/Q)` }],
    quiz: [
      { kind: 'mcq', prompt: 'Which transform does baseline JPEG use?', options: ['FFT', 'DCT', 'Wavelet', 'Laplace'], answer: 1, explanation: 'The 8×8 Discrete Cosine Transform.' },
      { kind: 'mcq', prompt: 'Where is information actually lost in JPEG?', options: ['In the DCT', 'In quantisation (rounding)', 'In zig-zag ordering', 'In Huffman coding'], answer: 1, explanation: 'The DCT and entropy coding are lossless; rounding is not.' },
      { kind: 'numeric', prompt: 'How many DCT coefficients does one 8×8 block have?', answer: 64, tolerance: 0, explanation: '8 × 8 = 64.' },
    ],
    summary: ['JPEG = 8×8 DCT + quantisation + entropy coding.', 'Smooth blocks need few coefficients (energy compaction).', 'Lower quality → coarser quantisation → more zeros → smaller files, eventually visible blocks.'],
  },

  'app-mri': {
    kind: 'application',
    intro: r`Medical imaging relies on Fourier mathematics throughout. CT scanners rebuild slices from X-ray projections using the **Fourier slice theorem**; ultrasound uses frequency and Doppler shifts. Most strikingly, an **MRI scanner does not take a picture at all**: it measures the 2-D (or 3-D) **Fourier transform of the body’s tissue**, called **k-space**, one line at a time. The image is obtained with an **inverse FFT**.`,
    demo: {
      text: r`Choose which lines of k-space are acquired and how many. The reconstructed image (inverse FFT) updates live. The centre of k-space holds contrast; the edges hold fine detail.`,
      widget: { id: 'mri-kspace' },
      tasks: ['Acquire only the centre of k-space. What does the image look like?', 'Acquire only the edges. What remains?', 'Skip every other line. What artefact appears, and why? (Aliasing: the field of view halves.)'],
    },
    cases: [
      {
        name: 'MRI: measuring k-space',
        problem: r`Image soft tissue (brain, joints, organs) in detail without ionising radiation.`,
        whyFourier: r`Hydrogen nuclei in a magnetic field precess at a frequency proportional to the field strength. Adding a **gradient** field makes that frequency depend on position, so the received radio signal is a sum of frequencies, one per location. That sum is literally a Fourier transform of the tissue density.`,
        how: [
          { text: 'A strong magnet aligns hydrogen nuclei; an RF pulse tips them so they precess and emit radio signals.' },
          { text: 'Gradients encode position as frequency and phase.', tex: r`f(x) = \frac{\gamma}{2\pi}(B_0 + G_x x)` },
          { text: 'Each received echo fills one line of k-space.', tex: r`S(k_x, k_y) = \iint\rho(x,y)e^{-i2\pi(k_xx + k_yy)}dx\,dy` },
          { text: 'When k-space is filled, an inverse 2-D FFT gives the image ρ(x, y).' },
          { text: 'Faster scans skip lines and recover them with parallel coils or compressed sensing.' },
        ],
        industry: ['Hospitals and radiology', 'Neuroscience (fMRI)', 'Sports medicine', 'Pharmaceutical research'],
      },
      {
        name: 'CT and ultrasound',
        problem: r`Reconstruct cross-sections from X-ray projections (CT) and measure blood flow (Doppler ultrasound).`,
        whyFourier: r`The **Fourier slice theorem** says the 1-D Fourier transform of a projection equals a line through the 2-D Fourier transform of the slice. Doppler ultrasound measures blood speed from the frequency shift of echoes.`,
        how: [
          { text: 'CT: take projections at many angles; FFT each projection.' },
          { text: 'Each FFT fills a radial line of the slice’s 2-D spectrum; filtered back-projection (with a ramp filter |f|) rebuilds the image.' },
          { text: 'Doppler: the echo from moving blood is shifted by Δf; an FFT of the echo signal shows the velocity distribution.', tex: r`\Delta f = \frac{2vf_0\cos\theta}{c}` },
        ],
        industry: ['CT scanners', 'Cardiology', 'Obstetrics', 'Vascular medicine'],
      },
    ],
    formulas: [{ label: 'k-space signal', tex: r`S(\mathbf k) = \int\rho(\mathbf r)e^{-i2\pi\mathbf k\cdot\mathbf r}d\mathbf r` }, { label: 'Image reconstruction', tex: r`\rho = \mathcal F^{-1}\{S\}` }],
    quiz: [
      { kind: 'mcq', prompt: 'What does an MRI scanner directly measure?', options: ['A photograph', 'The Fourier transform of the tissue (k-space)', 'X-ray absorption', 'Temperature'], answer: 1, explanation: 'The image comes from an inverse FFT.' },
      { kind: 'mcq', prompt: 'The centre of k-space mainly holds…', options: ['fine edges', 'overall contrast and large shapes', 'noise only', 'colour'], answer: 1, explanation: 'Low spatial frequencies.' },
      { kind: 'mcq', prompt: 'Skipping every other k-space line causes…', options: ['a brighter image', 'aliasing (fold-over) of the image', 'better resolution', 'nothing'], answer: 1, explanation: 'Halving the sampling density in k halves the field of view.' },
    ],
    summary: ['MRI measures k-space, the Fourier transform of the body.', 'Centre = contrast, edges = detail; inverse FFT gives the image.', 'CT uses the Fourier slice theorem; ultrasound uses Doppler shifts.'],
  },

  'app-wireless': {
    kind: 'application',
    intro: r`Wireless communication is Fourier analysis in action. Each radio station, Wi-Fi network or phone cell is assigned a **frequency band**. Transmitters use **modulation** (the frequency-shift property) to move information up to a carrier frequency, and receivers move it back down and filter out everything else. Modern systems (Wi-Fi, 4G, 5G) go further: they split data across hundreds of **orthogonal subcarriers** created directly with the FFT.`,
    demo: {
      text: r`AM tuner: several stations share the air at different carriers; tune the receiver and hear only one. OFDM: bits are placed on orthogonal subcarriers with an inverse FFT, sent through a noisy channel, and recovered with an FFT.`,
      widget: { id: 'modulation', props: { mode: 'am' } },
      tasks: ['Tune between two stations. What does the receiver output when the tuner sits between carriers?', 'Switch to OFDM and raise the channel noise until bit errors appear.', 'In OFDM, why do the overlapping subcarrier spectra not interfere?'],
    },
    cases: [
      {
        name: 'Radio signals: AM and FM',
        problem: r`Many stations must share the same air without interfering, and audio (0–15 kHz) cannot be radiated efficiently by small antennas.`,
        whyFourier: r`Multiplying by a carrier shifts the audio spectrum up to the carrier frequency (the **modulation property**). Different carriers put stations in different bands; a band-pass filter selects one.`,
        how: [
          { text: 'AM: multiply the audio by a carrier cosine.', tex: r`s(t) = \big(1 + m\,x(t)\big)\cos(2\pi f_ct)` },
          { text: 'Its spectrum is the audio spectrum copied to ±f_c.', tex: r`S(f) \ni \tfrac m2X(f \mp f_c)` },
          { text: 'The receiver band-pass filters around its chosen f_c, then demodulates (shifts back to 0 Hz).' },
          { text: 'FM instead varies the carrier frequency; its bandwidth follows Carson’s rule.', tex: r`B \approx 2(\Delta f + f_m)` },
        ],
        industry: ['Broadcast radio', 'Aviation and marine radio', 'Two-way radio', 'Amateur radio'],
      },
      {
        name: 'Wi-Fi and mobile networks: OFDM',
        problem: r`Send hundreds of megabits per second through channels with echoes (multipath) that smear fast symbols into each other.`,
        whyFourier: r`OFDM splits a fast stream into many slow parallel streams on **orthogonal** subcarriers spaced $1/T$ apart. Slow symbols tolerate echoes, and orthogonality lets subcarriers overlap in frequency without interfering. The modulator is simply an **inverse FFT** and the demodulator an **FFT**.`,
        how: [
          { text: 'Map bits to complex symbols (QAM) on each subcarrier k.' },
          { text: 'One inverse FFT creates the time-domain OFDM symbol.', tex: r`x[n] = \frac1N\sum_{k=0}^{N-1}X_ke^{i2\pi kn/N}` },
          { text: 'Add a cyclic prefix (a copy of the end) so echoes act as a circular convolution.' },
          { text: 'The receiver removes the prefix and takes an FFT. Each subcarrier has been multiplied by one complex channel gain H_k, which is easy to undo (equalisation).', tex: r`Y_k = H_kX_k + N_k` },
        ],
        industry: ['Wi-Fi (802.11a/g/n/ac/ax)', '4G LTE and 5G NR', 'Digital TV and radio (DVB, DAB)', 'DSL broadband'],
      },
    ],
    formulas: [{ label: 'Modulation property', tex: r`x(t)\cos 2\pi f_ct \leftrightarrow \tfrac12[X(f - f_c) + X(f + f_c)]` }, { label: 'OFDM subcarrier spacing', tex: r`\Delta f = 1/T_{\text{symbol}}` }],
    quiz: [
      { kind: 'mcq', prompt: 'Which Fourier property lets many radio stations share the air?', options: ['Parseval', 'Frequency shifting (modulation)', 'Conjugation', 'Zero padding'], answer: 1, explanation: 'Each station is shifted to its own carrier.' },
      { kind: 'mcq', prompt: 'In OFDM, the transmitter’s modulator is…', options: ['an FFT', 'an inverse FFT', 'a wavelet transform', 'a Laplace transform'], answer: 1, explanation: 'IFFT at the transmitter, FFT at the receiver.' },
      { kind: 'numeric', prompt: 'OFDM symbols last 3.2 µs (no prefix). Subcarrier spacing in kHz?', answer: 312.5, tolerance: 0.1, unit: 'kHz', explanation: '1/3.2 µs = 312.5 kHz (the classic Wi-Fi spacing).' },
    ],
    summary: ['Modulation shifts information to a carrier frequency.', 'Receivers band-pass filter and shift back down.', 'OFDM (Wi-Fi, 4G, 5G) uses IFFT/FFT and orthogonal subcarriers.'],
  },

  'app-radar': {
    kind: 'application',
    intro: r`Radar sends out radio pulses and listens for echoes. **Distance** comes from the echo delay, found by **correlating** the received signal with the transmitted pulse (a matched filter, computed with FFTs). **Speed** comes from the **Doppler shift** of the echo: a target moving towards the radar compresses the wave and raises its frequency, which shows up as a peak in an FFT across many pulses.`,
    demo: {
      text: r`Place two targets and set their distances and the speed of target 1. The range plot (correlation) finds the echoes; the Doppler spectrum finds the speed. Increase the noise to see how correlation pulls the echoes out.`,
      widget: { id: 'radar' },
      tasks: ['Move the two targets closer together. When do their peaks merge? Compare with the range resolution readout.', 'Change the speed. How does the Doppler peak move?', 'Raise the noise. Can you still detect both targets?'],
    },
    cases: [
      {
        name: 'Range by matched filtering',
        problem: r`Measure distance precisely and detect weak echoes buried in noise.`,
        whyFourier: r`Correlating with the transmitted pulse maximises signal-to-noise ratio (matched filter). Doing it with FFTs is fast. Range resolution depends on **bandwidth**: wide-band chirps give fine resolution even with long pulses (pulse compression).`,
        how: [
          { text: 'Transmit a pulse or chirp s(t).' },
          { text: 'Correlate the received signal with s(t), via FFT: R = F⁻¹{X·conj(S)}.' },
          { text: 'A peak at delay τ gives the distance.', tex: r`d = \frac{c\tau}{2}` },
          { text: 'Range resolution.', tex: r`\Delta d = \frac{c}{2B}` },
        ],
        industry: ['Air-traffic control', 'Automotive radar (adaptive cruise, collision avoidance)', 'Weather radar', 'Defence and maritime'],
      },
      {
        name: 'Speed by Doppler FFT',
        problem: r`Measure how fast targets approach or recede, and separate moving targets from stationary clutter.`,
        whyFourier: r`The Doppler shift is a frequency. Over a train of pulses, the echo phase rotates at the Doppler frequency, and an FFT across pulses turns that rotation into a peak.`,
        how: [
          { text: 'Send M pulses at repetition frequency PRF.' },
          { text: 'At each range, take the M echo samples and FFT them.' },
          { text: 'The peak frequency gives the radial speed.', tex: r`f_D = \frac{2v}{\lambda}\ \Rightarrow\ v = \frac{f_D\lambda}{2}` },
          { text: 'Stationary clutter sits at f_D = 0 and can be filtered out.' },
        ],
        industry: ['Police speed radar', 'Automotive radar', 'Weather (wind) radar', 'Sports ball tracking'],
      },
    ],
    formulas: [{ label: 'Range', tex: r`d = c\tau/2` }, { label: 'Range resolution', tex: r`\Delta d = c/(2B)` }, { label: 'Doppler shift', tex: r`f_D = 2v/\lambda` }],
    quiz: [
      { kind: 'numeric', prompt: 'An echo returns after 2 µs. Distance in metres? (c = 3×10⁸ m/s)', answer: 300, tolerance: 0.1, unit: 'm', explanation: 'd = cτ/2 = 3e8 × 2e−6 / 2 = 300 m.' },
      { kind: 'numeric', prompt: 'What bandwidth gives 0.15 m range resolution? (in MHz)', answer: 1000, tolerance: 1, unit: 'MHz', explanation: 'B = c/(2Δd) = 3e8/0.3 = 1 GHz.' },
      { kind: 'mcq', prompt: 'A target moving towards the radar produces…', options: ['a lower echo frequency', 'a higher echo frequency', 'no echo', 'a longer delay only'], answer: 1, explanation: 'Positive Doppler shift.' },
    ],
    summary: ['Distance from echo delay via correlation (matched filter).', 'Range resolution c/(2B) depends on bandwidth.', 'Speed from the Doppler shift via an FFT across pulses.'],
  },

  'app-vibration': {
    kind: 'application',
    intro: r`Everything that shakes, from bridges and engines to the Earth itself, can be studied with Fourier analysis. A vibration spectrum shows which frequencies dominate, and those frequencies point to causes: a shaft’s rotation speed, a gear’s tooth count, a building’s natural frequency, or the layered structure of the ground.`,
    demo: {
      text: r`Rotating machine: add imbalance, misalignment and bearing damage and watch characteristic peaks appear at 1×, 2×, 3× the shaft speed and at bearing frequencies. Earthquake: see how a building responds most strongly near its natural frequency.`,
      widget: { id: 'vibration' },
      tasks: ['Increase imbalance. Which peak grows?', 'Add misalignment. Which harmonics appear?', 'In earthquake mode, move the building’s natural frequency into the strongest part of the ground-motion spectrum. What happens to the response?'],
    },
    cases: [
      {
        name: 'Vibration analysis and predictive maintenance',
        problem: r`Detect developing faults in motors, pumps, turbines and gearboxes before they fail.`,
        whyFourier: r`Each fault vibrates at a characteristic frequency related to shaft speed. In the raw signal they overlap; in the spectrum they separate into recognisable peaks.`,
        how: [
          { text: 'Mount accelerometers on bearings; sample at several kHz.' },
          { text: 'Take windowed, averaged FFTs to get a stable spectrum.' },
          { text: 'Track peaks: 1× (imbalance), 2×/3× (misalignment), gear-mesh frequency (teeth × speed), bearing defect frequencies.' },
          { text: 'Use envelope analysis to reveal repetitive bearing impacts.' },
          { text: 'Alarm when peak levels trend upwards; schedule repairs.' },
        ],
        industry: ['Power generation', 'Oil and gas', 'Manufacturing', 'Wind turbines', 'Rail and aviation'],
      },
      {
        name: 'Seismology',
        problem: r`Locate earthquakes, measure their size, and learn the structure of the Earth.`,
        whyFourier: r`Different seismic waves and ground layers act on different frequencies. Spectra reveal the source size (corner frequency), site amplification, and distinguish earthquakes from explosions.`,
        how: [
          { text: 'Record ground motion at many stations.' },
          { text: 'Compute spectra and spectrograms of each record.' },
          { text: 'Fit source spectra to estimate magnitude and rupture size; compare horizontal/vertical spectra for site response.' },
          { text: 'Use cross-correlation of ambient noise between stations to image the subsurface.' },
        ],
        industry: ['Earthquake monitoring', 'Oil and gas exploration', 'Nuclear test monitoring', 'Volcanology'],
      },
      {
        name: 'Mechanical and structural engineering',
        problem: r`Ensure bridges, buildings and machines do not resonate dangerously.`,
        whyFourier: r`A structure responds most strongly when excitation matches one of its **natural frequencies**. Modal analysis finds these frequencies from measured frequency response functions.`,
        how: [
          { text: 'Tap the structure with an instrumented hammer (a broadband impulse) and measure the response.' },
          { text: 'Compute the frequency response function from the two spectra.', tex: r`H(f) = \frac{Y(f)}{X(f)}` },
          { text: 'Peaks of |H| are natural frequencies; their widths give damping.' },
          { text: 'Redesign or add dampers so operating frequencies avoid resonances.' },
        ],
        industry: ['Civil engineering', 'Automotive NVH', 'Aerospace', 'Consumer electronics'],
      },
    ],
    formulas: [{ label: 'Shaft frequency', tex: r`f_{1\times} = \frac{\text{RPM}}{60}` }, { label: 'Single-degree-of-freedom resonance', tex: r`|H(f)| = \frac{1}{\sqrt{(1 - r^2)^2 + (2\zeta r)^2}},\quad r = f/f_n` }],
    quiz: [
      { kind: 'numeric', prompt: 'A motor runs at 3000 RPM. What is its 1× vibration frequency?', answer: 50, tolerance: 0, unit: 'Hz', explanation: '3000/60 = 50 Hz.' },
      { kind: 'mcq', prompt: 'A strong 1× peak usually indicates…', options: ['imbalance', 'bearing damage', 'electrical noise', 'nothing'], answer: 0, explanation: 'Imbalance produces a once-per-revolution force.' },
      { kind: 'mcq', prompt: 'A building is most at risk when ground motion is strong near…', options: ['0 Hz', 'its natural frequency', 'the Nyquist frequency', '1 kHz'], answer: 1, explanation: 'Resonance amplifies the response.' },
    ],
    summary: ['Fault types have characteristic frequencies (1×, 2×, bearing, gear mesh).', 'Seismology uses spectra for source size, site response and imaging.', 'Modal analysis finds natural frequencies via H(f) = Y/X.'],
  },

  'app-power': {
    kind: 'application',
    intro: r`The electricity grid runs at a single frequency, 50 Hz or 60 Hz. Modern electronic loads (phone chargers, LED drivers, computers, variable-speed motor drives) draw current in short pulses instead of smooth sine waves. Fourier analysis shows that distorted current as a fundamental plus **harmonics** at 3×, 5×, 7× … the grid frequency. Harmonics heat transformers, overload neutral wires and disturb other equipment, so they are measured and limited.`,
    demo: {
      text: r`Choose a load. The current waveform and its harmonic spectrum appear, together with the total harmonic distortion (THD). Build your own waveform in Custom mode.`,
      widget: { id: 'power-harmonics' },
      tasks: ['Compare the kettle with the LED lamps. Which has higher THD, and why?', 'Which harmonics dominate for single-phase electronic loads?', 'In Custom mode, find a mix with THD under 5%.'],
    },
    cases: [
      {
        name: 'Power quality and harmonics',
        problem: r`Electronic loads draw non-sinusoidal current, causing overheating, nuisance tripping and voltage distortion.`,
        whyFourier: r`A periodic current is exactly described by its Fourier series on the grid frequency. Each harmonic has a predictable effect (e.g. triplen harmonics add up in the neutral), so standards limit individual harmonic levels and THD.`,
        how: [
          { text: 'Sample voltage and current synchronously, e.g. 10 cycles (200 ms at 50 Hz).' },
          { text: 'FFT the window; harmonics fall exactly on bins because the window holds whole cycles.' },
          { text: 'Compute THD and individual harmonic levels.', tex: r`\text{THD} = \frac{\sqrt{\sum_{h\ge2}I_h^2}}{I_1}` },
          { text: 'Mitigate with filters (passive LC traps or active filters that inject cancelling harmonics) or power-factor-correction circuits.' },
        ],
        industry: ['Utilities', 'Data centres', 'Industrial plants', 'Electric-vehicle charging', 'Renewable inverters'],
      },
      {
        name: 'Electrical signal analysis and protection',
        problem: r`Measure power, detect faults and keep the grid frequency stable.`,
        whyFourier: r`Protection relays estimate the 50/60 Hz phasor (amplitude and phase) of voltages and currents in real time; that is a one-bin DFT. Phasor measurement units (PMUs) timestamp these phasors across the grid.`,
        how: [
          { text: 'Sample each signal at e.g. 32–256 samples per cycle.' },
          { text: 'Compute the fundamental phasor with a sliding one-cycle DFT.', tex: r`\tilde V = \frac{2}{N}\sum_{n=0}^{N-1}v[n]e^{-i2\pi n/N}` },
          { text: 'Compare current phasors at both ends of a line (differential protection) or track frequency drift.' },
          { text: 'Trip breakers within a few cycles if a fault is detected.' },
        ],
        industry: ['Transmission and distribution', 'Smart grids', 'Microgrids', 'Industrial protection'],
      },
    ],
    formulas: [{ label: 'THD', tex: r`\text{THD} = \sqrt{\textstyle\sum_{h\ge2}I_h^2}\,/\,I_1` }, { label: 'RMS from harmonics (Parseval)', tex: r`I_{\text{rms}} = \sqrt{\textstyle\sum_h I_{h,\text{rms}}^2}` }],
    quiz: [
      { kind: 'numeric', prompt: 'On a 60 Hz grid, what is the 5th harmonic frequency?', answer: 300, tolerance: 0, unit: 'Hz', explanation: '5 × 60 = 300 Hz.' },
      { kind: 'numeric', prompt: 'I₁ = 10 A, I₃ = 3 A, I₅ = 4 A. THD in percent?', answer: 50, tolerance: 0.01, unit: '%', explanation: '√(9 + 16)/10 = 5/10 = 50%.' },
      { kind: 'mcq', prompt: 'Why does a power analyser use exactly whole cycles in its FFT window?', options: ['To save memory', 'So every harmonic falls exactly on a bin, avoiding leakage', 'Because of Nyquist', 'It does not matter'], answer: 1, explanation: 'Whole cycles → harmonics on bins.' },
    ],
    summary: ['Non-linear loads create harmonics of the grid frequency.', 'THD summarises harmonic content.', 'Relays and PMUs compute fundamental phasors with one-bin DFTs.'],
  },

  'app-dsp-ml': {
    kind: 'application',
    intro: r`**Digital signal processing (DSP)** is the engineering discipline built on everything in this course: sampling, the DFT and FFT, filtering, convolution and spectral analysis, running on processors in almost every electronic device. **Machine learning** builds on it too. Spectral features (spectrograms, mel bands, MFCCs) are standard inputs for audio and sensor models, convolutional neural networks are banks of learned filters, and Fourier methods appear inside modern architectures for speed and long-range modelling.`,
    demo: {
      text: r`A small classifier labels sounds using only Fourier features (energy in a few frequency bands). Add background noise and watch accuracy drop, and see which features separate the classes.`,
      widget: { id: 'spectral-classifier' },
      tasks: ['At zero noise, which classes are easiest to tell apart, and from which bands?', 'Raise the noise until accuracy drops below 80%.', 'Why would a raw-waveform classifier need far more examples than one using spectra?'],
    },
    cases: [
      {
        name: 'Digital signal processing in devices',
        problem: r`Process audio, radio, sensor and image data in real time on low-power chips.`,
        whyFourier: r`The FFT makes spectral analysis and long filters cheap; frequency-domain thinking makes filter design, modulation and compression systematic.`,
        how: [
          { text: 'Sample with an ADC after an anti-aliasing filter.' },
          { text: 'Process with FIR/IIR filters, FFTs and windowed spectra.' },
          { text: 'Use fast convolution (overlap-add with FFTs) for long filters such as reverb.', tex: r`y = \mathcal F^{-1}\{\mathcal F\{x\}\cdot\mathcal F\{h\}\}` },
          { text: 'Convert back with a DAC and reconstruction filter.' },
        ],
        industry: ['Smartphones', 'Hearing aids', 'Automotive', 'Telecommunications', 'Medical devices'],
      },
      {
        name: 'Machine learning and deep learning',
        problem: r`Recognise speech, sounds, machine faults, heart rhythms or images from raw data.`,
        whyFourier: r`Spectral representations make the important structure (pitch, formants, vibration peaks) explicit and robust to shifts, so models learn faster with less data. Convolutions inside CNNs are filters; the convolution theorem allows FFT-based acceleration, and Fourier layers (as in Fourier neural operators and FNet-style models) mix information globally at $O(N\log N)$ cost.`,
        how: [
          { text: 'Compute log-mel spectrograms (audio) or band-energy features (vibration, EEG).' },
          { text: 'Train a classifier or CNN on these time–frequency images.' },
          { text: 'Augment data with spectral tricks (masking time or frequency bands).' },
          { text: 'In some architectures, replace attention or large convolutions with FFT-based mixing layers.' },
        ],
        industry: ['Voice assistants', 'Industrial predictive maintenance', 'Medical diagnostics (ECG/EEG)', 'Scientific machine learning'],
      },
    ],
    formulas: [{ label: 'Band-energy feature', tex: r`E_b = \sum_{k\in b}|X[k]|^2` }, { label: 'Convolution theorem (CNN acceleration)', tex: r`x * h = \mathcal F^{-1}\{XH\}` }],
    quiz: [
      { kind: 'mcq', prompt: 'Why are spectrograms popular inputs for audio neural networks?', options: ['They are smaller files', 'They expose frequency structure explicitly, so models learn with less data', 'They remove time information', 'Neural networks cannot read waveforms'], answer: 1, explanation: 'Important patterns become visible shapes.' },
      { kind: 'mcq', prompt: 'A convolutional layer in a CNN is essentially…', options: ['a bank of learned filters', 'a Fourier series', 'a sampling operation', 'a random number generator'], answer: 0, explanation: 'Convolution kernels are filters.' },
      { kind: 'mcq', prompt: 'What does overlap-add fast convolution rely on?', options: ['The convolution theorem and the FFT', 'Wavelets', 'Zero-crossing counts', 'The Laplace transform'], answer: 0, explanation: 'Multiply FFTs instead of convolving directly.' },
    ],
    summary: ['DSP = sampling, filtering, FFTs and spectral analysis in devices.', 'Spectral features make ML models efficient and robust.', 'CNNs are filter banks; FFTs accelerate and inspire modern architectures.'],
  },
}

export default lessons
