import type { ArticleRecord } from './knowledge';

export const mathFrontierArticles: ArticleRecord[] = [
  // =========================================================================
  // RIEMANN ZETA & ANALYTIC NUMBER THEORY (5 articles)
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
    short: 'The bridge between infinite harmonic sums and an infinite product over every prime number, evaluated across complex numbers $s = \\sigma + it$.',
    answer:
      'for complex exponents $s = \\sigma + it$ with $\\sigma > 1$, the Riemann zeta function $\\zeta(s) = \\sum_{n=1}^{\\infty} n^{-s}$ converts by unique prime factorization into Euler’s infinite product over all primes $\\prod_p (1 - p^{-s})^{-1}$, turning questions about prime distribution into complex calculus.',
    body: String.raw`<h2>from whole integers to every prime at once</h2>
<p>for $s = 1$, $\sum 1/n$ is the harmonic series, which diverges slowly to infinity. for any real $s > 1$, the sum converges cleanly—famously giving Leonhard Euler's Basel solution $\zeta(2) = \sum_{n=1}^\infty \frac{1}{n^2} = \frac{\pi^2}{6}$.</p>
<p>yet Euler noticed something far deeper: expanding each geometric factor $\frac{1}{1 - p^{-s}} = 1 + p^{-s} + p^{-2s} + \dots$ and multiplying over every prime $p \in \{2, 3, 5, 7, 11, \dots\}$ generates each positive integer $n = p_1^{a_1}p_2^{a_2}\cdots$ exactly once by unique prime factorization:</p>
<div class="formula">\sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p\text{ prime}} \left(1 - \frac{1}{p^s}\right)^{-1}, \qquad \operatorname{Re}(s) > 1</div>
<h2>why complex exponents s = σ + it unlock waves</h2>
<p>in 1859 bernhard riemann promoted $s$ from a real number to a complex variable $s = \sigma + it$. since $n^{-(\sigma + it)} = n^{-\sigma} e^{-it\ln n} = n^{-\sigma}\bigl(\cos(t\ln n) - i\sin(t\ln n)\bigr)$, the imaginary height $t$ turns every term into a spinning wave spinning at frequency $\ln n$. interference among those logarithmic frequencies encodes exact prime fluctuations.</p>
<div class="note">instant proof of infinite primes: because $\zeta(1)$ diverges while any finite product over $p$ stays finite, there cannot be finitely many primes!</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\zeta(s)$ (Riemann zeta function):</b> complex-analytic function encoding prime distribution and Dirichlet series summation.</li>
<li><b>$s = \sigma + it$ (complex exponent):</b> real decay coordinate $\sigma = \operatorname{Re}(s)$ controlling convergence ($n^{-\sigma}$) and imaginary height $t = \operatorname{Im}(s)$ creating oscillatory waves $\cos(t\ln n) - i\sin(t\ln n)$.</li>
<li><b>$\sum_{n=1}^{\infty} \frac{1}{n^s}$ (Dirichlet series):</b> infinite sum over every positive integer $n = 1, 2, 3, \dots$ converging absolutely for $\sigma > 1$.</li>
<li><b>$\prod_{p\text{ prime}} (1 - p^{-s})^{-1}$ (Euler product):</b> infinite product over all prime numbers $p = 2, 3, 5, 7, \dots$, equal to the sum by unique prime factorization.</li>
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
    short: 'Extending $\\zeta(s)$ cleanly across the entire complex plane except $s=1$, revealing mirror symmetry around $\\operatorname{Re}(s)=\\frac{1}{2}$.',
    answer:
      'while $\\sum n^{-s}$ only converges for $\\operatorname{Re}(s) > 1$, there is a unique smooth complex function matching it there and extending everywhere else except a simple pole at $s=1$; its functional equation mirrors $s \\leftrightarrow 1-s$, giving trivial zeros at $-2,-4,-6,\\dots$ and regularized value $\\zeta(-1)=-1/12$.',
    body: String.raw`<h2>how analytic continuation extends past re(s) = 1</h2>
<p>in complex analysis, if two holomorphic functions agree on an open half-plane $\operatorname{Re}(s) > 1$, they must agree everywhere they exist smoothly. pairing alternating Dirichlet eta terms $\eta(s) = \sum_{n=1}^\infty (-1)^{n-1} n^{-s} = (1 - 2^{1-s})\zeta(s)$ immediately converges across $\operatorname{Re}(s) > 0$, while Riemann's Mellin-integral reflection extends $\zeta(s)$ over all $\mathbb{C} \setminus \{1\}$:</p>
<div class="formula">\xi(s) = \frac{1}{2}s(s-1)\pi^{-s/2}\Gamma\!\left(\frac{s}{2}\right)\zeta(s) = \xi(1-s)</div>
<h2>what ζ(-1) = -1/12 actually means</h2>
<p>plugging $s = -1$ into the raw series gives $1 + 2 + 3 + 4 + \dots$, which obviously diverges in ordinary arithmetic. instead, $-1/12$ is the value of the <b>unique analytic continuation</b> of $\zeta(s)$ at $s = -1$—the exact same regularization appearing in Casimir quantum vacuum plates and 26-dimensional bosonic string theory.</p>
<p>meanwhile the $\sin(\pi s / 2)$ factor forces $\zeta(s) = 0$ at every negative even integer $s = -2, -4, -6, \dots$—the <b>trivial zeros</b>—leaving an intriguing narrow vertical critical strip $0 \le \operatorname{Re}(s) \le 1$ where every non-trivial zero must hide.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$2^s \pi^{s-1} \sin(\frac{\pi s}{2})$ (reflection prefactor):</b> geometric scaling and sine factor whose zeros at $s = -2, -4, -6, \dots$ create the trivial zeros of $\zeta(s)$.</li>
<li><b>$\Gamma(1 - s)$ (Euler Gamma function):</b> smooth extension of factorials ($\Gamma(n) = (n-1)!$) to complex numbers, carrying simple poles at negative integers balanced against $\zeta(1-s)$.</li>
<li><b>$\zeta(1 - s)$ (reflected zeta value):</b> links values at $s$ symmetrically across the center $\frac{1}{2}$ to $1 - s$.</li>
<li><b>$\xi(s)$ (completed Riemann xi function):</b> symmetrized entire function obeying $\xi(s) = \xi(1-s)$ by canceling the pole at $s=1$ and trivial zeros.</li>
<li><b>$\zeta(-1) = -\frac{1}{12}$ (analytic continuation value):</b> unique smooth continuation value at $s=-1$, distinct from ordinary divergent partial sums.</li>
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
    short: 'Mathematics’ most famous unsolved one-million-dollar Millennium problem asserting every nontrivial zero of $\\zeta(s)$ lies along $\\sigma = \\frac{1}{2}$.',
    answer:
      'proposed by Bernhard Riemann in 1859, the Riemann Hypothesis conjectures that every nontrivial zero $\\rho$ of $\\zeta(s)$ inside the strip $0 < \\operatorname{Re}(s) < 1$ has real part exactly $\\frac{1}{2}$; over 10 trillion zeros have been verified on this critical line, yet a general proof remains open.',
    body: String.raw`<h2>anatomy of the critical strip</h2>
<p>Euler's product $\prod_p (1 - p^{-s})^{-1}$ has no vanishing factors for $\operatorname{Re}(s) > 1$, so no zeros sit to the right of $\sigma = 1$. by mirror symmetry $\xi(s) = \xi(1-s)$, all nontrivial zeros must stay trapped inside the critical strip $0 \le \operatorname{Re}(s) \le 1$ (and Hadamard/de la Vallée Poussin proved none sit on the boundary $\sigma = 1$ or $\sigma = 0$).</p>
<div class="formula">\rho = \frac{1}{2} + i\gamma_k \qquad (\gamma_1 \approx 14.134725,\; \gamma_2 \approx 21.022040,\; \gamma_3 \approx 25.010858,\dots)</div>
<h2>why σ = 1/2 governs prime randomness</h2>
<p>if every nontrivial zero sits squarely on $\operatorname{Re}(\rho) = \frac{1}{2}$, then every prime-counting error wave scales no faster than $x^{1/2}$—meaning primes behave about as evenly and pseudorandomly as coin flips constrained by the Prime Number Theorem: $|\pi(x) - \operatorname{Li}(x)| = O(\sqrt{x}\ln x)$.</p>
<p>remarkably, Montgomery and Dyson noticed the spacing statistics of $\gamma_k$ match eigenvalues of large random Hermitian matrices (Gaussian Unitary Ensemble) from heavy-nucleus quantum physics—hinting at an undiscovered Hilbert–Pólya quantum operator whose spectrum *is* the zeta zeros.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\rho = \frac{1}{2} + i\gamma_k$ (nontrivial zero):</b> complex root solving $\zeta(\rho)=0$ inside the critical strip, conjectured to always have real part $\frac{1}{2}$.</li>
<li><b>$0 \lt \operatorname{Re}(\rho) \lt 1$ (critical strip):</b> vertical complex-plane band containing all nontrivial zeros; $\operatorname{Re}(\rho)=\frac{1}{2}$ is its central symmetry line (critical line).</li>
<li><b>$\gamma_k$ (imaginary zero ordinates):</b> positive real heights ($\gamma_1 \approx 14.1347, \gamma_2 \approx 21.0220, \dots$) giving oscillation frequencies of prime deviations.</li>
<li><b>$\pi(x), \operatorname{Li}(x), O(\sqrt{x}\ln x)$ (error bound link):</b> $\operatorname{Re}(\rho)=\frac{1}{2}$ keeps prime counting error bounded tightly at square-root scale $x^{1/2}$.</li>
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
    short: 'How Riemann’s exact explicit formula reconstructs the staircase of prime numbers as a Fourier symphony of zeta zeros.',
    answer:
      'Gauss observed empirically that prime density near $x$ averages $1/\\ln x$, giving the Prime Number Theorem $\\pi(x)\\sim\\operatorname{Li}(x)$, while Riemann’s explicit formula decomposes the staircase jumps at every prime power into exact harmonic waves summed over all zeros $\\rho$ of $\\zeta(s)$.',
    body: String.raw`<h2>from smooth trend to exact prime staircase</h2>
<p>at large scale, the number of primes $\pi(x) \le x$ tracks Gauss's logarithmic integral $\operatorname{Li}(x) \sim x/\ln x$. yet Riemann discovered an exact identity linking the weighted prime-power counter $\psi(x) = \sum_{p^k \le x}\ln p$ directly to every nontrivial zero $\rho = \beta + i\gamma$ of $\zeta(s)$:</p>
<div class="formula">\psi(x) = x - \sum_{\rho} \frac{x^\rho}{\rho} - \ln(2\pi) - \frac{1}{2}\ln(1 - x^{-2})</div>
<h2>listening to the music of the primes</h2>
<p>writing $x^\rho = x^{\beta} e^{i\gamma \ln x} = x^{\beta}\bigl(\cos(\gamma \ln x) + i\sin(\gamma \ln x)\bigr)$ shows why Marcus du Sautoy called zeta zeros the "music of the primes": $x$ gives the smooth melody, while each conjugate zero pair $\frac{1}{2} \pm i\gamma_k$ adds an oscillating harmonic wave in $\ln x$. stacking hundreds of zeros reproduces sharp step-jumps at $2, 3, 5, 7, 11, 13\dots$ with uncanny accuracy.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\pi(x)$ (prime-counting function):</b> exact count of prime numbers less than or equal to real number $x$.</li>
<li><b>$\operatorname{Li}(x) = \int_2^x \frac{dt}{\ln t}$ (offset logarithmic integral):</b> smooth asymptotic approximation predicting prime counts using prime density $1/\ln t$.</li>
<li><b>$\sim$ (asymptotic equivalence):</b> means ratio $\pi(x)/\operatorname{Li}(x) \to 1$ as $x \to \infty$.</li>
<li><b>$\psi(x)$ (Chebyshev second function):</b> step staircase adding $\ln p$ at every prime power $p^k \le x$.</li>
<li><b>$-\sum_\rho \frac{x^\rho}{\rho}$ (oscillatory zero harmonics):</b> infinite sum over nontrivial zeta zeros $\rho = \beta + i\gamma$ sculpting the exact jagged jumps at primes.</li>
<li><b>$-\ln(2\pi) - \frac{1}{2}\ln(1-x^{-2})$ (constant &amp; trivial-zero tail):</b> boundary correction plus small sum over negative even zeros $-2,-4,-6,\dots$.</li>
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
    short: 'Cubic donuts with geometric addition laws that power modern encryption and unlocked a 358-year-old Diophantine puzzle.',
    answer:
      'an elliptic curve $y^2 = x^3 + ax + b$ equips rational or finite-field points with a geometric chord-and-tangent group law powering compact public-key cryptography, and proving every rational elliptic curve is modular (Wiles, 1995) solved Fermat’s Last Theorem by ruling out Frey’s impossible curve.',
    body: String.raw`<h2>adding points on a cubic curve</h2>
<p>unlike ordinary circles, drawing a line through two rational points $P$ and $Q$ on a smooth cubic $y^2 = x^3 + ax + b$ intersects a unique third point whose $x$-axis reflection defines $P + Q$. this clean algebraic group law turns discrete logarithms over finite-field elliptic curves into ultra-compact HTTPS and smartphone security (ECDSA / Curve25519).</p>
<h2>the modular bridge that felled fermat</h2>
<p>for 358 years, Fermat's claim that $a^n + b^n = c^n$ fails for integers $n \ge 3$ resisted direct algebra. ken ribet and gerhard frey showed a hypothetical counterexample would assemble a twisted "Frey" elliptic curve $y^2 = x(x - a^p)(x + b^p)$ too bizarre to correspond to any symmetric <i>modular form</i>. andrew wiles and richard taylor proved the Modularity Theorem for semistable curves—instantly banning Fermat counterexamples forever.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$x, y$ (affine coordinates):</b> point coordinates solving the cubic curve over rational numbers $\mathbb{Q}$, real numbers $\mathbb{R}$, or finite fields $\mathbb{F}_p$.</li>
<li><b>$a, b$ (Weierstrass coefficients):</b> fixed curve parameters defining the exact shape and group structure.</li>
<li><b>$\Delta \propto -(4a^3 + 27b^2) \neq 0$ (discriminant condition):</b> forbids cusps or self-intersections so every tangent line is smooth and non-singular.</li>
<li><b>$x^n + y^n = z^n$ (Fermat equation):</b> positive-integer Diophantine power sum solvable for $n=2$ (Pythagorean triples) but impossible for any integer $n \ge 3$.</li>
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
    short: 'Assigning finite determinants and vacuum energies to infinite-dimensional physical operators using the analytic continuation of $\\zeta_A(s)$ at $s = 0$ and negative integers.',
    answer:
      'zeta function regularization assigns a finite sum or functional determinant to divergent eigenvalue products of elliptic differential operators $A$ by forming the Dirichlet trace $\\zeta_A(s) = \\sum_n \\lambda_n^{-s}$ for large $\\operatorname{Re}(s)$, analytically continuing it to $s=0$, and defining $\\det(A) = e^{-\\zeta_A\'(0)}$, famously resolving Casimir forces and Stephen Hawking’s 1977 curved-spacetime path integrals.',
    body: String.raw`<h2>from divergent infinite products to regularized determinants</h2>
<p>for a finite symmetric matrix with positive eigenvalues $\lambda_1, \dots, \lambda_k$, the determinant is $\prod_{n=1}^k \lambda_n = \exp\bigl(\sum \ln\lambda_n\bigr)$. since $\frac{d}{ds}\lambda_n^{-s}\big|_{s=0} = -\ln\lambda_n$, differentiating $\zeta_A(s) = \sum_n \lambda_n^{-s}$ at $s = 0$ reproduces $\ln\det A = -\zeta_A'(0)$ identically.</p>
<p>in quantum field theory and geometry, positive elliptic differential operators $A$ (such as $-\Delta + m^2$ on a compact $d$-dimensional manifold) possess infinitely many eigenvalues $\lambda_n \to \infty$ whose raw product blows up. yet the operator zeta trace converges cleanly whenever $\operatorname{Re}(s) > d/2$, meromorphically continues via heat-kernel asymptotics $\operatorname{Tr}(e^{-tA})$ to a neighborhood regular at $s = 0$, and yields Ray–Singer’s and Hawking’s exact finite functional determinant:</p>
<div class="formula">\zeta_A(s) = \frac{1}{\Gamma(s)}\int_0^\infty t^{s-1}\operatorname{Tr}(e^{-tA})\,dt, \qquad \ln\det_{\zeta}(A) = -\zeta_A'(0)</div>
<h2>casimir vacuum energy and hawking (1977)</h2>
<p>evaluating zero-point mode sums $E_0 = \frac{1}{2}\sum \hbar\omega_n$ via generalized Riemann zeta continuation turns $1+2+3+\cdots$ in $(1+1)\text{D}$ into $\frac{1}{2}\zeta(-1) = -\frac{1}{24}$ (fixing the $26$-dimensional bosonic string ground state) and in $(3+1)\text{D}$ conducting plates gives $\zeta(-3) = \frac{1}{120}$, producing the attractive Casimir pressure $F/A = -\frac{\pi^2\hbar c}{240 d^4}$ without arbitrary ultraviolet cutoffs.</p>
<p>in his landmark 1977 paper <i>Zeta function regularization of path integrals in curved spacetime</i>, Stephen Hawking applied $\zeta_A'(0)$ directly to partition functions on black-hole instanton geometries, deriving Bekenstein–Hawking black-hole entropy and thermal radiance without gauge-breaking counterterm ambiguities.</p>
<div class="note">key caveat: unlike finite sums, $\zeta$-regularized determinants are not always strictly multiplicative ($\det_\zeta(AB) \neq \det_\zeta(A)\det_\zeta(B)$ in general because of the multiplicative anomaly / Wodzicki residue), and physical observables always verify independence from auxiliary renormalization scales $\mu$.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$A$ (positive elliptic differential operator):</b> e.g., kinetic Laplacian $-\Delta + m^2$ acting on quantum fields or curved manifold modes.</li>
<li><b>$\lambda_n$ (operator eigenvalues):</b> discrete positive spectral frequencies/energies ($n=1,2,3,\dots$) satisfying $A\psi_n = \lambda_n \psi_n$.</li>
<li><b>$\zeta_A(s) = \operatorname{Tr}(A^{-s})$ (operator spectral zeta):</b> Mellin transform of heat trace $\operatorname{Tr}(e^{-tA})$ generalizing Riemann's sum to eigenvalues $\lambda_n^{-s}$.</li>
<li><b>$\zeta_A'(0)$ (derivative at $s=0$):</b> analytic continuation differentiated at $s=0$, capturing $-\sum_n \ln \lambda_n$ finitely without cutoff infinities.</li>
<li><b>$\det_{\text{reg}}(A) = e^{-\zeta_A'(0)}$ (functional determinant):</b> regularized infinite product $\prod_n \lambda_n$ powering one-loop path integrals.</li>
<li><b>$F/A = -\frac{\pi^2\hbar c}{240 d^4}$ (Casimir pressure):</b> measurable attractive vacuum force across plate gap $d$ using $\hbar, c$ and $\zeta(-3)=1/120$.</li>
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
    short: 'Sergei Voronin’s astonishing 1975 discovery that a single function—$\\zeta(s)$—contains uniform arbitrary-precision copies of every non-vanishing analytic function inside the right critical strip.',
    answer:
      'Voronin’s universality theorem proves that for any compact subset $U$ of the right critical strip $\\frac{1}{2} < \\operatorname{Re}(s) < 1$ with connected complement, any continuous non-vanishing function $f(s)$ holomorphic on the interior of $U$, and any tolerance $\\varepsilon > 0$, infinitely many vertical shifts $t \\ge 0$ make $\\zeta(s + it)$ uniformly $\\varepsilon$-close to $f(s)$ across $U$, with positive lower natural density.',
    body: String.raw`<h2>one function imitating every analytic shape</h2>
<p>most familiar analytic functions (sine waves, polynomials, exponentials) behave predictably as their argument walks upward along the complex plane. in 1975, soviet mathematician Sergei Voronin stunned analytic number theory by proving the Riemann zeta function is <b>universal</b> inside the strip $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$:</p>
<div class="formula">\forall\,\varepsilon \gt 0,\;\exists\, t \ge 0 \quad\text{such that}\quad \max_{s \in U} \bigl|\zeta(s + it) - f(s)\bigr| \lt \varepsilon</div>
<p>precisely, let $U \subset \{s \in \mathbb{C} : \frac{1}{2} \lt \operatorname{Re}(s) \lt 1\}$ be compact with a connected complement $\mathbb{C} \setminus U$ (Mergelyan’s polynomial approximation condition), and let $f: U \to \mathbb{C}$ be continuous on $U$, holomorphic on the interior $\operatorname{int}(U)$, and strictly <b>non-vanishing</b> on $U$ ($f(s) \neq 0$). then vertical translations $\zeta(s + it)$ mimic $f(s)$ to any desired accuracy $\varepsilon$—meaning your signature curve, an oscillating Bessel wave, or an arbitrary smooth spiral literally appears disguised inside $\zeta(s)$ further up the strip.</p>
<h2>bagchi density, why f(s) ≠ 0, and link to riemann’s hypothesis</h2>
<ul>
<li><b>positive density (Bagchi, 1981):</b> universality is not rare; the set of shifts $t \in [0, T]$ achieving $\varepsilon$-closeness occupies a strictly positive fraction of $[0, T]$ as $T \to \infty$.</li>
<li><b>no zeros allowed:</b> $f$ must have no zeros on $U$. indeed, Bhaskar Bagchi proved the Riemann Hypothesis is equivalent to $\zeta(s)$ approximating <i>itself</i> in universality—because if $\zeta$ could mimic a function with a zero inside $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$, Rouché’s theorem would force an off-line zero of $\zeta(s)$, disproving RH!</li>
<li><b>why it works:</b> primes $p$ give linearly independent phase speeds $\ln p$ over $\mathbb{Q}$ (Kronecker’s theorem), allowing truncated Euler products $\prod_{p \le N}(1 - p^{-s-it})^{-1}$ to steer real and imaginary logarithms across $L^2$ Hilbert space independently, while mean-square estimates control the tail.</li>
</ul>
<div class="note">astronomical heights: while Voronin guarantees $t$ exists, effective upper bounds for the first shift achieving accuracy $\varepsilon$ on modest disks are typically super-exponential towers like $\exp(\exp(\dots))$, placing concrete universality examples far beyond $\gamma_1 \approx 14.13$.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$U$ (compact target set):</b> closed, bounded disk/compact shape strictly inside the right critical strip $\frac{1}{2} \lt \operatorname{Re}(s) \lt 1$ with connected complement.</li>
<li><b>$f(s)$ (arbitrary non-vanishing holomorphic target):</b> any smooth complex curve/function on $U$ with $f(s) \neq 0$ everywhere on $U$.</li>
<li><b>$t \in [0, T]$ (vertical shift coordinate):</b> upward translation sliding the window $U + it$ high up the critical strip.</li>
<li><b>$\sup_{s\in U} |\zeta(s+it)-f(s)| \lt \varepsilon$ (uniform closeness):</b> worst-case pointwise error over all $s \in U$ beaten below any positive tolerance $\varepsilon$.</li>
<li><b>$\liminf_{T\to\infty} \frac{1}{T}\operatorname{meas}\{\dots\} \gt 0$ (lower natural density):</b> fraction of shifts $t$ up to $T$ achieving $\varepsilon$-match stays strictly positive forever.</li>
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
    short: 'Rubber-sheet geometry studying invariants preserved under continuous stretching—culminating in Perelman’s Poincaré proof.',
    answer:
      'topology ignores lengths and angles to classify shapes invariant under continuous bending without tearing; polyhedral meshes on closed orientable surfaces obey Euler’s invariant $\\chi = V - E + F = 2 - 2g$ counting handles $g$, while Perelman proved every simply connected closed 3-manifold is a 3-sphere.',
    body: String.raw`<h2>donuts, coffee mugs, and topological invariants</h2>
<p>to a topologist, a sphere ($\chi = 2, g = 0$) and a cube are identical (homeomorphic), while a coffee mug and a donut ($\chi = 0, g = 1$) share one handle hole that no smooth deformation can pinch away without gluing or cutting.</p>
<div class="formula">\chi_{\text{sphere}} = 2,\qquad \chi_{\text{torus}} = 0,\qquad \chi_{\text{two-hole}} = -2</div>
<h2>from 2d loops to the poincaré 3-sphere</h2>
<p>in 1904 henri poincaré asked whether a 3D closed universe where every closed loop can shrink smoothly to a single point (simple connectedness) must topologically be a 3-sphere. a century later, grigori perelman used Richard Hamilton's Ricci flow $\partial_t g_{ij} = -2R_{ij}$ with geometric surgery to smooth out wild curvature singularities—winning and declining the Fields Medal and Millennium Prize.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\chi$ (Euler characteristic):</b> topological invariant unchanged by stretching, bending, or remeshing a closed surface.</li>
<li><b>$V, E, F$ (vertices, edges, faces):</b> discrete counts of corners ($V$), line segments ($E$), and polygonal patches ($F$) tiling the surface.</li>
<li><b>$g$ (genus / handle count):</b> number of doughnut holes piercing an orientable surface ($g=0$ sphere gives $\chi=2$; $g=1$ torus gives $\chi=0$).</li>
<li><b>$g_{ij}, R_{ij}$ (Ricci flow metric &amp; curvature):</b> metric tensor evolving over parameter $t$ proportional to $-2$ times Ricci curvature tensor $R_{ij}$.</li>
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
    short: 'How simple deterministic differential equations amplify microscopic rounding differences into unpredictable weather trajectories.',
    answer:
      'deterministic chaos means a system follows exact noise-free equations yet separates nearby trajectories exponentially at rate $e^{\\lambda t}$ with positive maximal Lyapunov exponent $\\lambda > 0$, confining long-term states to a fractal strange attractor without ever repeating.',
    body: String.raw`<h2>deterministic yet practically unpredictable</h2>
<p>in 1961 meteorologist edward lorenz restarted a 12-variable weather simulation by typing rounded <code>0.506</code> instead of <code>0.506127</code>; within simulated weeks the twin forecasts diverged completely. simplifying convection down to three nonlinear equations produced the iconic butterfly-wing Lorenz attractor:</p>
<div class="formula">\dot{x} = \sigma(y - x), \qquad \dot{y} = x(\rho - z) - y, \qquad \dot{z} = xy - \beta z</div>
<h2>sensitive dependence versus true randomness</h2>
<p>chaotic trajectories never violate determinism or wander everywhere: volume contracts in phase space while stretching along unstable directions and folding neatly back—meaning exact long-range forecasts face a hard Lyapunov horizon $\sim \lambda^{-1}\ln(1/\varepsilon)$, even as climate averages over the whole attractor remain predictable.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\delta\mathbf{x}(0), \delta\mathbf{x}(t)$ (initial &amp; evolved separation):</b> tiny initial perturbation vector between twin trajectories and its separation distance after time $t$.</li>
<li><b>$\lambda \gt 0$ (maximal Lyapunov exponent):</b> exponential divergence rate ($\text{s}^{-1}$); positive $\lambda$ certifies sensitive dependence (chaos).</li>
<li><b>$x, y, z, \dot{x}, \dot{y}, \dot{z}$ (Lorenz state &amp; time rates):</b> convective flow speed ($x$), horizontal temperature difference ($y$), and vertical stratification deviation ($z$).</li>
<li><b>$\sigma, \rho, \beta$ (fluid parameters):</b> Prandtl number ($\sigma=10$), Rayleigh driving ratio ($\rho=28$), and box aspect constant ($\beta=8/3$).</li>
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
    short: 'Infinitely intricate coastlines and complex-plane boundaries whose fractional dimension sits strictly between 1D lines and 2D areas.',
    answer:
      'a fractal exhibits self-similar or infinitely wrinkled structure across all magnification scales, measured by non-integer fractal dimension $D$; the Mandelbrot set collects all complex numbers $c$ for which iterating $z_{n+1}=z_n^2+c$ starting from $z_0=0$ remains bounded forever.',
    body: String.raw`<h2>fractional dimensions and coastline paradoxes</h2>
<p>doubling the side length of a 1D segment gives $2^1 = 2$ pieces; a 2D square gives $2^2 = 4$; a 3D cube gives $2^3 = 8$. replacing every middle third of a segment by a triangle peak (the Koch snowflake) scales length by $4$ whenever ruler step shrinks by $1/3$, giving Hausdorff similarity dimension:</p>
<div class="formula">D = \frac{\ln 4}{\ln 3} \approx 1.2619</div>
<h2>the mandelbrot catalog of julia sets</h2>
<p>testing each complex parameter $c \in \mathbb{C}$ under $z \mapsto z^2 + c$ splits parameters into points whose orbits escape to infinity (colored outside) versus those remaining trapped within radius $2$ (the black cardioid-and-bulb island). remarkably, its boundary has Hausdorff dimension exactly $2$ and acts as an index map cataloging connected versus dust-like Julia sets.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$z_n, z_{n+1}$ (complex orbit state):</b> current complex number iterated repeatedly from initial seed $z_0 = 0$.</li>
<li><b>$c \in \mathbb{C}$ (Mandelbrot parameter):</b> fixed complex pixel coordinate; $c$ belongs to the Mandelbrot set iff $|z_n|$ stays bounded forever (never exceeds $2$).</li>
<li><b>$D$ (fractal / Hausdorff dimension):</b> scaling exponent capturing space-filling roughness between integer Euclidean dimensions ($1 \lt D \lt 2$).</li>
<li><b>$N, r$ (self-similar count &amp; scale ratio):</b> number of self-similar sub-copies $N$ revealed when shrinking measurement ruler scale by factor $r$ (e.g., $N=4, r=1/3$ for Koch curve).</li>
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
    short: 'Measuring intrinsic curved spaces via metric tensors $g_{\\mu\\nu}$—the mathematical engine behind GPS and Einstein’s general relativity.',
    answer:
      'Riemannian geometry encodes distances and angles at every point on a curved manifold through a metric tensor $g_{\\mu\\nu}$, allowing intrinsic Gaussian/Riemann curvature and shortest-path geodesics to be defined without embedding the space in any higher dimension.',
    body: String.raw`<h2>gauss's remarkable theorem without outside observers</h2>
<p>a cylinder rolls flat from paper without stretching (zero intrinsic curvature), whereas no map can flatten a sphere without tearing or distorting areas (positive Gaussian curvature $K = 1/R^2$, forcing triangle angles to exceed $180^\circ$). Gauss proved $K$ depends purely on interior distance measurements via the metric $g_{\mu\nu}$.</p>
<h2>geodesics and einstein's spacetime</h2>
<p>free-falling astronauts, light rays, and intercontinental flights follow <b>geodesics</b>—curves that stay locally as straight as geometry allows via Christoffel connection coefficients $\Gamma^\lambda_{\mu\nu}$. Bernhard Riemann generalized Gauss's surface curvature to arbitrary dimensions via the rank-4 Riemann tensor $R^\rho{}_{\sigma\mu\nu}$, handing Einstein the exact language to equate spacetime curvature with energy-momentum ($G_{\mu\nu} = 8\pi G T_{\mu\nu}/c^4$).</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$ds^2$ (squared line element):</b> invariant infinitesimal distance/proper-time step between nearby manifold points.</li>
<li><b>$g_{\mu\nu}$ (metric tensor):</b> symmetric $n\times n$ coordinate matrix defining inner products, lengths, and angles across indices $\mu,\nu$.</li>
<li><b>$dx^\mu, dx^\nu$ (coordinate differentials):</b> Einstein summation over repeated upper/lower coordinate steps ($x^0, x^1, x^2, x^3$).</li>
<li><b>$\Gamma^\lambda_{\mu\nu}$ (Christoffel symbols):</b> connection coefficients capturing how basis vectors twist across curved coordinates.</li>
<li><b>$\tau, x^\lambda(\tau)$ (affine / proper-time parameter):</b> curve parameter along a straightest-possible geodesic path ($\frac{d^2 x^\lambda}{d\tau^2} + \Gamma = 0$).</li>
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
    short: 'Mathematical modeling of strategic conflict, mutual best responses, and why rational individual choices can miss collective optima.',
    answer:
      'a Nash equilibrium is a profile of strategies where no player can strictly improve their payoff by unilaterally switching strategy; John Nash proved using Brouwer/Kakutani fixed points that every finite game admits at least one mixed-strategy equilibrium.',
    body: String.raw`<h2>when rational choices lock in suboptimal outcomes</h2>
<p>in the classic Prisoner's Dilemma, two partners both benefit by cooperating silently, yet betraying the other strictly yields a better individual sentence regardless of what the partner does—trapping both in mutual defection as the unique dominant-strategy Nash equilibrium.</p>
<h2>mixed strategies and mechanism design</h2>
<p>when pure choices leave cycles (like Rock-Paper-Scissors), randomizing actions with calibrated probabilities produces a fixed-point equilibrium where opponents are indifferent across choices. reverse-engineering rules so selfish players naturally act honestly—<b>mechanism design</b>—governs spectrum auctions, kidney exchanges, and blockchain consensus.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$i, -i$ (player &amp; opponents):</b> index $i$ picks out one strategic decision-maker; subscript $-i$ denotes all other competing players collectively.</li>
<li><b>$S_i, s_i$ (strategy space &amp; choice):</b> complete set of pure or mixed (randomized) actions $S_i$ available to player $i$, with candidate action $s_i$.</li>
<li><b>$s_i^*, s_{-i}^*$ (Nash equilibrium profile):</b> mutually stable combination where every player's choice is a best response to everyone else's choice.</li>
<li><b>$u_i(\cdots)$ (utility / payoff function):</b> scalar reward player $i$ seeks to maximize given all players' chosen strategies.</li>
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
    short: 'Quantifying uncertainty and surprise in bits, establishing hard bounds on lossless compression and modern machine learning losses.',
    answer:
      'Claude Shannon defined information entropy $H(X) = -\\sum p_i \\log_2 p_i$ as the minimum average bits per symbol required for lossless data compression, while Kullback–Leibler divergence and cross-entropy power error-correcting codes and neural-network training.',
    body: String.raw`<h2>surprise, bits, and lossless coding ceilings</h2>
<p>an outcome occurring with probability $p$ delivers $\log_2(1/p)$ bits of surprise when observed: a weighted coin landing heads $99\%$ of the time carries tiny $0.081\text{ bits}$ of entropy per flip, whereas a fair coin hits the maximal $1\text{ bit}$. Shannon's Source Coding Theorem guarantees that no lossless compressor (ZIP, PNG, FLAC) can average fewer than $H(X)$ bits per symbol without discarding information.</p>
<h2>kl divergence and ai cross-entropy loss</h2>
<p>measuring the extra bits wasted when encoding data drawn from true distribution $P$ using an approximate model $Q$ yields Kullback–Leibler divergence $D_{\text{KL}}(P\|Q) \ge 0$. minimizing cross-entropy $H(P, Q) = H(P) + D_{\text{KL}}(P\|Q)$ is the exact mathematical objective driving modern language models and classifiers.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$H(X)$ (Shannon entropy):</b> average uncertainty or minimum expected code length per outcome of random variable $X$, in $\text{bits}$.</li>
<li><b>$p(x_i)$ (event probability):</b> probability of symbol $x_i$ ($0 \le p \le 1$, $\sum_i p(x_i) = 1$).</li>
<li><b>$-\log_2 p(x_i)$ (information / surprise in bits):</b> binary code length ideally assigned to symbol $x_i$; rare symbols earn longer bit codes.</li>
<li><b>$D_{\text{KL}}(P\|Q)$ (Kullback–Leibler divergence):</b> extra wasted bits per symbol when assuming approximate model $Q$ instead of true distribution $P$ ($\ge 0$).</li>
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
