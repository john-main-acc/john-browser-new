import type { ArticleRecord } from './knowledge';

export const mathFrontierArticles: ArticleRecord[] = [
  // =========================================================================
  // RIEMANN ZETA & ANALYTIC NUMBER THEORY (7 articles)
  // =========================================================================
  {
    id: 'math-riemann-zeta-function',
    title: 'The Riemann zeta function ζ(s) and how it works',
    formula: '\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} = \\prod_{p\\text{ prime}} \\frac{1}{1 - p^{-s}}\\quad (\\operatorname{Re}(s) > 1)',
    category: ['math'],
    keywords: [
      'zeta function',
      'riemann zeta function',
      'how zeta function works',
      'euler product',
      'dirichlet series',
      'basel problem',
      'prime numbers',
      'riemann hypothesis',
    ],
    short: 'A famous math bridge that links adding up fractions of every whole number to multiplying pieces built from every prime number.',
    answer:
      'when you plug in a number $s$ whose real part is bigger than $1$, the Riemann zeta function $\\zeta(s) = \\sum_{n=1}^{\\infty} n^{-s}$ adds up $1 + 1/2^s + 1/3^s + \\dots$ forever. because every whole number splits into one unique set of prime building blocks, Leonhard Euler proved this endless sum equals an endless product over every prime number, turning hard questions about primes into smooth wave math.',
    body: String.raw`<h2>from every whole number to every prime at once</h2>
<p>when $s = 1$, adding $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \dots$ grows slowly forever without ever stopping. whenever $s$ is larger than $1$, the fractions shrink fast enough to settle onto one exact number—famously giving Leonhard Euler's surprise answer $\zeta(2) = \sum_{n=1}^\infty \frac{1}{n^2} = \frac{\pi^2}{6}$.</p>
<p>Euler noticed something even bigger: every whole number can be built in only one way by multiplying prime numbers together (like $12 = 2 \times 2 \times 3$). if you expand each prime piece $\frac{1}{1 - p^{-s}} = 1 + p^{-s} + p^{-2s} + \dots$ and multiply those together across every prime $p \in \{2, 3, 5, 7, 11, \dots\}$, every single whole number fraction $\frac{1}{n^s}$ shows up once and only once:</p>
<div class="formula">\sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p\text{ prime}} \left(1 - \frac{1}{p^s}\right)^{-1}, \qquad \operatorname{Re}(s) > 1</div>
<h2>why complex numbers s = σ + it turn primes into waves</h2>
<p>in 1859 Bernhard Riemann tried plugging in 2D complex numbers $s = \sigma + it$ instead of plain real numbers. using the wave rule $n^{-(\sigma + it)} = n^{-\sigma}(\cos(t\ln n) - i\sin(t\ln n))$, the real part $\sigma$ controls how fast each piece shrinks, while the imaginary height $t$ makes every number spin like a clock hand at its own rhythm $\ln n$. how all those spinning waves boost or cancel each other hides the exact pattern of the prime numbers.</p>
<div class="note">instant proof that primes never run out: because $\zeta(1)$ grows to infinity, while multiplying a finite list of primes could only ever give a finite answer, there must be endlessly many prime numbers!</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\zeta(s)$ (the Riemann zeta function):</b> a smooth math machine that takes a complex number $s$ and ties together whole numbers and prime numbers.</li>
<li><b>$s = \sigma + it$ (the 2D complex input):</b> has two parts—the sideways real part $\sigma = \operatorname{Re}(s)$ that makes pieces shrink ($n^{-\sigma}$), and the up-and-down imaginary part $t = \operatorname{Im}(s)$ that makes pieces spin like waves.</li>
<li><b>$\sum_{n=1}^{\infty} \frac{1}{n^s}$ (the endless whole-number sum):</b> adds up $1/n^s$ for every whole number $n = 1, 2, 3, \dots$; settles to a finite number whenever $\sigma > 1$.</li>
<li><b>$\prod_{p\text{ prime}} (1 - p^{-s})^{-1}$ (Euler's prime product):</b> multiplies one piece for every prime number $p = 2, 3, 5, 7, \dots$; equals the whole-number sum because every whole number breaks into unique prime pieces.</li>
</ul>`,
    learn: [
      'Analytic continuation of ζ(s) and the functional equation',
      'The Riemann Hypothesis: nontrivial zeros on the critical line Re(s) = 1/2',
      'Prime Number Theorem and zeta zeros as prime music',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-zeta-analytic-continuation',
    title: 'Analytic continuation of ζ(s) and the functional equation',
    formula: '\\zeta(s) = 2^s \\pi^{s-1} \\sin\\left(\\frac{\\pi s}{2}\\right)\\Gamma(1-s)\\zeta(1-s),\\qquad \\zeta(-1) = -\\frac{1}{12}',
    category: ['math'],
    keywords: [
      'analytic continuation',
      'zeta function',
      'functional equation',
      'zeta(-1) = -1/12',
      'trivial zeros',
      'mellin transform',
      'gamma function',
    ],
    short: 'How mathematicians smoothly extend $\\zeta(s)$ across the entire complex map, uncovering mirror symmetry around $\\frac{1}{2}$ and the famous value $-\\frac{1}{12}$.',
    answer:
      'even though the starting sum $\\sum n^{-s}$ only settles down when $\\operatorname{Re}(s) > 1$, there is one and only one smooth complex curve that matches it there and reaches across the rest of the map (leaving out only the spike at $s = 1$). its mirror rule connects $s$ to $1 - s$, creates simple zeros at $-2, -4, -6, \\dots$, and assigns the famous smooth value $\\zeta(-1) = -1/12$.',
    body: String.raw`<h2>stretching the curve smoothly past the right side</h2>
<p>smooth complex curves are surprisingly rigid—if two smooth curves match on one whole region like $\operatorname{Re}(s) > 1$, they are forced to match everywhere else they go. by flipping signs back and forth with $\eta(s) = \sum_{n=1}^\infty (-1)^{n-1} n^{-s} = (1 - 2^{1-s})\zeta(s)$, the formula already works all the way down to $\operatorname{Re}(s) > 0$. Riemann's mirror formula then extends $\zeta(s)$ across the entire complex plane except for the single blow-up point at $s = 1$:</p>
<div class="formula">\xi(s) = \frac{1}{2}s(s-1)\pi^{-s/2}\Gamma\!\left(\frac{s}{2}\right)\zeta(s) = \xi(1-s)</div>
<h2>what ζ(-1) = -1/12 really means</h2>
<p>if you naively plug $s = -1$ into the starting sum, you get $1 + 2 + 3 + 4 + \dots$, which obviously shoots off to infinity in regular adding. instead, $-1/12$ is the height of the <b>one unique smooth extension</b> of $\zeta(s)$ when you follow the curve smoothly over to $s = -1$. amazingly, that exact same $-1/12$ value shows up in real physics when calculating tiny quantum vacuum forces between metal plates and in string theory.</p>
<p>at the same time, the $\sin(\pi s / 2)$ wave hits zero at every negative even number $s = -2, -4, -6, \dots$. those easy zeros are called the <b>trivial zeros</b>, leaving a narrow vertical band $0 \le \operatorname{Re}(s) \le 1$—the critical strip—where all the mysterious nontrivial zeros have to hide.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$2^s \pi^{s-1} \sin(\frac{\pi s}{2})$ (the mirror wave factor):</b> scales the curve and makes it hit zero cleanly at every negative even number $s = -2, -4, -6, \dots$ (the trivial zeros).</li>
<li><b>$\Gamma(1 - s)$ (the smooth factorial function):</b> extends ordinary factorials ($\Gamma(n) = (n-1)!$) to fractions and complex numbers, keeping both sides of the mirror rule balanced.</li>
<li><b>$\zeta(1 - s)$ (the mirrored zeta value):</b> links any point $s$ on one side of $\frac{1}{2}$ directly to its mirror twin $1 - s$ on the opposite side.</li>
<li><b>$\xi(s)$ (the balanced xi function):</b> a dressed-up version of $\zeta(s)$ that cancels the spike at $s = 1$ so the left and right sides match perfectly: $\xi(s) = \xi(1 - s)$.</li>
<li><b>$\zeta(-1) = -\frac{1}{12}$ (smooth extension value):</b> the value of the extended zeta curve at $s = -1$—not regular endless adding, but a smooth continuation that still appears in quantum physics.</li>
</ul>`,
    learn: [
      'The Riemann zeta function ζ(s) and how it works',
      'The Riemann Hypothesis: nontrivial zeros on the critical line Re(s) = 1/2',
      'Vacuum fluctuations and the Casimir effect',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-riemann-hypothesis',
    title: 'The Riemann Hypothesis: nontrivial zeros on the critical line Re(s) = 1/2',
    formula: '\\zeta(\\rho) = 0 \\;\\text{with}\\; 0 < \\operatorname{Re}(\\rho) < 1 \\implies \\operatorname{Re}(\\rho) = \\frac{1}{2}',
    category: ['math'],
    keywords: [
      'riemann hypothesis',
      'critical line',
      'critical strip',
      'nontrivial zeros',
      'millennium prize',
      'prime numbers',
      'zeta function',
    ],
    short: 'Math’s most famous unsolved million-dollar puzzle, guessing that every hidden zero of $\\zeta(s)$ sits squarely on the middle line $\\operatorname{Re}(s) = \\frac{1}{2}$.',
    answer:
      'guessed by Bernhard Riemann in 1859, the Riemann Hypothesis says that every hidden zero $\\rho$ of $\\zeta(s)$ inside the narrow band $0 < \\operatorname{Re}(s) < 1$ sits right on the center line where the real part is exactly $\\frac{1}{2}$. computers have checked over 10 trillion zeros and every single one sits on that line, yet nobody has proved it must always be true.',
    body: String.raw`<h2>inside the narrow middle band</h2>
<p>because Euler's prime product $\prod_p (1 - p^{-s})^{-1}$ has no pieces equal to zero when $\operatorname{Re}(s) > 1$, there cannot be any zeros to the right of $1$. by the mirror rule $\xi(s) = \xi(1-s)$, there cannot be any nontrivial zeros to the left of $0$ either, and later proofs ruled out the two edges $0$ and $1$. every mystery zero is trapped inside the vertical strip $0 \lt \operatorname{Re}(s) \lt 1$:</p>
<div class="formula">\rho = \frac{1}{2} + i\gamma_k \qquad (\gamma_1 \approx 14.134725,\; \gamma_2 \approx 21.022040,\; \gamma_3 \approx 25.010858,\dots)</div>
<h2>why the middle line controls how neat prime numbers are</h2>
<p>if every mystery zero truly sits right on the center line $\operatorname{Re}(\rho) = \frac{1}{2}$, then the bumps in how prime numbers are spaced out stay as small and balanced as possible—about as even as flipping a fair coin, staying within $O(\sqrt{x}\ln x)$ of the smooth Prime Number estimate.</p>
<p>in a wild twist, Hugh Montgomery and Freeman Dyson noticed that the gaps between the zeta zeros follow the exact same spacing pattern as energy levels inside heavy atomic nuclei—hinting that some still-undiscovered quantum wave system might be playing the notes of the prime numbers.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\rho = \frac{1}{2} + i\gamma_k$ (a hidden / nontrivial zero):</b> a complex spot inside the middle strip where $\zeta(\rho) = 0$; the guess says its sideways real part is always exactly $\frac{1}{2}$.</li>
<li><b>$0 \lt \operatorname{Re}(\rho) \lt 1$ (the critical strip):</b> the narrow vertical band trapping all hidden zeros; the middle line $\operatorname{Re}(\rho) = \frac{1}{2}$ cuts it right down the center.</li>
<li><b>$\gamma_k$ (the heights of the zeros):</b> the upward positions along the line ($\gamma_1 \approx 14.1347, \gamma_2 \approx 21.0220, \dots$) that set the rhythms of the prime-number waves.</li>
<li><b>$\pi(x), \operatorname{Li}(x), O(\sqrt{x}\ln x)$ (prime error size):</b> keeping all zeros on the $\frac{1}{2}$ line guarantees the real prime count $\pi(x)$ stays tightly close to the smooth guess $\operatorname{Li}(x)$.</li>
</ul>`,
    learn: [
      'Prime Number Theorem and zeta zeros as prime music',
      'The Riemann zeta function ζ(s) and how it works',
      'Analytic continuation of ζ(s) and the functional equation',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-prime-counting-zeta-music',
    title: 'Prime Number Theorem and zeta zeros as prime music',
    formula: '\\pi(x) \\sim \\operatorname{Li}(x) = \\int_2^x \\frac{dt}{\\ln t},\\qquad \\psi(x) = x - \\sum_{\\rho} \\frac{x^\\rho}{\\rho} - \\ln(2\\pi)',
    category: ['math'],
    keywords: [
      'prime number theorem',
      'logarithmic integral',
      'explicit formula',
      'riemann zeros',
      'prime counting function',
      'zeta function',
    ],
    short: 'How Riemann’s exact formula rebuilds the bumpy staircase of prime numbers by stacking sound-like waves from the zeta zeros.',
    answer:
      'Carl Friedrich Gauss noticed as a teenager that around any big number $x$, roughly $1/\\ln x$ of the numbers are prime, giving the smooth estimate $\\pi(x) \\sim \\operatorname{Li}(x)$. Riemann went even further and found an exact formula that rebuilds every sharp step up at every prime by adding together smooth waves tuned to the zeros $\\rho$ of $\\zeta(s)$.',
    body: String.raw`<h2>from a smooth guess to the exact prime staircase</h2>
<p>if you zoom far out, the count of primes up to $x$, written $\pi(x)$, closely follows Gauss's smooth curve $\operatorname{Li}(x) \approx x/\ln x$. yet Riemann found an exact recipe that connects a prime-counting staircase $\psi(x) = \sum_{p^k \le x}\ln p$ straight to every hidden zero $\rho = \beta + i\gamma$ of $\zeta(s)$:</p>
<div class="formula">\psi(x) = x - \sum_{\rho} \frac{x^\rho}{\rho} - \ln(2\pi) - \frac{1}{2}\ln(1 - x^{-2})</div>
<h2>hearing the music of the primes</h2>
<p>rewriting $x^\rho = x^{\beta}\bigl(\cos(\gamma \ln x) + i\sin(\gamma \ln x)\bigr)$ shows why mathematicians call the zeta zeros the "music of the primes." the plain $x$ term is a straight smooth ramp, and each matching pair of zeros $\frac{1}{2} \pm i\gamma_k$ adds a musical ripple on top. when you layer hundreds of those ripples together, their ups and downs carve out crisp flat steps and sharp vertical jumps right at $2, 3, 5, 7, 11, 13\dots$!</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\pi(x)$ (prime counter):</b> simply counts how many prime numbers are less than or equal to $x$.</li>
<li><b>$\operatorname{Li}(x) = \int_2^x \frac{dt}{\ln t}$ (smooth prime estimate):</b> adds up the rough chance $1/\ln t$ that a number near $t$ is prime to predict the total count.</li>
<li><b>$\sim$ (matches in the long run):</b> means the ratio $\pi(x)/\operatorname{Li}(x)$ gets closer and closer to $1$ as $x$ grows huge.</li>
<li><b>$\psi(x)$ (weighted prime staircase):</b> a step graph that jumps up by $\ln p$ every time you pass a prime or a power of a prime ($p^k \le x$).</li>
<li><b>$-\sum_\rho \frac{x^\rho}{\rho}$ (the musical zero waves):</b> adds a wave for every hidden zero $\rho$ of $\zeta(s)$ to carve the exact staircase jumps where primes appear.</li>
<li><b>$-\ln(2\pi) - \frac{1}{2}\ln(1-x^{-2})$ (small leftover tune-up):</b> a fixed starting offset plus a tiny tail coming from the easy negative even zeros $-2, -4, -6, \dots$.</li>
</ul>`,
    learn: [
      'The Riemann Hypothesis: nontrivial zeros on the critical line Re(s) = 1/2',
      'Prime numbers',
      'Fourier transform, convolution, and decibel SNR',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-elliptic-curves-modular',
    title: 'Elliptic curves, modular forms, and Fermat’s Last Theorem',
    formula: 'y^2 = x^3 + ax + b\\;(4a^3 + 27b^2 \\neq 0),\\qquad x^n + y^n = z^n\\;(\\text{no }n\\ge 3\\text{ solutions})',
    category: ['math'],
    keywords: [
      'elliptic curves',
      'fermats last theorem',
      'modular forms',
      'andrew wiles',
      'taniyama shimura',
      'elliptic curve cryptography',
    ],
    short: 'Curved cubic shapes with a clever point-adding rule that keep internet logins safe and finally cracked a 358-year-old number puzzle.',
    answer:
      'an elliptic curve $y^2 = x^3 + ax + b$ lets you "add" any two points on the curve by drawing a straight line through them, creating fast, compact locks that protect modern websites and phones. in 1995 Andrew Wiles proved that all well-behaved elliptic curves match symmetric patterns called modular forms, which proved Fermat’s Last Theorem by showing no counterexample could exist.',
    body: String.raw`<h2>how adding points on a curve keeps data locked</h2>
<p>draw a straight line through any two points $P$ and $Q$ on the smooth curve $y^2 = x^3 + ax + b$. that line almost always hits the curve at one third point; flip that third point across the flat $x$-axis and you get a new point called $P + Q$. repeating this jump thousands of times is super fast one way yet practically impossible to guess backward, which is how tiny elliptic-curve keys secure HTTPS websites and smartphones.</p>
<h2>the surprise bridge that solved fermat's puzzle</h2>
<p>for 358 years, nobody could prove Fermat's scribbled claim that $x^n + y^n = z^n$ has no whole-number solutions once the power $n$ is $3$ or higher. in the 1980s, Gerhard Frey and Ken Ribet showed that if a sneaky solution ever existed, you could plug it in to build a twisted elliptic curve $y^2 = x(x - a^p)(x + b^p)$ that was too weird to match any symmetric <i>modular form</i>. Andrew Wiles and Richard Taylor then proved that every such elliptic curve <i>must</i> match a modular form—proving once and for all that no Fermat solution can exist.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$x, y$ (point positions):</b> coordinates of points lying on the curve using fractions, real numbers, or wrap-around clock numbers used in encryption.</li>
<li><b>$a, b$ (shape numbers):</b> two fixed numbers you pick to decide the exact bends and loops of the curve.</li>
<li><b>$4a^3 + 27b^2 \neq 0$ (smoothness check):</b> guarantees the curve has no sharp spikes or self-crossing loops, so the line-drawing adding rule always works cleanly.</li>
<li><b>$x^n + y^n = z^n$ (Fermat's power equation):</b> works nicely for $n = 2$ (like $3^2 + 4^2 = 5^2$), but has zero positive whole-number answers for any $n \ge 3$.</li>
</ul>`,
    learn: [
      'The Riemann zeta function ζ(s) and how it works',
      'Factorization and divisors',
      'Topology, homeomorphisms, Euler characteristic, and the Poincaré conjecture',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-zeta-function-regularization',
    title: 'Zeta function regularization, operator determinants, and Hawking’s path integrals',
    formula: '\\zeta_A(s) = \\operatorname{Tr}(A^{-s}) = \\sum_{n=1}^{\\infty} \\lambda_n^{-s},\\qquad \\det_{\\text{reg}}(A) = \\exp\\!\\bigl(-\\zeta_A\'(0)\\bigr)',
    category: ['math', 'physics'],
    keywords: [
      'zeta function regularization',
      'functional determinant',
      'operator zeta function',
      'stephen hawking',
      'casimir effect',
      'zeta(-1) = -1/12',
      'quantum field theory',
      'laplacian eigenvalues',
    ],
    short: 'A clever smooth-extension trick that turns infinite sums of quantum wave energies into clean, testable finite answers for empty space and black holes.',
    answer:
      'in quantum physics, adding up the energy of every possible wave vibration often blows up to infinity. zeta function regularization builds a zeta-style sum $\\zeta_A(s) = \\sum_n \\lambda_n^{-s}$ out of those allowed energy levels $\\lambda_n$, extends it smoothly down to $s = 0$ or negative numbers, and pulls out a single clean finite answer—the exact tool Stephen Hawking used in 1977 to calculate black-hole warmth.',
    body: String.raw`<h2>turning an endless product into one clean number</h2>
<p>suppose you have a small list of positive energy numbers $\lambda_1, \dots, \lambda_k$. their total product $\prod \lambda_n$ can be written as $\exp(\sum \ln\lambda_n)$. if you define $\zeta_A(s) = \sum \lambda_n^{-s}$ and take its slope right at $s = 0$, the math rule $\frac{d}{ds}\lambda_n^{-s}\big|_{s=0} = -\ln\lambda_n$ automatically hands back $\ln(\prod \lambda_n) = -\zeta_A'(0)$.</p>
<p>in quantum field physics, a wave equation $A$ (like the kinetic wave rule $-\Delta + m^2$ inside a box or around a star) has endlessly many allowed frequencies $\lambda_n$ that grow larger and larger, so multiplying them directly explodes to infinity. however, the sum $\zeta_A(s) = \sum \lambda_n^{-s}$ settles down nicely when $\operatorname{Re}(s)$ is large, and extending that smooth curve back to $s = 0$ gives one clean finite replacement product:</p>
<div class="formula">\zeta_A(s) = \frac{1}{\Gamma(s)}\int_0^\infty t^{s-1}\operatorname{Tr}(e^{-tA})\,dt, \qquad \ln\det_{\zeta}(A) = -\zeta_A'(0)</div>
<h2>empty-space forces and hawking's 1977 black-hole paper</h2>
<p>even empty space hums with tiny quantum wave vibrations whose total energy starts out looking like $1 + 2 + 3 + \dots$. using smooth zeta continuation turns that into $\zeta(-1) = -\frac{1}{12}$ in 1D (which sets the famous 26 dimensions of simple string theory) and $\zeta(-3) = \frac{1}{120}$ between two close metal plates in 3D, predicting the real, measured Casimir pull $F/A = -\frac{\pi^2\hbar c}{240 d^4}$ without having to chop off high frequencies by hand.</p>
<p>in 1977, Stephen Hawking used this exact $-\zeta_A'(0)$ method on curved spacetime around black holes, deriving black-hole temperature and entropy cleanly while keeping the symmetries of physics intact.</p>
<div class="note">one subtle catch: unlike regular small tables of numbers, these infinite smooth-extension products do not always multiply cleanly ($\det_\zeta(AB)$ can differ slightly from $\det_\zeta(A)\det_\zeta(B)$), so physicists always double-check that real lab predictions do not depend on arbitrary unit scales.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$A$ (the wave-energy rule / operator):</b> a math machine (like $-\Delta + m^2$) that measures the allowed wave vibrations on a space or field.</li>
<li><b>$\lambda_n$ (allowed energy levels / eigenvalues):</b> the list of natural vibration levels ($n = 1, 2, 3, \dots$) that fit cleanly into the system.</li>
<li><b>$\zeta_A(s) = \operatorname{Tr}(A^{-s})$ (the system's zeta sum):</b> adds up $\lambda_n^{-s}$ across all vibration levels, built the same way as Riemann's zeta sum.</li>
<li><b>$\zeta_A'(0)$ (the slope at $s = 0$):</b> the smooth extended slope right at $s = 0$, standing in cleanly for $-\sum \ln \lambda_n$ without blowing up.</li>
<li><b>$\det_{\text{reg}}(A) = e^{-\zeta_A'(0)}$ (the regularized total product):</b> the clean finite value assigned to multiplying all the endless vibration levels together.</li>
<li><b>$F/A = -\frac{\pi^2\hbar c}{240 d^4}$ (Casimir force per area):</b> the tiny real inward push felt by two metal plates separated by gap $d$ in empty space.</li>
</ul>`,
    learn: [
      'Analytic continuation of ζ(s) and the functional equation',
      'Zeta-function universality: Voronin’s theorem inside the critical strip',
      'Hawking radiation',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },
  {
    id: 'math-zeta-function-universality',
    title: 'Zeta-function universality: Voronin’s theorem inside the critical strip',
    formula: '\\liminf_{T\\to\\infty}\\frac{1}{T}\\operatorname{meas}\\!\\left\\{t\\in[0,T] : \\sup_{s\\in U}\\bigl|\\zeta(s+it)-f(s)\\bigr| < \\varepsilon\\right\\} > 0',
    category: ['math'],
    keywords: [
      'zeta function universality',
      'voronin theorem',
      'critical strip',
      'non-vanishing holomorphic function',
      'bagchi theorem',
      'riemann hypothesis',
      'dense curve',
    ],
    short: 'Sergei Voronin’s mind-bending 1975 proof that $\\zeta(s)$ is a shapeshifter hiding nearly exact copies of every smooth non-zero curve inside its middle strip.',
    answer:
      'Voronin’s theorem proves something almost unbelievable: pick any smooth complex curve $f(s)$ that never touches zero on a small patch $U$ inside the right half of the middle strip ($\frac{1}{2} < \operatorname{Re}(s) < 1$), and pick any closeness target $\varepsilon > 0$. if you slide far enough up the vertical strip by some height $t$, $\zeta(s + it)$ copies your chosen curve $f(s)$ almost perfectly—and does so over and over again forever.',
    body: String.raw`<h2>one single function that copies almost every smooth curve</h2>
<p>ordinary math curves like sine waves or parabolas look pretty much the same no matter how far you travel along them. in 1975, mathematician Sergei Voronin stunned the world by proving that inside the right half of the critical strip $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$, the Riemann zeta function is a universal shapeshifter:</p>
<div class="formula">\forall\,\varepsilon \gt 0,\;\exists\, t \ge 0 \quad\text{such that}\quad \max_{s \in U} \bigl|\zeta(s + it) - f(s)\bigr| \lt \varepsilon</div>
<p>pick any solid, hole-free patch $U$ inside $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$ and draw any smooth complex curve $f(s)$ on it that never hits zero anywhere on that patch. no matter how tiny an error $\varepsilon$ you demand, somewhere higher up along the strip at height $t$, the values of $\zeta(s + it)$ match your drawing $f(s)$ everywhere across the patch—meaning spirals, waves, or practically any smooth pattern hide inside $\zeta(s)$!</p>
<h2>why it works, how often it happens, and the tie to riemann's guess</h2>
<ul>
<li><b>not even rare (Bagchi, 1981):</b> matching shifts $t$ do not just happen once—as you search higher and higher up to height $T$, a steady positive share of all heights gives a match.</li>
<li><b>why zero is off limits:</b> your target curve $f(s)$ is not allowed to touch zero. in fact, Bhaskar Bagchi proved that the Riemann Hypothesis is completely equivalent to $\zeta(s)$ being able to copy <i>itself</i>—because if $\zeta$ ever copied a curve with a zero inside $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$, $\zeta$ itself would have to have a zero off the $\frac{1}{2}$ line, disproving the Riemann Hypothesis!</li>
<li><b>the secret engine:</b> the prime numbers spin at completely independent speeds ($\ln 2, \ln 3, \ln 5, \dots$ never lock into simple repeating ratios), so sliding $t$ upward lets their waves line up in almost any combination you want.</li>
</ul>
<div class="note">how high do you have to look? even though Voronin guarantees a matching height $t$ always exists, the first height where a neat copy shows up is usually so unimaginably huge (towers of powers upon powers) that no computer could ever scroll that far.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$U$ (the small target window):</b> a closed, hole-free patch sitting strictly inside the right half of the middle strip $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$.</li>
<li><b>$f(s)$ (the smooth curve you want to copy):</b> any smooth complex function on $U$ that never equals $0$ anywhere on the patch.</li>
<li><b>$t \in [0, T]$ (how far up you slide):</b> the upward height along the strip where you look for a matching copy $\zeta(s + it)$.</li>
<li><b>$\sup_{s\in U} |\zeta(s+it)-f(s)| \lt \varepsilon$ (worst-case gap):</b> checks the biggest difference anywhere on the patch $U$ and makes sure even that worst spot is smaller than your tiny allowance $\varepsilon$.</li>
<li><b>$\liminf_{T\to\infty} \frac{1}{T}\operatorname{meas}\{\dots\} \gt 0$ (steady share of matches):</b> says the fraction of heights $t$ that match your target never shrinks away to zero as you look higher and higher.</li>
</ul>`,
    learn: [
      'The Riemann Hypothesis: nontrivial zeros on the critical line Re(s) = 1/2',
      'The Riemann zeta function ζ(s) and how it works',
      'Zeta function regularization, operator determinants, and Hawking’s path integrals',
    ],
    categoryLabels: ['math', 'riemann zeta & analytic number theory'],
    isOfficial: true,
  },

  // =========================================================================
  // TOPOLOGY, CHAOS & MODERN MATH (6 articles)
  // =========================================================================
  {
    id: 'math-topology-euler-poincare',
    title: 'Topology, Euler characteristic (V - E + F), and the Poincaré conjecture',
    formula: '\\chi = V - E + F = 2 - 2g',
    category: ['math'],
    keywords: [
      'topology',
      'euler characteristic',
      'genus',
      'poincare conjecture',
      'homeomorphism',
      'coffee mug donut',
      'perelman',
    ],
    short: 'Stretchy rubber-sheet math that ignores exact lengths and angles to count holes—leading to the proof of the Poincaré conjecture.',
    answer:
      'topology treats every shape as if it were made of soft clay or rubber that you can bend and stretch without tearing or gluing. no matter how you slice a closed surface into flat tiles, corners minus edges plus faces always equals the same number $\\chi = V - E + F = 2 - 2g$, which counts how many tunnel holes $g$ pass through it. Grigori Perelman used this kind of shape math to prove that any closed 3D space with no trapped loops must be a 3D sphere.',
    body: String.raw`<h2>why a coffee mug and a donut are twins</h2>
<p>in topology, a ball ($\chi = 2$, zero holes) and a cube count as the exact same shape because you can smoothly mold one into the other. a coffee mug and a donut ($\chi = 0$, one hole) are twins too—the mug's hollow cup pushes flat while its handle becomes the ring of the donut, and you can never get rid of that one hole without ripping or gluing the clay.</p>
<div class="formula">\chi_{\text{sphere}} = 2,\qquad \chi_{\text{torus}} = 0,\qquad \chi_{\text{two-hole}} = -2</div>
<h2>from loops on a ball to a 3D universe</h2>
<p>if you lay a rubber band on a soccer ball, you can always slide and shrink it down to a single dot; on a donut, a rubber band looped through the hole gets stuck. in 1904 Henri Poincaré asked whether the same rule holds one dimension higher: if every loop inside a closed 3D space can shrink to a point, must that space be a 3D sphere? a century later, Grigori Perelman used a heat-like smoothing rule called Ricci flow ($\partial_t g_{ij} = -2R_{ij}$) to iron out wrinkles and prove yes—and then famously turned down both the Fields Medal and the million-dollar prize.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\chi$ (Euler number):</b> a shape fingerprint that never changes when you stretch, squish, or re-tile a closed surface without tearing it.</li>
<li><b>$V, E, F$ (corners, edges, and flat faces):</b> how many corner points ($V$), straight lines ($E$), and flat tiles ($F$) cover the shape.</li>
<li><b>$g$ (number of holes / handles):</b> counts how many doughnut-style tunnels go through the shape ($g = 0$ for a ball gives $\chi = 2$; $g = 1$ for a donut gives $\chi = 0$).</li>
<li><b>$g_{ij}, R_{ij}$ (shape ruler and lumpiness):</b> describe how distances ($g_{ij}$) gradually smooth out over time $t$ by flattening bumpy curved spots ($R_{ij}$).</li>
</ul>`,
    learn: [
      'Differential geometry, Riemannian curvature tensors, and geodesics',
      'Graphene, Dirac fermions, and topological insulators',
      'Elliptic curves, modular forms, and Fermat’s Last Theorem',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
  {
    id: 'math-chaos-lorenz-butterflies',
    title: 'Chaos theory, Lorenz attractors, and Lyapunov exponents',
    formula: '|\\delta\\mathbf{x}(t)| \\approx |\\delta\\mathbf{x}(0)|\\,e^{\\lambda t}\\quad (\\lambda > 0)',
    category: ['math'],
    keywords: [
      'chaos theory',
      'lorenz attractor',
      'butterfly effect',
      'lyapunov exponent',
      'nonlinear dynamics',
      'deterministic chaos',
    ],
    short: 'How clean, exact math rules with zero randomness can still blow up tiny rounding differences into wildly different weather forecasts.',
    answer:
      'chaos does not mean rolling dice—it means a system follows completely fixed, exact rules yet stretches tiny starting differences apart exponentially fast ($e^{\\lambda t}$ with $\\lambda > 0$). because we can never measure starting conditions to infinite decimal places, long-term predictions go off track even while the system stays trapped inside a neat butterfly-shaped pattern.',
    body: String.raw`<h2>exact rules that still surprise you</h2>
<p>in 1961 weather scientist Edward Lorenz re-ran a computer weather test by typing a slightly rounded number, <code>0.506</code> instead of <code>0.506127</code>. even though the starting difference was less than one part in a thousand, the two weather runs soon looked nothing alike! boiling rising warm air down to three simple equations gave the famous two-wing Lorenz butterfly pattern:</p>
<div class="formula">\dot{x} = \sigma(y - x), \qquad \dot{y} = x(\rho - z) - y, \qquad \dot{z} = xy - \beta z</div>
<h2>why weather is hard to predict weeks ahead, yet climate is not</h2>
<p>chaotic systems do not wander off anywhere—their paths get pulled onto a bounded loop-like pattern that twists and folds back on itself without ever repeating the exact same track. that is why exact daily weather hits a hard forecast wall after about two weeks, while overall seasonal climate averages stay steady and predictable.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\delta\mathbf{x}(0), \delta\mathbf{x}(t)$ (starting gap and later gap):</b> how close two twin starting states begin, and how far apart they have drifted after time $t$.</li>
<li><b>$\lambda \gt 0$ (stretch rate / Lyapunov exponent):</b> measures how fast tiny errors double over time; any positive number ($\lambda > 0$) means the system is chaotic.</li>
<li><b>$x, y, z, \dot{x}, \dot{y}, \dot{z}$ (air flow, warmth, and their speeds):</b> track how fast warm air circulates ($x$), side-to-side temperature difference ($y$), vertical temperature tilt ($z$), and how quickly each changes over time.</li>
<li><b>$\sigma, \rho, \beta$ (fluid settings):</b> three fixed numbers describing the air's thickness ($\sigma = 10$), heating strength ($\rho = 28$), and box shape ($\beta = 8/3$).</li>
</ul>`,
    learn: [
      'Fractals, Hausdorff dimension, and the Mandelbrot set',
      'Navier–Stokes equations and Reynolds number',
      'Differential equations and phase portraits',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
  {
    id: 'math-fractals-mandelbrot',
    title: 'Fractals, Hausdorff dimension, and the Mandelbrot set',
    formula: 'z_{n+1} = z_n^2 + c,\\qquad D = \\frac{\\ln N}{\\ln(1/r)}',
    category: ['math'],
    keywords: [
      'fractals',
      'mandelbrot set',
      'julia set',
      'hausdorff dimension',
      'self similarity',
      'complex dynamics',
    ],
    short: 'Shapes full of endless jagged detail when you zoom in, whose roughness dimension sits right between a flat 1D line and a 2D surface.',
    answer:
      'a fractal is a shape that keeps revealing fresh twists and mini-copies of itself no matter how far you zoom in, giving it a fractional dimension $D$ between whole numbers. the famous Mandelbrot set colors every complex spot $c$ based on whether repeating the tiny rule $z_{n+1} = z_n^2 + c$ from $z_0 = 0$ stays trapped nearby forever or flies away to infinity.',
    body: String.raw`<h2>in-between dimensions and jagged coastlines</h2>
<p>if you double the size of a straight 1D line, you get $2^1 = 2$ copies; double a 2D square and you get $2^2 = 4$ copies; double a 3D cube and you get $2^3 = 8$ copies. now build the Koch snowflake by replacing the middle third of every line with a sharp triangle bump: shrinking your ruler to $1/3$ reveals $4$ smaller copies every time, giving an in-between dimension:</p>
<div class="formula">D = \frac{\ln 4}{\ln 3} \approx 1.2619</div>
<h2>how one tiny rule draws the mandelbrot set</h2>
<p>pick any 2D complex spot $c$ on the screen, start at $z_0 = 0$, and keep squaring and adding $c$ ($z \mapsto z^2 + c$). if the point stays trapped inside a circle of radius $2$ forever, paint that pixel black (inside the Mandelbrot set); if it flies away, color it by how fast it escapes. zooming into the lacy rim uncovers endless spirals, seahorse tails, and tiny baby copies of the whole shape.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$z_n, z_{n+1}$ (current and next hopping point):</b> the complex number you track step by step, starting from $z_0 = 0$.</li>
<li><b>$c \in \mathbb{C}$ (the test pixel spot):</b> the fixed complex location being checked; it belongs to the Mandelbrot set only if $|z_n|$ stays bounded forever (never passes $2$).</li>
<li><b>$D$ (roughness / fractal dimension):</b> a number that can be a fraction (like $1.26$), measuring how tightly a jagged curve fills up space between a smooth 1D line and a solid 2D patch.</li>
<li><b>$N, r$ (copy count and zoom step):</b> how many smaller look-alike copies ($N$) appear when you shrink your measuring ruler by fraction $r$ (for example, $N = 4$ and $r = 1/3$ on a Koch snowflake).</li>
</ul>`,
    learn: [
      'Chaos theory, Lorenz attractors, and Lyapunov exponents',
      'Complex numbers and arguments',
      'Topology, homeomorphisms, Euler characteristic, and the Poincaré conjecture',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
  {
    id: 'math-riemannian-geometry-curvature',
    title: 'Differential geometry, Riemannian curvature, and geodesics',
    formula: 'ds^2 = g_{\\mu\\nu}\\,dx^\\mu dx^\\nu,\\qquad \\frac{d^2 x^\\lambda}{d\\tau^2} + \\Gamma^\\lambda_{\\mu\\nu}\\frac{dx^\\mu}{d\\tau}\\frac{dx^\\nu}{d\\tau} = 0',
    category: ['math', 'physics'],
    keywords: [
      'differential geometry',
      'riemannian geometry',
      'curvature tensor',
      'geodesic',
      'metric tensor',
      'general relativity',
      'gauss bonnet',
    ],
    short: 'How to measure distance, bending, and straightest paths on curved surfaces and curved spacetime—the math behind GPS and gravity.',
    answer:
      'Riemannian geometry uses a local distance table called the metric $g_{\\mu\\nu}$ to measure lengths and angles on curved surfaces from the inside, without needing to step outside into a higher dimension. it tells you how bent a space is and which paths—called geodesics—are the straightest possible routes, which is the exact math Einstein used for gravity.',
    body: String.raw`<h2>how ants on a surface can tell if their world is curved</h2>
<p>you can roll a flat sheet of paper into a cylinder without stretching or ripping it, so a cylinder has zero true inner bend. try wrapping flat paper around a globe, however, and it always crinkles or tears—a sphere has true built-in curvature ($K = 1/R^2$), and triangles drawn on it have corners that add up to more than $180^\circ$. Carl Friedrich Gauss proved that tiny ants living right inside the surface can measure this bend using only their own local distance ruler $g_{\mu\nu}$.</p>
<h2>straightest paths and einstein's curved spacetime</h2>
<p>airplanes crossing the ocean, orbiting satellites, and beams of starlight all follow <b>geodesics</b>—the straightest paths possible across a curved map, steered by twist terms called Christoffel symbols $\Gamma^\lambda_{\mu\nu}$. Bernhard Riemann extended Gauss's surface bend to any number of dimensions, giving Albert Einstein the exact tool to link bent spacetime to matter and energy ($G_{\mu\nu} = 8\pi G T_{\mu\nu}/c^4$).</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$ds^2$ (tiny squared step size):</b> the true tiny distance (or clock step in spacetime) between two nearby points, upgraded from the Pythagorean rule $dx^2 + dy^2$.</li>
<li><b>$g_{\mu\nu}$ (the distance table / metric):</b> a grid of numbers at each spot that tells you how stretched or tilted your coordinate grid is when measuring lengths and angles.</li>
<li><b>$dx^\mu, dx^\nu$ (tiny coordinate steps):</b> short nudges along each axis (time and space directions); repeating top and bottom labels means add all pairs up.</li>
<li><b>$\Gamma^\lambda_{\mu\nu}$ (grid-twist numbers / Christoffel symbols):</b> track how coordinate lines bend and curve from place to place, creating the apparent pull of gravity in curved spacetime.</li>
<li><b>$\tau, x^\lambda(\tau)$ (travel progress and path):</b> tracks a free-falling object's position along its own clock time $\tau$ as it coasts along the straightest possible path.</li>
</ul>`,
    learn: [
      'Gravitational waves, LIGO interferometry, and binary inspiral chirps',
      'Topology, homeomorphisms, Euler characteristic, and the Poincaré conjecture',
      'Partial derivatives, gradients, and multiple integrals',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
  {
    id: 'math-game-theory-nash',
    title: 'Game theory, Nash equilibrium, and the Prisoner’s Dilemma',
    formula: 'u_i(s_i^*, s_{-i}^*) \\ge u_i(s_i, s_{-i}^*)\\quad \\forall s_i \\in S_i',
    category: ['math', 'logic'],
    keywords: [
      'game theory',
      'nash equilibrium',
      'prisoners dilemma',
      'minimax',
      'dominant strategy',
      'evolutionary game theory',
    ],
    short: 'Using math to study strategy and teamwork—and why everyone acting smart for themselves can still end up worse off together.',
    answer:
      'a Nash equilibrium is a standoff where every player is already making their best possible move against what everyone else is doing, so nobody can gain anything by switching alone. John Nash proved that every finite game has at least one such resting point if players are allowed to mix their moves with set odds.',
    body: String.raw`<h2>when smart solo choices trap everyone in a worse deal</h2>
<p>in the famous Prisoner's Dilemma, two partners both get a light punishment if both stay quiet and cooperate. yet no matter what the other person does, ratting them out always gives you a lighter personal punishment—so both logical players end up betraying each other and taking a harsher deal than if they had teamed up. that locked-in standoff is the game's Nash equilibrium.</p>
<h2>mixing moves and designing fairer rules</h2>
<p>in games like Rock-Paper-Scissors, any predictable habit gets beaten right away, so the steady strategy is to randomize cleanly with $1/3$ odds each. flipping the problem around—writing rules so that selfish players naturally end up being honest and helpful—is called <b>mechanism design</b>, and it runs radio auctions, organ-donor matching, and computer network voting.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$i, -i$ (one player and everyone else):</b> $i$ picks out one player making a choice, while $-i$ stands for all the other players combined.</li>
<li><b>$S_i, s_i$ (all allowed moves and one move):</b> $S_i$ is the full menu of moves (or random mixes) player $i$ can pick from, and $s_i$ is one test choice.</li>
<li><b>$s_i^*, s_{-i}^*$ (the locked-in Nash moves):</b> the steady set of choices where every player is already doing the best they can against everyone else's pick.</li>
<li><b>$u_i(\cdots)$ (player $i$'s score):</b> the reward or payoff player $i$ gets once every player's move is put together.</li>
</ul>`,
    learn: [
      'Bayesian inference, conditional probability, and inductive logic',
      'Information theory, Shannon entropy, and compression limits',
      'Logical arguments and rules of inference',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
  {
    id: 'math-information-theory-entropy',
    title: 'Information theory, Shannon entropy, and compression limits',
    formula: 'H(X) = -\\sum_{i} p(x_i)\\log_2 p(x_i)\\;\\text{bits},\\qquad D_{\\text{KL}}(P\\|Q) = \\sum_i P(i)\\log_2\\frac{P(i)}{Q(i)}',
    category: ['math', 'logic'],
    keywords: [
      'information theory',
      'shannon entropy',
      'kl divergence',
      'data compression',
      'huffman coding',
      'bits',
      'cross entropy',
    ],
    short: 'Measuring surprise and information in bits, setting the true shrink limit for ZIP files and guiding how AI models learn.',
    answer:
      'Claude Shannon defined information entropy $H(X) = -\\sum p_i \\log_2 p_i$ as the average surprise of a message in bits—which is also the smallest possible average size you can squeeze a file down to without losing a single detail. comparing two probability guesses gives KL divergence and cross-entropy, the exact yardstick modern AI systems use to learn from mistakes.',
    body: String.raw`<h2>surprise, bits, and the true limit of file shrinking</h2>
<p>if something happens with chance $p$, seeing it gives you $\log_2(1/p)$ bits of surprise. a trick coin that lands heads $99\%$ of the time barely surprises you ($0.081\text{ bits}$ per flip), while a fair coin hits a full $1\text{ bit}$ of surprise every flip. Shannon proved that no lossless zipper (like ZIP, PNG, or FLAC) can ever shrink a file below $H(X)$ bits per symbol on average without throwing real details away.</p>
<h2>measuring how far off a guess is (and training AI)</h2>
<p>suppose the real world follows pattern $P$, but your computer guesses pattern $Q$. the extra wasted bits you spend because of your wrong guess is called KL divergence $D_{\text{KL}}(P\|Q) \ge 0$. shrinking the combined score $H(P, Q) = H(P) + D_{\text{KL}}(P\|Q)$ (cross-entropy) is the exact math goal that teaches modern AI models to predict the next word or spot objects in photos.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$H(X)$ (Shannon entropy):</b> the average amount of surprise—and the tightest possible lossless file size per symbol—measured in binary $\text{bits}$.</li>
<li><b>$p(x_i)$ (chance of each symbol):</b> how likely symbol $x_i$ is to show up (between $0$ and $1$, with all chances adding up to $1$).</li>
<li><b>$-\log_2 p(x_i)$ (surprise size in bits):</b> the ideal code length for symbol $x_i$; common letters get tiny short codes while rare letters get longer ones.</li>
<li><b>$D_{\text{KL}}(P\|Q)$ (extra wasted bits / KL divergence):</b> how many extra bits per symbol you waste when using a rough guess $Q$ instead of the true pattern $P$ (always $\ge 0$, and $0$ only when $Q = P$).</li>
</ul>`,
    learn: [
      'Op-amp gain, Shannon–Hartley capacity, and Nyquist sampling',
      'Bayesian inference, conditional probability, and inductive logic',
      'Fourier transform, convolution, and decibel SNR',
    ],
    categoryLabels: ['math', 'topology, chaos & modern math'],
    isOfficial: true,
  },
];
