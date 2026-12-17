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
    short: 'How shrinking the gap between two points on a curve down to almost zero shows the exact steepness at one single spot.',
    answer:
      "a derivative tells you how fast an output number changes when you nudge the input number just a tiny bit. you start by drawing a straight line between two nearby points that are a small distance $h$ apart, then shrink that distance $h$ closer and closer to zero until both points meet at one single spot. the steepness of that final touching line is the exact slope at $x$.",
    body:
      "<h2>from average speed to exact steepness at one spot</h2><p>pick two spots on a curved line: a starting input $x$ and a nearby input $x + h$. the average steepness between them is just how much the line goes up or down divided by how far you moved sideways: $\\frac{f(x+h)-f(x)}{h}$. that straight line cutting through both points is called a secant line.</p><p>now imagine sliding that second point closer and closer to the first point so the sideways gap $h$ shrinks toward zero. the straight line turns until it only lightly touches the curve at one exact point. its steepness $f'(x)$ is the derivative—like looking at a car's speedometer at one exact second instead of averaging a whole hour-long drive.</p><div class=\"formula\">f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}</div><h2>zooming in until a curve looks straight</h2><p>whenever a curve is smooth at a spot $a$, zooming way in on the point $(a, f(a))$ makes the curve look almost completely flat, just like a straight line. that nearby straight line $L(x) = f(a) + f'(a)(x - a)$ lets you guess nearby values of the curve easily without doing hard math.</p><p>a curve does not have a clean derivative wherever it breaks apart with a jump, makes a sharp V-shaped corner like $|x|$ where the left side and right side tilt in different directions, or goes straight up and down like a vertical wall where the steepness shoots to infinity.</p><div class=\"note\">two common ways to write the same idea: Lagrange writes $f'(x)$ as a quick name for the slope, while Leibniz writes $\\frac{dy}{dx}$ to remind you it came from dividing a tiny up-or-down change $\\Delta y$ by a tiny sideways step $\\Delta x$.</div><h2>bare components breakdown</h2><ul><li><b>$f(x)$ (the starting rule or curve):</b> takes any input number $x$ and gives back a matching height $y = f(x)$ on the graph.</li><li><b>$f'(x)$ or $\\frac{dy}{dx}$ (the derivative / exact slope):</b> tells you how steep the curve is and how fast the height changes right at one single input $x$.</li><li><b>$x$ (the chosen spot):</b> the exact place along the sideways axis where you want to check the steepness.</li><li><b>$h$ or $\\Delta x$ (the tiny sideways step):</b> a small distance away from $x$ used to pick a second nearby point $x + h$.</li><li><b>$f(x + h) - f(x)$ (the up-or-down change / $\\Delta y$):</b> how much higher or lower the curve moved after taking that small step $h$.</li><li><b>$\\lim_{h \\to 0}$ (the shrinking limit):</b> means keep making the step $h$ smaller and smaller toward zero without ever actually dividing by zero.</li><li><b>$L(x) = f(a) + f'(a)(x - a)$ (the nearby straight-line guess):</b> the best straight line touching the curve at spot $x = a$ for estimating nearby points.</li></ul>",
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
    short: 'Simple shortcut rules for finding slopes when formulas are added, multiplied, divided, or tucked inside one another.',
    answer:
      "instead of doing the long shrinking-gap limit every single time, you can use a few reliable shortcut rules. added parts can be handled one by one, multiplied or divided parts use the product and quotient rules, and a formula tucked inside another formula uses the chain rule to multiply their speeds of change together.",
    body:
      "<h2>splitting sums and multiplying two changing parts</h2><p>when two formulas are added together or multiplied by plain fixed numbers, you can find the slope of each piece separately and add the results: $(af + bg)' = af' + bg'$. when two changing parts $f(x)$ and $g(x)$ are multiplied together, picture a growing rectangle whose width is $f$ and height is $g$. when $x$ nudges forward, a thin new strip grows along the right edge and another thin strip grows along the top edge, giving the product rule $(fg)' = f'g + fg'$.</p><div class=\"formula\">(fg)' = f'g + fg', \\qquad \\left(\\frac{f}{g}\\right)' = \\frac{f'g - fg'}{g^2}</div><h2>the chain rule works like linked bicycle gears</h2><p>sometimes one formula sits inside another, like $f(g(x))$. give the inner piece a nickname $u = g(x)$. nudging $x$ turns $u$ at speed $g'(x)$, and turning $u$ pushes the outer formula $f(u)$ at speed $f'(u)$. just like connected gears in a watch or bicycle, the overall speed is simply the two speeds multiplied together.</p><p>written as fractions, the middle step cancels out in a very natural way: $\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}$. by repeating this outside-to-inside step, you can peel apart deeply layered formulas like $\\sin(e^{x^2})$ one layer at a time.</p><div class=\"note\">handy power shortcut: for any fixed exponent $n$ on an inner piece $u$, bring the power down in front, lower it by one, and multiply by the inner slope: $\\frac{d}{dx}(u^n) = n\\,u^{n-1}\\,u'$.</div><h2>bare components breakdown</h2><ul><li><b>$\\frac{d}{dx}[\\cdots]$ (slope-finding instruction):</b> tells you to find how fast whatever is inside the brackets changes as $x$ changes.</li><li><b>$f, g$ (the two building-block formulas):</b> two separate smooth formulas being added, multiplied ($f\\cdot g$), divided ($f/g$), or nested inside each other ($f(g(x))$).</li><li><b>$f', g'$ (each piece's own slope):</b> how fast $f$ changes on its own and how fast $g$ changes on its own.</li><li><b>$u = g(x)$ (the inside piece):</b> the inner formula tucked inside the outer formula; $f'(g(x))$ means take the outer slope while keeping the inside piece untouched.</li><li><b>$g^2$ (the bottom piece squared):</b> goes under the quotient rule $(f'g - fg')/g^2$ so the size and plus/minus signs come out right.</li><li><b>$a, b, n$ (fixed numbers):</b> steady numbers or powers that never change on their own, so their own slope is zero.</li></ul>",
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
    short: 'Using the first and second slope to find the highest peaks, lowest valleys, bending shapes, and best real-world choices.',
    answer:
      "taking the derivative a second time gives $f''(x)$, which tells you how fast the steepness itself is changing—just like acceleration tells you how fast your speed is changing. setting the first slope $f'(x) = 0$ finds flat spots where hilltops and valleys hide, and the sign of $f''(x)$ tells you whether the curve bends up like a bowl or down like an upside-down cup.",
    body:
      "<h2>how the curve bends: bowls and domes</h2><p>the first derivative $f'(x)$ tells you whether a curve is going uphill or downhill. the second derivative $f''(x)$ tells you how the curve is bending. wherever $f''(x) > 0$, the slope keeps rising, so the curve bends upward like a bowl that can hold water (concave up). wherever $f''(x) \\lt 0$, the slope keeps dropping, so the curve bends downward like a hill or dome (concave down).</p><p>a spot where $f''(x)$ switches from plus to minus or minus to plus is called an inflection point. that is the exact turning moment where growth stops speeding up and starts slowing down.</p><div class=\"formula\">f'(c) = 0 \\text{ and } f''(c) > 0 \\implies \\text{local minimum}</div><h2>finding the best highest or lowest value</h2><p>right at the very top of a smooth hill or the very bottom of a smooth valley, the curve has to level out flat for an instant, meaning its slope is zero ($f'(c) = 0$). checking all of those flat spots along with the left and right edges of your range lets you find the true highest profit, lowest cost, or shortest distance.</p><p>you can keep taking third, fourth, and higher derivatives $f^{(n)}(x)$ too. those extra layers let you build simple curved formulas (Taylor polynomials) that hug the original curve tightly in height, tilt, and bend near a chosen spot.</p><div class=\"note\">watch out: a flat spot $f'(c) = 0$ is not always a peak or a valley. for $f(x) = x^3$ at $x = 0$, the curve briefly flattens out and then keeps climbing upward instead of turning back around.</div><h2>bare components breakdown</h2><ul><li><b>$f'(x)$ (first derivative / steepness):</b> positive means climbing uphill, negative means going downhill, and $f'(c) = 0$ marks a flat spot.</li><li><b>$f''(x)$ (second derivative / bend):</b> measures how fast the steepness changes; positive means bending upward like a bowl, negative means bending downward like a dome.</li><li><b>$c$ (candidate spot):</b> a special input number where the curve goes flat ($f'(c) = 0$) or has a sharp corner where the slope breaks.</li><li><b>$\\implies$ (arrow meaning \"so this follows\"):</b> says that whenever the tests on the left are true, the conclusion on the right must be true.</li><li><b>$f^{(n)}(x)$ ($n$-th derivative):</b> taking the slope $n$ times in a row to see finer and finer details of how the curve bends.</li></ul>",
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
    short: 'Finding slopes along looped shapes like circles $x^2 + y^2 = r^2$ and tricky power formulas without getting $y$ alone first.',
    answer:
      "when $x$ and $y$ are tangled together inside one equation like a circle $x^2 + y^2 = 25$, implicit differentiation lets you find the slope of both sides right away—you just multiply every $y$-part by $dy/dx$ using the chain rule. logarithmic differentiation takes the natural log $\\ln$ first so messy stacks of powers and products break apart into easy sums.",
    body:
      "<h2>finding slopes on shapes that loop back around</h2><p>many curves, like a full circle or figure-eight, cannot be written neatly as one single $y = \\text{something}$ formula. instead of trying to get $y$ alone, you treat $y$ as a hidden formula of $x$ and take the slope of every piece in place. for a circle $x^2 + y^2 = r^2$, this quickly gives $2x + 2y\\frac{dy}{dx} = 0$, which rearranges to $\\frac{dy}{dx} = -\\frac{x}{y}$.</p><p>this same trick solves connected-speed puzzles in everyday physics, like figuring out how fast a growing balloon's air volume expands when you know how fast its width is growing over time $t$.</p><div class=\"formula\">\\frac{d}{dx}(x^x) = x^x (\\ln x + 1)</div><h2>taming variable powers with natural logs</h2><p>when $x$ appears in both the bottom base and the top power—like $y = x^x$—ordinary power rules will not work on their own. taking the natural log of both sides turns $\\ln y = x\\ln x$, pulling the scary exponent right down to the ground so it is just two simple pieces multiplied together.</p><p>taking the slope of both sides gives $\\frac{y'}{y} = \\ln x + 1$, and multiplying both sides back by $y = x^x$ gives the finished answer in just two clean steps.</p><div class=\"note\">reverse-formula bonus: swapping $x$ and $y$ flips a graph across the diagonal line $y = x$, which simply turns rise-over-run upside down, giving $(f^{-1})'(y) = \\frac{1}{f'(x)}$ whenever $f'(x) \\ne 0$.</div><h2>bare components breakdown</h2><ul><li><b>$x, y$ (linked coordinates):</b> two numbers tied together by one equation, such as points lying along a circle $x^2 + y^2 = r^2$.</li><li><b>$\\frac{dy}{dx}$ or $y'$ (the hidden slope piece):</b> pops out by the chain rule whenever you take the derivative of a piece containing $y$ with respect to $x$.</li><li><b>$\\ln f(x)$ (natural logarithm):</b> a helpful log tool that turns multiplication into addition and pulls exponents down in front before you take the slope.</li><li><b>$\\frac{f'(x)}{f(x)}$ (relative rate of change):</b> shows how fast $f(x)$ is changing compared to its own current size—like a percentage growth rate.</li><li><b>$f^{-1}$ (reverse or inverse rule):</b> runs the formula backward from output $y$ back to input $x$, which flips its steepness upside down to $1/f'(x)$.</li></ul>",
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
    short: 'How cutting a curved shape into thinner and thinner vertical strips adds up the exact total area and total change.',
    answer:
      "a definite integral adds together an endless number of razor-thin vertical strips $f(x)\\,dx$ from a starting point $a$ to an ending point $b$. on a graph it measures signed area—counting space above the flat axis as plus and space below as minus—and in real life it turns a changing speed into total distance traveled.",
    body:
      "<h2>cutting a curved shape into skinny rectangles</h2><p>to measure the bumpy area underneath a curve $y = f(x)$ from $a$ to $b$, slice the gap from $a$ to $b$ into $n$ narrow strips, each with width $\\Delta x = \\frac{b - a}{n}$. stand a tall thin rectangle on every strip up to the height of the curve $f(x_i^*)$.</p><p>adding up all those rectangle areas gives a Riemann sum. as you slice into more and more strips ($n \\to \\infty$) so each strip gets thinner and thinner ($\\Delta x \\to 0$), the blocky stair-step corners disappear and settle onto the exact area $\\int_a^b f(x)\\,dx$.</p><div class=\"formula\">\\Delta x = \\frac{b - a}{n}, \\qquad \\text{area} \\approx \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x</div><h2>plus area, minus area, and building up totals</h2><p>because a strip's height keeps the plus or minus sign of $f(x)$, parts dipping below the axis subtract from the total. for a moving car, adding signed speed ($\\int v(t)\\,dt$) tells you how far you ended up from home, while adding the size of speed ($\\int |v(t)|\\,dt$) tells you the total miles put on the tires.</p><p>the tall stretched-S sign $\\int$ chosen by Leibniz literally stands for the word <i>sum</i>, while $dx$ stands for a razor-thin slice width.</p><div class=\"note\">average height trick: dividing the total area $\\int_a^b f(x)\\,dx$ by the total width $(b - a)$ gives the exact average height $f_{\\text{avg}}$ of the curve across that stretch.</div><h2>bare components breakdown</h2><ul><li><b>$\\int_a^b$ (the smooth adding sign):</b> a stretched letter S that means add up everything smoothly starting at $x = a$ and ending at $x = b$.</li><li><b>$f(x)$ (the strip height):</b> the height of the curve at spot $x$ (positive above the zero line, negative below it).</li><li><b>$dx$ vs $\\Delta x$ (the strip width):</b> $\\Delta x = (b-a)/n$ is a real measurable strip width; $dx$ is what that width becomes when you slice into endlessly thin pieces.</li><li><b>$\\sum_{i=1}^n$ (the step-by-step sum):</b> adds up the area of every numbered rectangle from slice $1$ up to slice $n$.</li><li><b>$x_i^*$ (the test spot inside slice $i$):</b> the chosen spot inside each narrow strip where you check the curve's height to build the rectangle.</li><li><b>$\\lim_{n \\to \\infty}$ (endlessly fine slicing):</b> means let the number of slices grow without stopping so the blocky corners shrink away to zero error.</li></ul>",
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
    short: 'Why finding the slope of a growing area brings back the original curve, showing that derivatives and integrals undo each other.',
    answer:
      "the fundamental theorem of calculus connects slopes and areas into opposite sides of the same coin. Part 1 shows that how fast your shaded area is growing right now equals the curve's current height $f(x)$. Part 2 gives a huge shortcut: to find the total area from $a$ to $b$, just find a formula $F$ whose slope is $f$ and subtract $F(b) - F(a)$.",
    body:
      "<h2>part 1: why the growth speed of area equals height</h2><p>call $A(x) = \\int_a^x f(t)\\,dt$ the running total of shaded area collected from $a$ up to a moving right edge $x$. if you push that right edge forward by a tiny bit $h$, you paint one more thin sliver whose width is $h$ and whose height is about $f(x)$. dividing the new area by the step $h$ gives $\\frac{A(x+h) - A(x)}{h} \\approx f(x)$.</p><p>shrinking $h$ down to zero proves $A'(x) = f(x)$. finding the slope undoes adding up area because the speed at which the total grows is simply how tall the wall is at the moving edge.</p><div class=\"formula\">\\int_a^b f(x)\\,dx = F(b) - F(a) \\quad \\text{where } F'(x) = f(x)</div><h2>part 2 and why we write +C</h2><p>if you shift any graph straight up or down by a fixed number $C$, its steepness never changes. because of that, when you run a derivative backward without start and end points, you write $\\int f(x)\\,dx = F(x) + C$ to cover every possible shifted version of the curve.</p><p>when you subtract $F(b) - F(a)$ between two endpoints, that mystery shift cancels right out ($C - C = 0$), saving you from ever having to add up infinitely many tiny rectangles by hand.</p><div class=\"note\">big-picture idea: adding up every tiny step of change from start $a$ to finish $b$ cancels all the middle steps and leaves just the final value minus the starting value, $F(b) - F(a)$.</div><h2>bare components breakdown</h2><ul><li><b>$A(x) = \\int_a^x f(t)\\,dt$ (running area total):</b> the total shaded area swept from a fixed starting line $a$ up to a moving finish line $x$.</li><li><b>$t$ (inside placeholder letter):</b> a temporary letter that walks from $a$ to $x$ inside the integral so it does not get mixed up with the outer endpoint $x$.</li><li><b>$\\frac{d}{dx}$ (outer slope check):</b> asks how fast the running area $A(x)$ grows as you slide the finish line $x$ forward, giving back $f(x)$.</li><li><b>$F(x)$ (antiderivative / reverse-slope formula):</b> any formula whose own slope equals the curve $f(x)$, meaning $F'(x) = f(x)$.</li><li><b>$F(b) - F(a)$ (finish minus start):</b> subtracting the reverse-slope formula at $a$ from its value at $b$ to get the exact total area in one step.</li><li><b>$+C$ (any fixed up-or-down shift):</b> stands for any plain number added on, since shifting a graph up or down never changes its slope.</li></ul>",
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
    short: 'How giving a messy inside chunk a simpler nickname $u = g(x)$ runs the chain rule backward to make integrals much easier.',
    answer:
      "u-substitution looks for a chunky inner piece $u = g(x)$ sitting next to its own slope $du = g'(x)\\,dx$ inside an integral. swapping both out for the cleaner letter $u$ turns a scary-looking integral into a much smaller, simpler one by running the chain rule in reverse.",
    body:
      "<h2>running the chain rule in reverse</h2><p>when you take the derivative of $F(g(x))$, the chain rule leaves behind $F'(g(x))g'(x)$. to undo that step with an integral, you spot the inner chunk $u = g(x)$ and pair it up with its matching change piece $du = g'(x)\\,dx$.</p><p>for example, in $\\int 2x\\cos(x^2)\\,dx$, naming the inside piece $u = x^2$ gives $du = 2x\\,dx$. swapping both in turns the problem into the easy integral $\\int \\cos(u)\\,du = \\sin(u) + C = \\sin(x^2) + C$.</p><div class=\"formula\">\\int_a^b f(g(x))\\,g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du</div><h2>updating start and end numbers cleanly</h2><p>if your integral has start and end numbers $x = a$ and $x = b$, you can plug both into $u = g(x)$ to get new start and end numbers $g(a)$ and $g(b)$. then you can finish the math right in $u$ without ever switching back to $x$.</p><p>even if a plain fixed multiplier is missing—like in $\\int e^{3x}\\,dx$—you can just divide by $3$ to match $du = 3\\,dx$ without any trouble.</p><div class=\"note\">helpful habit: always keep $dx$ and $du$ written inside your integrals. they automatically track how much the step size stretches or shrinks when you swap letters.</div><h2>bare components breakdown</h2><ul><li><b>$u = g(x)$ (the cleaner nickname):</b> a single short letter used to replace a busy inside chunk of the formula.</li><li><b>$f(\\cdot)$ (the simpler outer shape):</b> the easy outer pattern (such as $\\cos u$ or $e^u$) that stands out clearly once $g(x)$ is replaced by $u$.</li><li><b>$du = g'(x)\\,dx$ (the matching step size):</b> tracks how a small step in $x$ turns into a step in $u$, neatly absorbing the $g'(x)\\,dx$ piece.</li><li><b>$g(a), g(b)$ (the translated start and end points):</b> the original start $a$ and end $b$ passed through $g$ so they match the new letter $u$.</li></ul>",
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
    short: 'How running the product rule backward trades a hard integral for an easier one by moving the slope onto the friendlier piece.',
    answer:
      "integration by parts flips the product rule $(uv)' = u'v + uv'$ into an integral tool: $\\int u\\,dv = uv - \\int v\\,du$. it lets you trade a tough multiplied integral for a much simpler one by taking the slope of one piece ($u$) and integrating the other piece ($dv$).",
    body:
      "<h2>turning the product rule into an integral trade</h2><p>taking the integral of both sides of $\\frac{d}{dx}(uv) = u\\frac{dv}{dx} + v\\frac{du}{dx}$ gives $uv = \\int u\\,dv + \\int v\\,du$. moving one piece to the other side lets you swap which part gets differentiated so a stubborn factor shrinks away.</p><p>for $\\int x e^x\\,dx$, picking $u = x$ (whose slope is just $du = dx$) and $dv = e^x\\,dx$ (whose integral stays $v = e^x$) wipes out the extra $x$, leaving $x e^x - \\int e^x\\,dx = (x - 1)e^x + C$.</p><div class=\"formula\">\\int x\\cos x\\,dx = x\\sin x + \\cos x + C</div><h2>picking which piece should be u</h2><p>a popular rule of thumb for picking $u$ is <b>LIATE</b>: Logs, Inverse trig, plain Algebra powers ($x^n$), Trig waves, and Exponentials. pieces near the front of that list get much simpler when you take their slope, while pieces near the end are easy to integrate.</p><p>if you run integration by parts twice on a looping problem like $\\int e^x\\sin x\\,dx$, a negative copy of your starting integral pops back up on the right side, and you can simply add it over to the left and divide by 2.</p><div class=\"note\">quick table trick: for combos like $x^n e^{ax}$ or $x^n \\sin(ax)$, make two columns—keep taking slopes of $x^n$ down to zero on the left, keep integrating the other piece on the right, and pair them diagonally with $+, -, +, -$ signs.</div><h2>bare components breakdown</h2><ul><li><b>$u$ (the piece you simplify by taking its slope):</b> usually a log or a power like $x^n$ that gets smaller and cleaner after taking its derivative.</li><li><b>$dv$ (the piece you integrate):</b> the leftover part with $dx$ that is easy to integrate into $v$.</li><li><b>$du = u'(x)\\,dx$ (the simpler new piece):</b> replaces $u$ inside the leftover integral $\\int v\\,du$ to make it easier to finish.</li><li><b>$v$ (the integrated partner):</b> the result of integrating $dv$, used both in $u\\,v$ and inside the remaining integral $\\int v\\,du$.</li><li><b>$u\\,v$ (the completed outside piece):</b> the part already finished before subtracting the simpler leftover integral.</li></ul>",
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
    short: 'How to measure area under a curve that stretches out forever or spikes straight up to infinity by sneaking up on the edge with a limit.',
    answer:
      "when an area stretches out forever toward $\\infty$ or shoots straight up along a wall, an improper integral pauses at a temporary cutoff number $t$ and then lets $t$ slide toward the trouble spot. if the total area settles down to one solid finite number, it converges; if it keeps growing forever, it diverges.",
    body:
      "<h2>measuring tails that go on forever</h2><p>ordinary integrals expect a closed start and finish with no endless spikes. to check an endless tail from $1$ to $\\infty$, first find the area from $1$ to a normal number $t$, and then watch what happens as you push $t$ bigger and bigger to see whether the tail gets skinny fast enough to hold a finite amount of paint.</p><p>surprisingly, $\\int_1^\\infty x^{-2}\\,dx = \\lim_{t\\to\\infty}(1 - 1/t) = 1$, so an endlessly long shape holds an exact area of 1! meanwhile $\\int_1^\\infty x^{-1}\\,dx = \\lim_{t\\to\\infty}\\ln t = \\infty$ never flattens out fast enough and grows without limit.</p><div class=\"formula\">\\int_a^{\\infty} f(x)\\,dx = \\lim_{t \\to \\infty} \\int_a^t f(x)\\,dx</div><h2>tall vertical spikes and the p-power rule</h2><p>the exact same sneak-up trick handles curves that shoot straight up at a wall, like $\\int_0^1 x^{-1/2}\\,dx = \\lim_{t\\to 0^+}[2\\sqrt{x}]_t^1 = 2$. notice how the power rule flips: near $0$, $1/x^p$ has finite area when $p \\lt 1$, whereas stretching out to $\\infty$ needs $p > 1$.</p><p>comparing new curves against these simple $1/x^p$ yardsticks is how scientists check probability curves, signal waves, and famous puzzles like Gabriel's Horn (a funnel that holds a finite amount of paint inside yet has an infinite outside surface).</p><div class=\"note\">watch out for hidden middle spikes: never integrate straight across a blow-up inside your range like $x = 0$ in $\\int_{-1}^1 x^{-2}\\,dx$. always split the integral right at the spike and test both sides separately.</div><h2>bare components breakdown</h2><ul><li><b>$\\infty$ (endless reach):</b> means the area keeps going forever instead of stopping at a normal finish line.</li><li><b>$t$ (temporary stopping wall):</b> a regular finite number you put in place so you can do normal math before sliding that wall out to infinity or up to a spike.</li><li><b>$\\lim_{t \\to \\infty}$ or $\\lim_{t \\to 0^+}$ (sneaking up on the edge):</b> checks whether the running area settles onto one real number (converges) or grows without bound (diverges).</li><li><b>$p$ (the drop-off power):</b> controls how quickly $1/x^p$ shrinks; for an endless tail from $1$ to $\\infty$, any power $p > 1$ gives finite area while $p \\le 1$ grows forever.</li><li><b>$\\frac{1}{p-1}$ (the exact finished tail area):</b> the clean total area under $1/x^p$ from $x = 1$ out to infinity whenever $p > 1$.</li></ul>",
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
    short: 'How slopes and areas grow into 3D hills and volumes by checking one direction at a time and stacking thin slices.',
    answer:
      "when a height $f(x, y)$ depends on two directions like a hilly landscape, a partial derivative freezes one direction still and checks the slope along the other. putting both directional slopes together makes the gradient arrow $\\nabla f$, which points straight up the steepest path. double and triple integrals stack thin slices or tiny blocks to measure total 3D volume and weight.",
    body:
      "<h2>walking one direction at a time on a 3D hill</h2><p>picture standing on a hillside where height is $z = f(x, y)$. if you walk purely east while keeping your north-south position $y$ completely frozen, the steepness under your shoes is the partial derivative $\\frac{\\partial f}{\\partial x}$. if you walk purely north while keeping $x$ frozen, you measure $\\frac{\\partial f}{\\partial y}$.</p><p>bundling those two slopes into one arrow $\\nabla f = (f_x, f_y)$ points straight uphill in the steepest possible direction. computer programs follow the opposite arrow downhill—called gradient descent—to train AI models and tune engineering designs.</p><div class=\"formula\">\\iint_R f(x, y)\\,dA = \\int_a^b \\! \\left(\\int_c^d f(x, y)\\,dy\\right) dx</div><h2>slicing a loaf of bread to find 3D volume</h2><p>just like slicing a loaf of bread, Fubini's rule lets you find the volume under a smooth 3D roof over a floor patch $R$ in two easy steps: first add up one thin slice along $y$ to get its face area $A(x)$, then add up all those slices along $x$ to get the full volume.</p><p>if the floor is round instead of square, switching to circle-based polar coordinates adds a stretching piece ($r\\,dr\\,d\\theta$) because wedges near the outer rim of a pizza are wider than wedges near the center.</p><div class=\"note\">neat symmetry fact: on smooth hills, the order you take mixed slopes does not matter—taking the east slope then the north slope gives the exact same number as taking north first and east second ($f_{xy} = f_{yx}$).</div><h2>bare components breakdown</h2><ul><li><b>$\\partial / \\partial x,\\; \\partial / \\partial y$ (one-direction slope signs):</b> the curly $d$ means find the slope along just one coordinate while holding every other coordinate completely still.</li><li><b>$\\nabla f$ (the steepest-uphill arrow / gradient):</b> an arrow $(f_x, f_y)$ pointing straight toward the steepest climb on the surface, with length equal to how steep that climb is.</li><li><b>$\\iint_R$ (double sum over a floor patch $R$):</b> adds up the height $f(x, y)$ over every tiny square covering a flat 2D region $R$.</li><li><b>$dA = dx\\,dy$ or $r\\,dr\\,d\\theta$ (tiny floor patch area):</b> the tiny flat footprint of one column—either a tiny rectangle $dx\\,dy$ or a tiny circular wedge $r\\,dr\\,d\\theta$.</li><li><b>$V$ (total 3D volume):</b> the total space trapped between the curved roof $z = f(x, y)$ and the flat floor $R$ underneath it.</li></ul>",
    learn: [
      'Vectors and dot products',
      'How derivatives function: limits and tangent slope',
      'How integrals function: Riemann sums and signed area',
    ],
    categoryLabels: ['math', 'integrals and derivatives'],
    isOfficial: true,
  },
];
