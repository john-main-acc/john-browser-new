import type { ArticleRecord } from './knowledge';

export const calculusArticles: ArticleRecord[] = [
  {
    id: 'derivatives-difference-quotient',
    title: 'How derivatives function: limits and tangent slope',
    formula: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
    category: ['math'],
    keywords: [
      'derivative',
      'derivatives',
      'how derivatives work',
      'difference quotient',
      'tangent line',
      'secant line',
      'instantaneous rate of change',
      'differentiability',
    ],
    short: 'How shrinking a secant interval to zero captures instantaneous slope and local linear behavior.',
    answer:
      "a derivative measures how sensitively a function's output responds to tiny changes in its input. starting from the slope of a secant line across width $h$, taking the limit $h \\to 0$ collapses the two points together to yield the exact slope of the tangent line at $x$.",
    body:
      "<h2>from average rate to instantaneous slope</h2><p>between two inputs $x$ and $x + h$, the average rate of change is simply rise over run: $\\frac{f(x+h)-f(x)}{h}$, which draws a straight secant chord cutting across the curve.</p><p>sliding $h$ closer and closer to zero rotates that chord until it kisses the graph at a single point, giving the tangent slope $f'(x)$—the exact velocity on a position-time graph or marginal cost in economics.</p><div class=\"formula\">f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}</div><h2>linear zoom and differentiability</h2><p>whenever $f$ is differentiable at $a$, zooming tightly into $(a, f(a))$ makes the curve visually indistinguishable from its tangent line $L(x) = f(a) + f'(a)(x - a)$, enabling accurate linear approximation for small $\\Delta x$.</p><p>a function fails to have a derivative wherever continuity breaks, at sharp corners like $|x|$ where left and right slopes disagree, or at vertical tangents like $x^{1/3}$ where the slope diverges to infinity.</p><div class=\"note\">two classic notations say the same thing: lagrange writes $f'(x)$ for the slope function, while leibniz writes $\\frac{dy}{dx}$ to remind us of the limiting ratio $\\frac{\\Delta y}{\\Delta x}$.</div><h2>bare components breakdown</h2><ul><li><b>$f(x)$ (target function):</b> assigns each input value $x$ to a corresponding output height $y = f(x)$.</li><li><b>$f'(x)$ or $\\frac{dy}{dx}$ (first derivative):</b> the instantaneous rate of change (tangent line slope) of output $f$ with respect to $x$.</li><li><b>$x$ (base evaluation point):</b> the specific independent-variable position where you measure the slope.</li><li><b>$h$ or $\\Delta x$ (horizontal step width):</b> a small input increment nudging away from $x$ to form the nearby point $x + h$.</li><li><b>$f(x + h) - f(x)$ (rise / $\\Delta y$):</b> vertical output change across the interval from $x$ to $x + h$.</li><li><b>$\\lim_{h \\to 0}$ (limit operator):</b> shrinks the secant gap $h$ arbitrarily close to $0$ without dividing literally by zero.</li><li><b>$L(x) = f(a) + f'(a)(x - a)$ (linearization):</b> best straight-line approximation centered at anchor point $x = a$.</li></ul>",
    learn: [
      'Derivatives and integrals',
      'Differentiation rules: product, quotient, and chain rule',
      'Higher derivatives, concavity, and optimization',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'differentiation-rules-chain-product',
    title: 'Differentiation rules: product, quotient, and chain rule',
    formula: '\\frac{d}{dx}[f(g(x))] = f\'(g(x))\\,g\'(x)',
    category: ['math'],
    keywords: [
      'product rule',
      'quotient rule',
      'chain rule',
      'power rule',
      'differentiation rules',
      'composite derivative',
      'derivatives',
    ],
    short: 'How derivatives propagate through sums, products, ratios, and nested composite functions.',
    answer:
      "rather than computing limits from scratch each time, differentiation obeys clean algebraic rules: linearity splits sums, the product and quotient rules handle multiplied or divided terms, and the chain rule multiplies rates of change across nested compositions.",
    body:
      "<h2>linearity and the product rule</h2><p>derivatives distribute freely across addition and constant scaling: $(af + bg)' = af' + bg'$. for two varying factors $f(x)$ and $g(x)$, think of a growing rectangle of sides $f$ and $g$: changing $x$ adds one strip along each edge, yielding $(fg)' = f'g + fg'$.</p><div class=\"formula\">(fg)' = f'g + fg', \\qquad \\left(\\frac{f}{g}\\right)' = \\frac{f'g - fg'}{g^2}</div><h2>the chain rule as linked gears</h2><p>when an outer function $f$ depends on an inner expression $u = g(x)$, nudging $x$ moves $u$ at rate $g'(x)$, which in turn moves $f(u)$ at rate $f'(u)$—so total sensitivity multiplies both ratios cleanly.</p><p>in leibniz notation the intermediate change $du$ cancels intuitively: $\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}$. repeated application handles arbitrarily deep formulas like $\\sin(e^{x^2})$ step by step from outside to inside.</p><div class=\"note\">shortcut check: for any constant power $n$, the general power rule gives $\\frac{d}{dx}(u^n) = n\\,u^{n-1}\\,u'$.</div><h2>bare components breakdown</h2><ul><li><b>$\\frac{d}{dx}[\\cdots]$ (differential operator):</b> instruction to take the instantaneous derivative of the bracketed expression with respect to variable $x$.</li><li><b>$f, g$ (component functions):</b> two distinct differentiable expressions combined via sums, products $f\\cdot g$, quotients $f/g$, or composition $f(g(x))$.</li><li><b>$f', g'$ (individual slopes):</b> the separate derivatives $df/dx$ and $dg/dx$ of each constituent factor.</li><li><b>$u = g(x)$ (inner intermediate variable):</b> the nested argument inside a composite function; $f'(g(x))$ evaluates the outer derivative while holding $g(x)$ fixed inside.</li><li><b>$g^2$ (squared denominator):</b> denominator scaling term from the quotient rule ensuring units and sign balance ($f'g - fg'$).</li><li><b>$a, b, n$ (constants):</b> fixed numerical coefficients or exponents whose own derivative is zero.</li></ul>",
    learn: [
      'How derivatives function: limits and tangent slope',
      'Implicit and logarithmic differentiation',
      'Integration by u-substitution',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'higher-derivatives-optimization',
    title: 'Higher derivatives, concavity, and optimization',
    formula: "f''(x) > 0 \\implies \\text{concave upward}, \\quad f'(c)=0",
    category: ['math'],
    keywords: [
      'second derivative',
      'concavity',
      'inflection point',
      'optimization',
      'critical point',
      'local maximum',
      'local minimum',
      'derivatives',
    ],
    short: 'Using first and second derivatives to locate peaks, valleys, curvature, and optimal designs.',
    answer:
      "differentiating $f'(x)$ again yields $f''(x)$, which measures how fast the slope itself is bending. setting $f'(x) = 0$ locates stationary candidates for maxima and minima, while the sign of $f''(x)$ reveals whether the curve bends upward like a cup or downward like a dome.",
    body:
      "<h2>slope of the slope: concavity</h2><p>while the first derivative $f'(x)$ tells whether a function climbs or falls, the second derivative $f''(x)$ governs acceleration and bending. where $f''(x) > 0$, slopes grow steeper and the curve holds water (concave up); where $f''(x) \\lt 0$, slopes decrease (concave down).</p><p>points where $f''(x)$ switches sign are inflection points—moments where growth shifts from accelerating to slowing down, such as the midpoint of a logistic S-curve.</p><div class=\"formula\">f'(c) = 0 \\text{ and } f''(c) > 0 \\implies \\text{local minimum}</div><h2>how optimization functions</h2><p>at any smooth interior peak or valley, a function must momentarily level off so its tangent line turns horizontal ($f'(c) = 0$). checking critical points alongside interval endpoints reliably identifies global extremes.</p><p>higher derivatives $f^{(n)}(x)$ continue this geometric story by building taylor polynomials that match not just height and slope, but curvature and higher-order bending near a chosen point.</p><div class=\"note\">remember: $f'(c) = 0$ alone does not guarantee an extremum—for $f(x) = x^3$ at $x=0$, both $f'(0)$ and $f''(0)$ vanish at a flat inflection saddle.</div><h2>bare components breakdown</h2><ul><li><b>$f'(x)$ (first derivative):</b> curve slope; positive means rising, negative means falling, and $f'(c)=0$ flags horizontal tangent points.</li><li><b>$f''(x)$ (second derivative):</b> rate of change of the slope ($\\frac{d}{dx}[f'(x)]$); measures upward ($> 0$) vs downward ($\\lt 0$) concavity or acceleration.</li><li><b>$c$ (critical input point):</b> candidate extremum value where $f'(c) = 0$ or $f'(c)$ is undefined.</li><li><b>$\\implies$ (logical implication):</b> reads \"implies\"—if the stationary and concavity tests hold, the classification follows.</li><li><b>$f^{(n)}(x)$ ($n$-th order derivative):</b> applying differentiation $n$ successive times to capture higher curvature terms.</li></ul>",
    learn: [
      'How derivatives function: limits and tangent slope',
      'Implicit and logarithmic differentiation',
      'Derivatives and integrals',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'implicit-logarithmic-differentiation',
    title: 'Implicit and logarithmic differentiation',
    formula: '\\frac{d}{dx}[\\ln f(x)] = \\frac{f\'(x)}{f(x)}',
    category: ['math'],
    keywords: [
      'implicit differentiation',
      'logarithmic differentiation',
      'inverse derivative',
      'related rates',
      'chain rule',
      'derivatives',
    ],
    short: 'Finding tangent slopes along curves like $x^2 + y^2 = r^2$ and variable-exponent expressions without isolating $y$.',
    answer:
      "when variables mix inside an equation such as $x^2 + y^2 = 25$, implicit differentiation differentiates both sides with respect to $x$ while multiplying every $y$-derivative by $dy/dx$ via the chain rule. logarithmic differentiation takes $\\ln$ first to turn complicated products and powers into simple sums.",
    body:
      "<h2>slopes on tangled curves</h2><p>many curves cannot be solved cleanly as a single explicit formula $y = f(x)$. treating $y$ locally as a differentiable function of $x$ lets us differentiate term by term—for a circle $x^2 + y^2 = r^2$, we immediately obtain $2x + 2y\\frac{dy}{dx} = 0$, or $\\frac{dy}{dx} = -\\frac{x}{y}$.</p><p>the same idea powers related-rates problems in physics, linking how fast a balloon's radius expands to how quickly its volume increases over time $t$.</p><div class=\"formula\">\\frac{d}{dx}(x^x) = x^x (\\ln x + 1)</div><h2>taming variable powers with logarithms</h2><p>expressions where both base and exponent depend on $x$, such as $y = x^x$, defeat both the power rule and the exponential rule alone. taking natural logarithms gives $\\ln y = x\\ln x$, turning an exponential tower into a straightforward product.</p><p>differentiating both sides produces $\\frac{y'}{y} = \\ln x + 1$, so multiplying back by $y = x^x$ recovers the exact derivative in two clean lines.</p><div class=\"note\">inverse function bonus: reflecting $(x,y)$ across $y=x$ flips rise and run, giving $(f^{-1})'(y) = \\frac{1}{f'(x)}$ whenever $f'(x) \\ne 0$.</div><h2>bare components breakdown</h2><ul><li><b>$x, y$ (coupled curve variables):</b> coordinates tied together implicitly by a relation $F(x,y)=c$ (e.g., circle radius equation $x^2+y^2=r^2$).</li><li><b>$\\frac{dy}{dx}$ or $y'$ (implicit slope factor):</b> emerges every time a $y$-term is differentiated with respect to $x$, via the chain rule.</li><li><b>$\\ln f(x)$ (natural logarithm $\\log_e$):</b> turns products into sums and exponents into multipliers before differentiating.</li><li><b>$\\frac{f'(x)}{f(x)}$ (logarithmic derivative):</b> fractional/relative rate of change of $f(x)$—literally percentage slope per unit $x$.</li><li><b>$f^{-1}$ (inverse function):</b> reverses input $x$ and output $y$, flipping slope fraction $\\Delta y/\\Delta x$ into $1/f'(x)$.</li></ul>",
    learn: [
      'Differentiation rules: product, quotient, and chain rule',
      'Logarithms and exponential rules',
      'Integration by substitution',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'riemann-sums-definite-integrals',
    title: 'How integrals function: Riemann sums and signed area',
    formula: '\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x',
    category: ['math'],
    keywords: [
      'integral',
      'integrals',
      'how integrals work',
      'riemann sum',
      'definite integral',
      'signed area',
      'accumulation',
    ],
    short: 'How slicing intervals into infinitely thin rectangles sums net accumulation and signed area beneath a curve.',
    answer:
      "a definite integral adds up infinitely many infinitesimally thin contributions $f(x)\\,dx$ across an interval $[a, b]$. geometrically it computes signed area—positive above the $x$-axis and negative below—while physically it converts a varying rate (such as speed) into total accumulated change (distance).",
    body:
      "<h2>slicing and summing rectangles</h2><p>to measure the irregular area under $y = f(x)$ from $a$ to $b$, partition $[a, b]$ into $n$ subintervals of width $\\Delta x = \\frac{b - a}{n}$ and erect rectangles of height $f(x_i^*)$ over each strip.</p><p>summing those rectangle areas forms a Riemann sum. as $n \\to \\infty$ and $\\Delta x \\to 0$, jagged stair-step errors shrink away and converge to the exact definite integral $\\int_a^b f(x)\\,dx$.</p><div class=\"formula\">\\Delta x = \\frac{b - a}{n}, \\qquad \\text{area} \\approx \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x</div><h2>signed area and accumulation</h2><p>because rectangle heights carry the sign of $f(x)$, regions below the axis count negatively—distinguishing net displacement ($\\int v(t)\\,dt$) from total distance traveled ($\\int |v(t)|\\,dt$).</p><p>the stretched-S symbol $\\int$ chosen by leibniz literally stands for <i>summa</i> (sum), while $dx$ denotes an infinitesimal slice width.</p><div class=\"note\">average value: dividing $\\int_a^b f(x)\\,dx$ by width $(b - a)$ yields the exact mean height $f_{\\text{avg}}$ of the function across the interval.</div><h2>bare components breakdown</h2><ul><li><b>$\\int_a^b$ (definite integral operator):</b> stretched S for continuous summation starting at lower bound $x=a$ and stopping at upper bound $x=b$.</li><li><b>$f(x)$ (integrand / height):</b> curve value at $x$ supplying signed rectangle height (positive above the axis, negative below).</li><li><b>$dx$ vs $\\Delta x$ (slice width):</b> $\\Delta x = (b-a)/n$ is a finite rectangle width; $dx$ is its infinitesimal limit as $n \\to \\infty$.</li><li><b>$\\sum_{i=1}^n$ (discrete Riemann sum):</b> adds rectangle areas indexed by $i$ from slice $1$ through slice $n$.</li><li><b>$x_i^*$ (sample point in slice $i$):</b> chosen evaluation point inside the $i$-th subinterval (left, right, or midpoint) determining rectangle height.</li><li><b>$\\lim_{n \\to \\infty}$ (refinement limit):</b> drives slice count $n$ to infinity so stair-step approximation error vanishes.</li></ul>",
    learn: [
      'The Fundamental Theorem of Calculus (Parts 1 and 2)',
      'Derivatives and integrals',
      'Improper integrals and infinite domains',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'fundamental-theorem-of-calculus',
    title: 'The Fundamental Theorem of Calculus (Parts 1 and 2)',
    formula: '\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x), \\qquad \\int_a^b f(x)\\,dx = F(b) - F(a)',
    category: ['math'],
    keywords: [
      'fundamental theorem of calculus',
      'antiderivative',
      'indefinite integral',
      'definite integral',
      'constant of integration',
      'integrals',
      'derivatives',
    ],
    short: 'Why differentiating an area-accumulation function recovers the original curve, uniting derivatives and integrals as inverses.',
    answer:
      "the fundamental theorem of calculus links tangent slopes and area sums into two halves of one machine: Part 1 shows the rate at which accumulated area grows equals the curve's current height $f(x)$, while Part 2 computes any definite integral via $F(b) - F(a)$ using an antiderivative $F' = f$.",
    body:
      "<h2>part 1: why area's derivative is height</h2><p>define $A(x) = \\int_a^x f(t)\\,dt$ as the shaded area accumulated up to $x$. nudging $x$ forward by a tiny step $h$ adds a narrow sliver of width $h$ and approximate height $f(x)$, so $\\frac{A(x+h) - A(x)}{h} \\approx f(x)$.</p><p>taking $h \\to 0$ proves $A'(x) = f(x)$: differentiation undoes accumulation because slope measures how fast the running total is growing right at the moving boundary.</p><div class=\"formula\">\\int_a^b f(x)\\,dx = F(b) - F(a) \\quad \\text{where } F'(x) = f(x)</div><h2>part 2 and the constant +C</h2><p>because any two antiderivatives of $f$ differ only by a vertical shift constant $C$ (whose derivative is zero), indefinite integrals write $\\int f(x)\\,dx = F(x) + C$ to represent the entire parallel family of solution curves.</p><p>when computing a definite integral $F(b) - F(a)$, that arbitrary $+C$ cancels cleanly ($C - C = 0$), sparing us from ever evaluating infinite Riemann limits directly.</p><div class=\"note\">intuition check: summing every small step of change $\\sum \\Delta F$ from $a$ to $b$ telescopes cleanly into total change $F(b) - F(a)$.</div><h2>bare components breakdown</h2><ul><li><b>$A(x) = \\int_a^x f(t)\\,dt$ (accumulation function):</b> running area swept from fixed start $a$ up to variable right boundary $x$.</li><li><b>$t$ (dummy integration variable):</b> internal integration coordinate ranging from $a$ to $x$, distinct from upper endpoint variable $x$.</li><li><b>$\\frac{d}{dx}$ (outer derivative):</b> differentiates the accumulated area $A(x)$ with respect to its moving upper limit $x$, recovering $f(x)$.</li><li><b>$F(x)$ (antiderivative):</b> any function whose derivative returns $f(x)$, i.e., $F'(x) = f(x)$.</li><li><b>$F(b) - F(a)$ (net change evaluation):</b> difference between antiderivative values at endpoints $b$ and $a$, collapsing an infinite sum into subtraction.</li><li><b>$+C$ (constant of integration):</b> arbitrary vertical offset lost when differentiating, representing all parallel antiderivatives.</li></ul>",
    learn: [
      'How integrals function: Riemann sums and signed area',
      'How derivatives function: limits and tangent slope',
      'Integration by u-substitution',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'integration-by-substitution',
    title: 'Integration by u-substitution',
    formula: '\\int f(g(x))\\,g\'(x)\\,dx = \\int f(u)\\,du',
    category: ['math'],
    keywords: [
      'u substitution',
      'integration by substitution',
      'chain rule reverse',
      'change of variables',
      'integrals',
    ],
    short: 'How changing variables $u = g(x)$ reverses the chain rule to collapse composite integrals cleanly.',
    answer:
      "u-substitution spots an inner expression $u = g(x)$ alongside its derivative $du = g'(x)\\,dx$ inside an integral. substituting both transforms a tangled integrand into a simpler function of $u$, directly reversing the chain rule.",
    body:
      "<h2>reversing the chain rule</h2><p>differentiating $F(g(x))$ yields $F'(g(x))g'(x)$. running that operation backward requires recognizing the inner block $u = g(x)$ and matching its differential factor $du = g'(x)\\,dx$.</p><p>for example, in $\\int 2x\\cos(x^2)\\,dx$, setting $u = x^2$ gives $du = 2x\\,dx$, instantly simplifying the integral to $\\int \\cos(u)\\,du = \\sin(x^2) + C$.</p><div class=\"formula\">\\int_a^b f(g(x))\\,g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du</div><h2>updating definite integral bounds</h2><p>when integrating between numeric endpoints $x = a$ and $x = b$, converting those bounds to $u = g(a)$ and $u = g(b)$ lets you evaluate the finished $u$-antiderivative directly without ever converting back to $x$.</p><p>even if the exact constant multiple is missing—such as $\\int e^{3x}\\,dx$—dividing by $3$ balances $du = 3\\,dx$ effortlessly.</p><div class=\"note\">differential hygiene: always carry $dx$ and $du$ inside integrals; they track scale stretching automatically during any change of variables.</div><h2>bare components breakdown</h2><ul><li><b>$u = g(x)$ (substitution variable):</b> newly introduced variable replacing the nested inner expression inside $f(g(x))$.</li><li><b>$f(\\cdot)$ (outer template function):</b> simpler outer function (e.g., $\\cos u$ or $e^u$) revealed once $g(x)$ becomes $u$.</li><li><b>$du = g'(x)\\,dx$ (transformed differential):</b> accounts for how stretching $x$ scales step sizes in $u$, absorbing $g'(x)\\,dx$ cleanly.</li><li><b>$g(a), g(b)$ (mapped bounds):</b> original $x$-endpoints $a$ and $b$ pushed through $g$ into matching $u$-coordinates.</li></ul>",
    learn: [
      'Differentiation rules: product, quotient, and chain rule',
      'Integration by parts',
      'The Fundamental Theorem of Calculus (Parts 1 and 2)',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'integration-by-parts',
    title: 'Integration by parts',
    formula: '\\int u\\,dv = u\\,v - \\int v\\,du',
    category: ['math'],
    keywords: [
      'integration by parts',
      'product rule reverse',
      'liate',
      'tabular integration',
      'integrals',
    ],
    short: 'How reversing the product rule transfers derivatives from one factor onto another inside difficult integrals.',
    answer:
      "integration by parts rewrites the product rule $(uv)' = u'v + uv'$ in integral form: $\\int u\\,dv = uv - \\int v\\,du$. it lets you trade a hard integral for an easier one by differentiating $u$ and integrating $dv$.",
    body:
      "<h2>from product rule to integration by parts</h2><p>integrating both sides of $\\frac{d}{dx}(uv) = u\\frac{dv}{dx} + v\\frac{du}{dx}$ gives $uv = \\int u\\,dv + \\int v\\,du$. rearranging isolates $\\int u\\,dv$ so one messy factor gets simplified via differentiation.</p><p>for $\\int x e^x\\,dx$, choosing $u = x$ ($du = dx$) and $dv = e^x\\,dx$ ($v = e^x$) drops the polynomial factor completely, leaving $x e^x - \\int e^x\\,dx = (x - 1)e^x + C$.</p><div class=\"formula\">\\int x\\cos x\\,dx = x\\sin x + \\cos x + C</div><h2>choosing u and cyclic loops</h2><p>a practical order of priority for picking $u$ is <b>LIATE</b>: Logarithmic, Inverse trig, Algebraic ($x^n$), Trigonometric, Exponential—placing functions that simplify under differentiation ahead of functions easy to integrate.</p><p>applying integration by parts twice to $\\int e^x\\sin x\\,dx$ loops back to a negative copy of the original integral, which solves algebraically in one step.</p><div class=\"note\">tabular shortcut: for $x^n e^{ax}$ or $x^n \\sin(ax)$, differentiate $x^n$ down to zero and integrate the partner column with alternating $+,-,+,-$ signs.</div><h2>bare components breakdown</h2><ul><li><b>$u$ (factor to differentiate):</b> piece chosen to simplify when differentiated (such as $x$, $x^n$, or $\\ln x$ per LIATE priority).</li><li><b>$dv$ (differential factor to integrate):</b> remaining factor paired with $dx$ that must have a clean antiderivative $v = \\int dv$.</li><li><b>$du = u'(x)\\,dx$ (differentiated factor):</b> replaces $u$ inside the swapped remainder integral $\\int v\\,du$.</li><li><b>$v$ (integrated factor):</b> antiderivative recovered from $dv$, appearing in both the boundary term $uv$ and the remainder $\\int v\\,du$.</li><li><b>$u\\,v$ (boundary product term):</b> integrated corner value coming from $\\int d(uv)$ before subtracting the leftover integral.</li></ul>",
    learn: [
      'Integration by u-substitution',
      'Differentiation rules: product, quotient, and chain rule',
      'Improper integrals and infinite domains',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'improper-integrals-convergence',
    title: 'Improper integrals and infinite domains',
    formula: '\\int_1^{\\infty} \\frac{1}{x^p}\\,dx = \\frac{1}{p - 1} \\quad (p > 1)',
    category: ['math'],
    keywords: [
      'improper integral',
      'improper integrals',
      'convergence',
      'divergence',
      'p test',
      'gabriels horn',
      'integrals',
    ],
    short: 'Evaluating integrals stretching to infinity or across vertical asymptotes through limiting bounds.',
    answer:
      "when an integral covers an unbounded interval $[a, \\infty)$ or crosses an infinite spike, an improper integral replaces the trouble spot with a finite variable $t$ and takes $\\lim_{t \\to \\infty}$. if the limit approaches a finite number, the integral converges; otherwise it diverges.",
    body:
      "<h2>taming infinity with limits</h2><p>standard Riemann integration requires a bounded interval and bounded integrand. to integrate across $[1, \\infty)$, compute $\\int_1^t f(x)\\,dx$ first and let $t \\to \\infty$, asking whether the tail shrinks fast enough to lock in finite area.</p><p>amazingly, $\\int_1^\\infty x^{-2}\\,dx = \\lim_{t\\to\\infty}(1 - 1/t) = 1$, whereas $\\int_1^\\infty x^{-1}\\,dx = \\lim_{t\\to\\infty}\\ln t = \\infty$ diverges slowly forever.</p><div class=\"formula\">\\int_a^{\\infty} f(x)\\,dx = \\lim_{t \\to \\infty} \\int_a^t f(x)\\,dx</div><h2>vertical asymptotes and p-tests</h2><p>the same limit strategy handles vertical blow-ups such as $\\int_0^1 x^{-1/2}\\,dx = \\lim_{t\\to 0^+}[2\\sqrt{x}]_t^1 = 2$. here the exponent behavior flips: $x^{-p}$ converges near $0$ when $p \\lt 1$ and converges near $\\infty$ when $p > 1$.</p><p>comparing tricky integrands against known $p$-integrals reveals convergence in probability distributions, Fourier transforms, and finite-volume infinite horns.</p><div class=\"note\">caution: never integrate straight across an interior asymptote like $x=0$ in $\\int_{-1}^1 x^{-2}\\,dx$—split at $0$ and check both one-sided limits independently.</div><h2>bare components breakdown</h2><ul><li><b>$\\infty$ (unbounded upper limit):</b> indicates the domain extends without bound rather than stopping at a finite real number.</li><li><b>$t$ (temporary cutoff variable):</b> finite stand-in bound allowing normal definite integration before taking the limit.</li><li><b>$\\lim_{t \\to \\infty}$ or $\\lim_{t \\to 0^+}$ (limiting evaluation):</b> tests whether total accumulated area settles to a finite constant (converges) or grows without bound (diverges).</li><li><b>$p$ ($p$-test decay exponent):</b> controls tail/spike sharpness in $1/x^p$; for $[1,\\infty)$, $p > 1$ converges while $p \\le 1$ diverges (flipped at $0$).</li><li><b>$\\frac{1}{p-1}$ (converged tail area):</b> exact finite area under $1/x^p$ from $x=1$ to $\\infty$ whenever $p > 1$.</li></ul>",
    learn: [
      'How integrals function: Riemann sums and signed area',
      'The Fundamental Theorem of Calculus (Parts 1 and 2)',
      'Leibniz series',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
  {
    id: 'multivariable-partial-integrals',
    title: 'Partial derivatives, gradients, and multiple integrals',
    formula: '\\nabla f = \\left(\\frac{\\partial f}{\\partial x},\\, \\frac{\\partial f}{\\partial y}\\right), \\qquad V = \\iint_R f(x, y)\\,dA',
    category: ['math'],
    keywords: [
      'partial derivative',
      'gradient',
      'double integral',
      'multiple integral',
      'fubini theorem',
      'multivariable calculus',
      'derivatives',
      'integrals',
    ],
    short: 'How derivatives and integrals extend to surfaces and volumes in higher dimensions via slices and gradients.',
    answer:
      "partial derivatives slice a multivariable function $f(x, y)$ along one coordinate axis at a time while holding the others constant, and assemble into the steepest-ascent gradient vector $\\nabla f$. symmetrically, double and triple integrals sum thin columns or voxels to measure volumes, mass, and flux.",
    body:
      "<h2>partial derivatives and the gradient</h2><p>on a terrain surface $z = f(x, y)$, walking purely east keeps $y$ fixed so the east-west slope is the partial derivative $\\frac{\\partial f}{\\partial x}$, while walking north measures $\\frac{\\partial f}{\\partial y}$.</p><p>packing those directional slopes into $\\nabla f = (f_x, f_y)$ points directly up the steepest hill, powering gradient descent in engineering and machine learning.</p><div class=\"formula\">\\iint_R f(x, y)\\,dA = \\int_a^b \\! \\left(\\int_c^d f(x, y)\\,dy\\right) dx</div><h2>iterated slicing for multiple integrals</h2><p>by fubini's theorem, integrating a continuous surface over a region $R$ reduces to two nested one-dimensional integrals: first integrate along $y$ to get cross-sectional slice area $A(x)$, then integrate $A(x)$ along $x$ to get total volume.</p><p>switching into polar, cylindrical, or spherical coordinates inserts a Jacobian area-stretching factor ($r\\,dr\\,d\\theta$ in polar) so curved patches keep their exact physical size.</p><div class=\"note\">symmetrical magic: for smooth surfaces, mixed partial order does not matter—differentiating $x$ then $y$ gives the exact same result as $y$ then $x$ ($f_{xy} = f_{yx}$).</div><h2>bare components breakdown</h2><ul><li><b>$\\partial / \\partial x,\\; \\partial / \\partial y$ (partial derivative operators):</b> curly-$d$ derivatives differentiating with respect to one coordinate while freezing all other variables constant.</li><li><b>$\\nabla f$ (nabla / gradient vector):</b> vector $(f_x, f_y)$ pointing in the direction of steepest ascent, with magnitude equal to maximum directional slope.</li><li><b>$\\iint_R$ (double integral over region $R$):</b> sums column heights $f(x,y)$ across every infinitesimal patch of a 2D base domain $R$.</li><li><b>$dA = dx\\,dy$ or $r\\,dr\\,d\\theta$ (infinitesimal area element):</b> tiny 2D patch area in Cartesian coordinates or scaled polar coordinates (where $r$ is the Jacobian factor).</li><li><b>$V$ (accumulated volume):</b> total signed 3D volume trapped between surface $z=f(x,y)$ and planar region $R$.</li></ul>",
    learn: [
      'Vectors and dot products',
      'How derivatives function: limits and tangent slope',
      'How integrals function: Riemann sums and signed area',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
];
