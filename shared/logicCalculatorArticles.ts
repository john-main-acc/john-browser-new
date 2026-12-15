import type { ArticleRecord } from './knowledge';

export const logicCalculatorArticles: ArticleRecord[] = [
  // =========================================================================
  // LOGIC & FOUNDATIONS OF COMPUTATION (12 articles)
  // =========================================================================
  {
    id: 'logic-boolean-algebra-gates',
    title: 'Boolean algebra, De Morgan’s laws, and universal NAND/NOR gates',
    formula: '\\neg(A\\land B)\\equiv(\\neg A)\\lor(\\neg B),\\qquad \\neg(A\\lor B)\\equiv(\\neg A)\\land(\\neg B)',
    category: ['logic', 'physics'],
    keywords: [
      'boolean algebra',
      'de morgan laws',
      'logic gates',
      'nand',
      'nor',
      'xor',
      'digital logic',
      'circuits',
    ],
    short: 'Algebraic laws over $\{0,1\}$ that turn propositional logic into silicon CPUs using only universal NAND or NOR switches.',
    answer:
      'Boolean algebra replaces numbers with truth values $\{0,1\}$ under AND ($\\cdot$), OR ($+$), and NOT ($\\overline{A}$); De Morgan’s duality swaps AND and OR under negation, while NAND and NOR are functionally complete—able to construct any digital circuit alone.',
    body: String.raw`<h2>algebra of truth values</h2>
<p>george boole showed logical deduction obeys clean algebraic identities: associativity, distributivity ($A(B+C) = AB + AC$ and dual $A+BC = (A+B)(A+C)$), absorption ($A + AB = A$), and excluded middle ($A + \overline{A} = 1$).</p>
<div class="formula">\overline{A \cdot B} = \overline{A} + \overline{B}, \qquad \overline{A + B} = \overline{A} \cdot \overline{B}, \qquad A \oplus B = A\overline{B} + \overline{A}B</div>
<h2>why microprocessors love nand</h2>
<p>neither AND nor OR alone can invert a signal, whereas a single two-input NAND gate can wire NOT ($\text{NAND}(A,A)$), AND ($\text{NOT}(\text{NAND}(A,B))$), and OR—making NAND flash memory and CMOS logic synthesis remarkably uniform in silicon.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$A, B \in \{0, 1\}$ (Boolean propositions / bits):</b> binary truth variables taking False ($0$) or True ($1$).</li>
<li><b>$\neg A$ or $\overline{A}$ (negation / NOT):</b> flips $0 \leftrightarrow 1$.</li>
<li><b>$A \land B$ or $A\cdot B$ (conjunction / AND):</b> true ($1$) only when both $A$ and $B$ are true.</li>
<li><b>$A \lor B$ or $A + B$ (disjunction / OR):</b> true ($1$) when at least one of $A$ or $B$ is true.</li>
<li><b>$\equiv$ (logical equivalence):</b> both sides share identical truth values across every assignment; <b>$\oplus$ (XOR):</b> true when $A \neq B$.</li>
</ul>`,
    learn: [
      'Truth tables, tautologies, contradictions, and SAT satisfiability',
      'Propositional logic and connectives',
      'Semiconductor band theory, p–n junctions, LEDs, and MOSFETs',
    ],
    categoryLabels: ['logic', 'connectives'],
    isOfficial: true,
  },
  {
    id: 'logic-truth-tables-sat',
    title: 'Truth tables, tautologies, and the SAT satisfiability problem',
    formula: '2^n\\text{ truth assignments},\\qquad P \\lor \\neg P \\equiv \\top\\;(\\text{tautology})',
    category: ['logic', 'math'],
    keywords: [
      'truth tables',
      'tautology',
      'contradiction',
      'sat',
      'boolean satisfiability',
      'np complete',
      'cnf',
    ],
    short: 'Checking all $2^n$ valuations for tautologies and understanding why 3-SAT anchors computational complexity theory.',
    answer:
      'truth tables systematically test every combination of $n$ variables ($2^n$ rows) to classify tautologies (always true), contradictions (always false), and satisfiable formulas; deciding whether any assignment satisfies a large Conjunctive Normal Form (SAT) was the first proven NP-complete problem.',
    body: String.raw`<h2>exhaustive semantics via truth tables</h2>
<p>every propositional formula has a deterministic truth value given assignments to its atomic letters. two formulas are logically equivalent ($A \equiv B$) whenever their columns match identically across all $2^n$ rows—making $A \to B \equiv \neg A \lor B$ transparent at a glance.</p>
<h2>the sat explosion and modern solvers</h2>
<p>testing 10 variables needs $1{,}024$ rows; testing 300 variables exceeds the number of atoms in the observable universe. Stephen Cook and Leonid Levin proved in 1971 that Boolean Satisfiability (SAT) captures *every* problem whose solution can be checked quickly in polynomial time (NP-complete)—yet modern CDCL SAT solvers routinely crack million-variable chip verification and scheduling formulas in seconds.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$n$ (atomic proposition count):</b> number of distinct Boolean variables ($P, Q, R, \dots$) in a formula.</li>
<li><b>$2^n$ (truth-table row count):</b> exponentially growing count of all possible True/False input combinations.</li>
<li><b>$P, \neg P, \lor$ (literals &amp; disjunction):</b> variable and its negation combined by OR; CNF clauses stack OR-clauses with AND ($\land$).</li>
<li><b>$\top$ (tautology / verum):</b> always-true logical constant ($P \lor \neg P$); dual $\bot$ is contradiction ($P \land \neg P$).</li>
</ul>`,
    learn: [
      'Boolean algebra, De Morgan’s laws, and universal NAND/NOR gates',
      'Turing machines, Church–Turing thesis, and the Halting Problem',
      'Propositional logic and connectives',
    ],
    categoryLabels: ['logic', 'truth tables'],
    isOfficial: true,
  },
  {
    id: 'logic-proof-induction-contradiction',
    title: 'Mathematical induction, strong induction, and proof by contradiction',
    formula: '\\bigl(P(0)\\land \\forall k\\,(P(k)\\to P(k+1))\\bigr)\\implies \\forall n\\in\\mathbb{N}\\,P(n)',
    category: ['logic', 'math'],
    keywords: [
      'mathematical induction',
      'proof by contradiction',
      'reductio ad absurdum',
      'strong induction',
      'proof techniques',
      'logic',
    ],
    short: 'Domino-chain proofs over infinitely many integers alongside refuting impossibilities by assuming their negation.',
    answer:
      'mathematical induction proves $P(n)$ for all natural numbers by establishing a base case $P(0)$ and an inductive step $P(k)\\to P(k+1)$, while proof by contradiction assumes $\\neg P$ to derive a logical impossibility $Q \\land \\neg Q$.',
    body: String.raw`<h2>falling dominoes across infinity</h2>
<p>checking $1, 2, \dots, 10^9$ never proves a theorem for every integer. instead, induction proves two finite statements: (1) the first domino $P(0)$ falls, and (2) *if* an arbitrary domino $k$ falls, it tips $k+1$. strong induction assumes $P(0) \land \dots \land P(k)$ to prove $P(k+1)$—ideal for proving every integer $\ge 2$ factors into primes.</p>
<h2>reductio ad absurdum (proof by contradiction)</h2>
<p>to prove $\sqrt{2}$ is irrational or that infinitely many primes exist, suppose the opposite holds; trace valid deductions until two mutually incompatible facts collide ($p$ and $q$ share factor $2$ after assuming $\gcd(p,q)=1$), forcing the initial assumption to be false.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$P(n)$ (integer predicate):</b> property asserted about every natural number $n \in \mathbb{N} = \{0, 1, 2, \dots\}$.</li>
<li><b>$P(0)$ (base case):</b> direct proof that the statement holds for the starting integer ($0$ or $1$).</li>
<li><b>$\forall k\,(P(k) \to P(k+1))$ (inductive step):</b> universal implication proving any true case automatically forces the very next case.</li>
<li><b>$\land, \implies$ (logical conjunction &amp; entailment):</b> combining base case and step implies truth across all $\mathbb{N}$.</li>
<li><b>$\neg P \implies (Q \land \neg Q)$ (contradiction schema):</b> assuming falsehood of target claim $P$ forces an impossible collision of $Q$ and its negation.</li>
</ul>`,
    learn: [
      'Logical arguments and rules of inference',
      'Cantor’s set theory, diagonalization, and sizes of infinity',
      'Prime numbers',
    ],
    categoryLabels: ['logic', 'quantifiers'],
    isOfficial: true,
  },
  {
    id: 'logic-cantor-infinity-diagonal',
    title: 'Cantor’s set theory, diagonalization, and sizes of infinity',
    formula: '|\\mathbb{N}| = |\\mathbb{Q}| = \\aleph_0 < |\\mathbb{R}| = 2^{\\aleph_0}',
    category: ['logic', 'math'],
    keywords: [
      'cantor',
      'diagonalization',
      'infinity',
      'aleph null',
      'uncountable',
      'countable',
      'set theory',
      'cardinality',
    ],
    short: 'Why rational fractions match counting numbers one-to-one while the real numbers form a strictly larger infinity.',
    answer:
      'Georg Cantor compared infinite sets via one-to-one bijections, proving rational numbers are countably infinite ($\\aleph_0$) while real numbers cannot be listed completely—since flipping the $n$-th digit of the $n$-th listed decimal builds a missing real number.',
    body: String.raw`<h2>one-to-one pairing in Hilbert's infinite hotel</h2>
<p>finite intuition says a whole is larger than its part, yet pairing $n \leftrightarrow 2n$ matches all integers with just the even integers, and zig-zagging fractions proves $|\mathbb{Q}| = |\mathbb{N}| = \aleph_0$.</p>
<h2>cantor's diagonal slash</h2>
<p>suppose someone hands you a complete numbered list $r_1, r_2, r_3, \dots$ of every real number between $0$ and $1$. construct a new number $d$ whose $n$-th decimal digit differs from the $n$-th digit of $r_n$ (avoiding trailing 9s). then $d$ differs from $r_1$ at digit 1, $r_2$ at digit 2, and every $r_n$ on the list—proving $|\mathbb{R}| > |\mathbb{N}|$ and launching an endless ladder of larger infinities via power sets $|\mathcal{P}(S)| > |S|$.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$|S|$ (set cardinality):</b> generalized size of a set; two sets have equal cardinality iff a one-to-one bijection pairs them.</li>
<li><b>$\mathbb{N}, \mathbb{Q}, \mathbb{R}$ (number sets):</b> natural counting numbers, rational fractions $p/q$, and complete real number continuum.</li>
<li><b>$\aleph_0$ (aleph-null):</b> smallest infinite cardinal number, equal to $|\mathbb{N}|$ and $|\mathbb{Q}|$ (countably infinite).</li>
<li><b>$2^{\aleph_0}$ (continuum cardinality):</b> size of power set $\mathcal{P}(\mathbb{N})$ and $\mathbb{R}$, strictly larger than $\aleph_0$ via diagonalization.</li>
</ul>`,
    learn: [
      'Russell’s paradox, ZFC axioms, and why naive set theory broke',
      'Turing machines, Church–Turing thesis, and the Halting Problem',
      'Mathematical induction, strong induction, and proof by contradiction',
    ],
    categoryLabels: ['logic', 'quantifiers'],
    isOfficial: true,
  },
  {
    id: 'logic-russell-paradox-zfc',
    title: 'Russell’s paradox, ZFC axioms, and why naive set theory broke',
    formula: 'R = \\{x \\mid x \\notin x\\} \\implies (R \\in R \\iff R \\notin R)',
    category: ['logic', 'math'],
    keywords: [
      'russell paradox',
      'zfc',
      'set theory',
      'barber paradox',
      'axioms',
      'axiom of choice',
      'foundations of math',
    ],
    short: 'The five-line contradiction that collapsed unrestricted set comprehension and gave birth to modern ZFC foundations.',
    answer:
      'allowing any arbitrary predicate to form a set creates Bertrand Russell’s self-contradictory set $R = \\{x \\mid x \\notin x\\}$; Zermelo–Fraenkel set theory with Choice (ZFC) resolves this by restricting separation strictly inside already existing sets.',
    body: String.raw`<h2>the set of all sets that don't contain themselves</h2>
<p>in 1901 bertrand russell wrote to Gottlob Frege asking: let $R$ be the collection of every set that does not contain itself as a member. does $R$ belong to $R$? if $R \in R$, by definition $R \notin R$; if $R \notin R$, it qualifies to belong, so $R \in R$—just like a town barber who shaves everyone who does not shave themselves.</p>
<h2>how zfc rebuilds mathematics safely</h2>
<p>ZFC bans "unrestricted comprehension" and builds sets bottom-up from the empty set $\emptyset$ via Replacement, Power Set, Union, Infinity, Regularity (forbidding $x \in x$ loops), and the Axiom of Choice—providing the standard foundation on which practically all modern analysis, algebra, and topology rests.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$R = \{x \mid x \notin x\}$ (Russell's paradoxical class):</b> set-builder notation attempting to collect every set $x$ that is not a member ($\notin$) of itself.</li>
<li><b>$\in, \notin$ (element membership):</b> set-membership relation vs non-membership.</li>
<li><b>$\iff$ (biconditional "if and only if"):</b> links both directions so $R \in R$ forces $R \notin R$ and vice versa—a logical explosion.</li>
<li><b>$\emptyset$ (empty set) &amp; $\text{ZFC}$:</b> zero-element seed set plus Zermelo–Fraenkel axioms with Choice blocking unrestricted comprehension.</li>
</ul>`,
    learn: [
      'Cantor’s set theory, diagonalization, and sizes of infinity',
      'Gödel’s incompleteness theorems: true statements beyond proof',
      'Quantifiers and predicate logic',
    ],
    categoryLabels: ['logic', 'quantifiers'],
    isOfficial: true,
  },
  {
    id: 'logic-godel-incompleteness',
    title: 'Gödel’s incompleteness theorems: true statements beyond proof',
    formula: 'G \\equiv \\text{"}G\\text{ is not provable in }T\\text{"}',
    category: ['logic', 'math'],
    keywords: [
      'godel',
      'incompleteness theorem',
      'consistency',
      'self reference',
      'godel numbering',
      'hilbert program',
      'undecidable',
    ],
    short: 'Why no consistent, finitely describable mathematical system strong enough for arithmetic can prove every truth—or prove its own consistency.',
    answer:
      'in 1931 Kurt Gödel encoded proofs as integer Gödel numbers to construct a self-referential arithmetic sentence $G$ asserting its own unprovability: if consistent, $T$ cannot prove $G$ (so $G$ is true yet unprovable) and cannot prove its own consistency internally.',
    body: String.raw`<h2>encoding logic inside arithmetic</h2>
<p>David Hilbert hoped to capture all of mathematics inside one complete, consistent axiom list. Gödel stunned the mathematical world by assigning unique prime-power code numbers to symbols, formulas, and finite proof sequences—turning the statement "number $p$ codes a valid proof of formula $f$" into an ordinary arithmetic equation inside Peano Arithmetic.</p>
<h2>first and second incompleteness theorems</h2>
<ul>
<li><b>First Theorem:</b> any consistent computable axiom system capable of basic addition and multiplication admits true statements $G$ that neither $G$ nor $\neg G$ can be deduced from its axioms.</li>
<li><b>Second Theorem:</b> no such consistent system can prove its own freedom from contradiction $\operatorname{Con}(T)$ using only its internal rules.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$T$ (formal axiomatic theory):</b> recursively enumerable set of axioms and inference rules strong enough for integer addition and multiplication.</li>
<li><b>$G$ (Gödel sentence):</b> arithmetically encoded self-referential statement asserting its own unprovability inside $T$.</li>
<li><b>$\operatorname{Con}(T)$ (consistency statement):</b> arithmetic formula asserting no proof in $T$ derives $0=1$; unprovable inside consistent $T$.</li>
<li><b>Gödel numbering ($p_1^{c_1} p_2^{c_2}\cdots$):</b> prime-power encoding assigning unique integers to syntax symbols, formulas, and proofs.</li>
</ul>`,
    learn: [
      'Turing machines, Church–Turing thesis, and the Halting Problem',
      'Russell’s paradox, ZFC axioms, and why naive set theory broke',
      'Lambda calculus and the Curry–Howard bridge',
    ],
    categoryLabels: ['logic', 'quantifiers'],
    isOfficial: true,
  },
  {
    id: 'logic-turing-halting-problem',
    title: 'Turing machines, Church–Turing thesis, and the Halting Problem',
    formula: '\\nexists\\, H(P, x) \\;\\text{deciding whether program } P \\text{ halts on input } x',
    category: ['logic', 'math'],
    keywords: [
      'turing machine',
      'halting problem',
      'undecidable',
      'church turing thesis',
      'computability',
      'alan turing',
    ],
    short: 'Formalizing what "algorithm" means mathematically and proving why no bug-checker can predict every infinite loop.',
    answer:
      'Alan Turing defined general computation via an idealized tape-reading state machine equivalent to all real programming languages, then proved via diagonalization that no universal program $H(P,x)$ can always decide whether an arbitrary program $P$ eventually halts or loops forever.',
    body: String.raw`<h2>the universal machine on paper tape</h2>
<p>long before electronic CPUs existed, Turing modeled a mathematician with scratch paper as a read/write head scanning symbols along an infinite tape according to a finite transition table. remarkably, every programming language from Python to silicon assembly computes the exact same class of partial recursive functions (the Church–Turing thesis).</p>
<h2>why perfect static analyzers are impossible</h2>
<p>suppose an oracle program <code>H(P, x)</code> always finishes and reports whether program <code>P</code> halts on input <code>x</code>. build a mischievous wrapper <code>D(P)</code> that asks <code>H(P, P)</code> and does the exact opposite (loop forever if <code>H</code> says "halts", halt if <code>H</code> says "loops"). running <code>D(D)</code> forces an immediate self-contradiction—proving algorithmic undecidability strictly mirrors Cantor diagonalization and Gödel incompleteness.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\nexists$ (non-existence quantifier):</b> asserts there does not exist any algorithm satisfying the condition.</li>
<li><b>$P, x$ (program &amp; input string):</b> finite source-code description $P$ fed arbitrary input data $x$ on a Turing tape.</li>
<li><b>$H(P, x)$ (hypothetical halting decider):</b> universal solver claimed to always terminate and output true/false for halting behavior.</li>
<li><b>$D(P)$ (diagonal adversary):</b> wrapper inverting $H(P, P)$'s prediction so $D(D)$ contradicts any claimed $H$.</li>
</ul>`,
    learn: [
      'Gödel’s incompleteness theorems: true statements beyond proof',
      'Lambda calculus and the Curry–Howard bridge',
      'Truth tables, tautologies, and the SAT satisfiability problem',
    ],
    categoryLabels: ['logic', 'quantifiers'],
    isOfficial: true,
  },
  {
    id: 'logic-lambda-curry-howard',
    title: 'Lambda calculus and the Curry–Howard "proofs as programs" bridge',
    formula: '(\\lambda x.\\, M)\\,N \\longrightarrow_\\beta M[x := N],\\qquad \\text{Proposition} \\leftrightarrow \\text{Type},\\;\\;\\text{Proof} \\leftrightarrow \\text{Program}',
    category: ['logic', 'math'],
    keywords: [
      'lambda calculus',
      'curry howard',
      'type theory',
      'functional programming',
      'alonzo church',
      'proof assistant',
    ],
    short: 'How pure anonymous functions compute everything Turing machines do, and why intuitionistic logic proofs literally equal well-typed programs.',
    answer:
      'Alonzo Church’s $\\lambda$-calculus captures all computation through just variable binding and function substitution ($\\beta$-reduction), while the Curry–Howard isomorphism reveals that logical propositions correspond directly to data types and valid proofs correspond to terminating programs.',
    body: String.raw`<h2>computation out of pure functions</h2>
<p>every expression in untyped $\lambda$-calculus is a variable $x$, function abstraction $\lambda x.M$, or application $M\,N$—yet Church encodings represent booleans, integers, lists, and recursion without built-in hardware numbers.</p>
<h2>propositions as types, proofs as programs</h2>
<p>in typed $\lambda$-calculus, implication $A \to B$ is literally the function type accepting an $A$ and returning a $B$; conjunction $A \land B$ is a pair type $(A, B)$; and disjunction $A \lor B$ is a tagged union. running a proof normalizes redundant detours into clean direct deductions—powering modern formal theorem provers like Lean, Coq, and Rust/TypeScript static type systems.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\lambda x.\, M$ (function abstraction):</b> anonymous function taking parameter $x$ and returning body expression $M$.</li>
<li><b>$(\lambda x.\, M)\,N$ (function application):</b> feeding argument expression $N$ into the function.</li>
<li><b>$\longrightarrow_\beta$ &amp; $M[x := N]$ ($\beta$-reduction / substitution):</b> evaluation step replacing every free occurrence of $x$ inside $M$ with $N$.</li>
<li><b>$A \to B \leftrightarrow \text{Type}$ (Curry–Howard correspondence):</b> logical implication translates to function types; conjunction $A\land B$ to product pairs; proofs to terminating terms.</li>
</ul>`,
    learn: [
      'Turing machines, Church–Turing thesis, and the Halting Problem',
      'Gödel’s incompleteness theorems: true statements beyond proof',
      'Propositional logic and connectives',
    ],
    categoryLabels: ['logic', 'connectives'],
    isOfficial: true,
  },
  {
    id: 'logic-modal-necessity-possibility',
    title: 'Modal logic: necessity (□), possibility (◇), and Kripke worlds',
    formula: '\\Diamond P \\equiv \\neg \\Box \\neg P,\\qquad \\Box(P \\to Q) \\to (\\Box P \\to \\Box Q)',
    category: ['logic'],
    keywords: [
      'modal logic',
      'necessity',
      'possibility',
      'kripke semantics',
      'possible worlds',
      'epistemic logic',
      'deontic logic',
    ],
    short: 'Extending truth beyond single worlds to reason rigorously about necessity, possibility, knowledge, obligation, and time.',
    answer:
      'modal logic attaches unary operators $\\Box$ ("necessarily") and $\\Diamond$ ("possibly", defined as $\\neg\\Box\\neg$) evaluated across graphs of accessible possible worlds $w_1 R w_2$ called Kripke frames.',
    body: String.raw`<h2>truth across possible worlds</h2>
<p>classical logic asks only whether $P$ is true *here*. modal logic adds $\Box P$ (true across *every* world accessible from the current state) and $\Diamond P$ (true in *at least one* accessible world), governed by axiom $\mathbf{K}$: $\Box(P\to Q)\to(\Box P \to \Box Q)$.</p>
<h2>one formalism, many engineering readings</h2>
<ul>
<li><b>alethic necessity ($\mathbf{S5}$):</b> equivalence-relation accessibility over metaphysical or mathematical truth.</li>
<li><b>epistemic &amp; multi-agent AI:</b> $K_a P$ means "agent $a$ knows $P$" across indistinguishable states.</li>
<li><b>deontic obligation:</b> distinguishing "obligatory" ($\Box$) from "permitted" ($\Diamond$).</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\Box P$ (necessity / box operator):</b> holds if proposition $P$ is true in <i>every</i> accessible world $w'$ reachable from current world $w$.</li>
<li><b>$\Diamond P$ (possibility / diamond operator):</b> holds if $P$ is true in <i>at least one</i> accessible world ($\Diamond P \equiv \neg\Box\neg P$).</li>
<li><b>$w_1 R w_2$ (Kripke accessibility relation):</b> directed edge between possible worlds; symmetry, transitivity, and reflexivity define modal systems ($\mathbf{K}, \mathbf{T}, \mathbf{S4}, \mathbf{S5}$).</li>
<li><b>$\mathbf{K}: \Box(P\to Q)\to(\Box P\to\Box Q)$ (distribution axiom):</b> necessity distributes across logical implication.</li>
</ul>`,
    learn: [
      'Temporal, fuzzy, and multi-valued logic for engineering',
      'Quantifiers and predicate logic',
      'Logical arguments and rules of inference',
    ],
    categoryLabels: ['logic', 'logic translator'],
    isOfficial: true,
  },
  {
    id: 'logic-fuzzy-temporal-multivalued',
    title: 'Temporal, fuzzy, and multi-valued logic for engineering',
    formula: '\\mu_{A\\cap B}(x)=\\min(\\mu_A(x),\\mu_B(x)),\\qquad \\mathbf{G}\\,(\\text{req} \\to \\mathbf{F}\\,\\text{ack})',
    category: ['logic', 'physics'],
    keywords: [
      'fuzzy logic',
      'temporal logic',
      'ltl',
      'many valued logic',
      'kleene',
      'model checking',
      'formal verification',
    ],
    short: 'Replacing rigid true/false with continuous $[0,1]$ degrees or time-sequence operators that verify aircraft and chip protocols.',
    answer:
      'multi-valued and fuzzy logics generalize truth to intermediate values (like unknown or continuous degrees in $[0,1]$), whereas Linear Temporal Logic (LTL) introduces "always" ($\\mathbf{G}$), "eventually" ($\\mathbf{F}$), and "until" ($\\mathbf{U}$) to prove reactive hardware and safety systems free of deadlocks.',
    body: String.raw`<h2>shades of truth in fuzzy control</h2>
<p>Lotfi Zadeh's fuzzy logic lets sensors rate temperature as $0.7$ "warm" and $0.3$ "hot" simultaneously, blending smooth overlapping rules via $\min$/$\max$ operators for camera autofocus, train braking, and climate control without harsh threshold jitter.</p>
<h2>linear temporal logic for bug-free hardware</h2>
<p>aerospace flight software and CPU cache protocols must guarantee properties over infinite execution timelines: $\mathbf{G}(\neg\text{crash})$ ("never crash"), $\mathbf{G}(\text{request} \to \mathbf{F}\,\text{grant})$ ("every request is eventually granted"). model checkers automatically exhaustively verify finite state graphs against LTL specs before silicon fabrication.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\mu_A(x) \in [0, 1]$ (fuzzy membership degree):</b> partial truth value grading how strongly input $x$ belongs to fuzzy set $A$ ($0=$ none, $1=$ full).</li>
<li><b>$\min / \max$ (Zadeh intersection/union):</b> continuous fuzzy logic connectives generalizing Boolean AND ($\mu_{A\cap B}$) and OR ($\mu_{A\cup B}$).</li>
<li><b>$\mathbf{G}$ ("Globally / Always"):</b> LTL temporal operator asserting a condition holds at every future clock tick.</li>
<li><b>$\mathbf{F}$ ("Finally / Eventually"):</b> LTL operator asserting a condition (<code>ack</code>) becomes true at some future step after <code>req</code>.</li>
</ul>`,
    learn: [
      'Modal logic: necessity (□), possibility (◇), and Kripke worlds',
      'Boolean algebra, De Morgan’s laws, and universal NAND/NOR gates',
      'PID feedback controller and closed-loop stability',
    ],
    categoryLabels: ['logic', 'truth tables'],
    isOfficial: true,
  },
  {
    id: 'logic-bayesian-inference',
    title: 'Bayesian inference, conditional probability, and inductive logic',
    formula: 'P(H\\mid E) = \\frac{P(E\\mid H)\\,P(H)}{P(E)}',
    category: ['logic', 'math'],
    keywords: [
      'bayes theorem',
      'bayesian inference',
      'conditional probability',
      'prior',
      'posterior',
      'inductive logic',
      'base rate fallacy',
    ],
    short: 'Updating degrees of belief mathematically when noisy real-world evidence arrives, avoiding the classic base-rate fallacy.',
    answer:
      'Bayes’ theorem extends deductive true/false logic into rational belief updating: posterior confidence $P(H\\mid E)$ equals prior odds $P(H)$ multiplied by likelihood $P(E\\mid H)$ normalized across all competing explanations $P(E)$.',
    body: String.raw`<h2>updating evidence without base-rate traps</h2>
<p>suppose a medical test is $99\%$ accurate, yet the screened condition affects only $1$ in $1{,}000$ people ($P(H)=0.001$). out of $1{,}000$ tested people, $1$ true patient tests positive while roughly $10$ healthy patients trigger false positives—giving posterior chance $P(H\mid +) \approx 9\%$, not $99\%$!</p>
<div class="formula">\frac{P(H\mid E)}{P(\neg H\mid E)} = \frac{P(H)}{P(\neg H)} \cdot \frac{P(E\mid H)}{P(E\mid \neg H)}</div>
<p>writing Bayes' rule in odds form turns scientific discovery, spam filters, medical diagnostics, and Kalman robot localization into crisp multiplicative evidence weights.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$H, E$ (hypothesis &amp; evidence):</b> competing explanation/state $H$ and observed data/test result $E$.</li>
<li><b>$P(H)$ (prior probability):</b> baseline chance of $H$ (base rate) before observing current evidence $E$.</li>
<li><b>$P(E \mid H)$ (likelihood):</b> conditional probability of seeing evidence $E$ assuming $H$ is true ("given $H$").</li>
<li><b>$P(E)$ (marginal evidence probability):</b> normalizing total probability $P(E\mid H)P(H) + P(E\mid\neg H)P(\neg H)$ across all hypotheses.</li>
<li><b>$P(H \mid E)$ (posterior probability):</b> updated rational belief in $H$ after factoring in evidence $E$.</li>
</ul>`,
    learn: [
      'Information theory, Shannon entropy, and compression limits',
      'Logical fallacies, cognitive biases, and valid vs sound arguments',
      'Game theory, Nash equilibrium, and the Prisoner’s Dilemma',
    ],
    categoryLabels: ['logic', 'logic translator'],
    isOfficial: true,
  },
  {
    id: 'logic-fallacies-soundness',
    title: 'Logical fallacies, cognitive biases, and valid versus sound arguments',
    formula: '\\text{Sound} = \\text{Valid Form} + \\text{True Premises}',
    category: ['logic'],
    keywords: [
      'logical fallacies',
      'valid vs sound',
      'affirming the consequent',
      'straw man',
      'false dichotomy',
      'critical thinking',
      'deduction',
    ],
    short: 'Separating structural validity from factual truth and diagnosing formal errors like affirming the consequent.',
    answer:
      'an argument is structurally valid if true premises guarantee a true conclusion, and sound only when its premises are also actually true; formal fallacies break structural validity while informal fallacies exploit ambiguity, false dilemmas, or distraction.',
    body: String.raw`<h2>valid structure versus true premises</h2>
<p>consider: "all clouds are made of cheese; this stone is a cloud; therefore this stone is made of cheese." that syllogism is <b>valid</b> (the conclusion strictly follows from its premises) yet completely <b>unsound</b> because both premises are false. critical reasoning tests both formal structure and real-world evidence separately.</p>
<h2>classic formal and informal traps</h2>
<ul>
<li><b>affirming the consequent:</b> knowing $P \to Q$ and observing $Q$ does <i>not</i> prove $P$ (wet streets don't prove rain if sprinklers ran).</li>
<li><b>denying the antecedent:</b> knowing $P \to Q$ and $\neg P$ never guarantees $\neg Q$.</li>
<li><b>false dichotomy &amp; straw man:</b> artificially shrinking multi-option spaces to two extremes or attacking an exaggerated caricature of an opponent's claim.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{Valid Form}$ (structural entailment):</b> deductive skeleton guarantees the conclusion cannot be false whenever every premise is true.</li>
<li><b>$\text{True Premises}$ (factual soundness):</b> empirical accuracy of every starting assumption independent of argument geometry.</li>
<li><b>$\text{Sound} = \text{Valid} + \text{True Premises}$:</b> both criteria together guarantee a factually true conclusion.</li>
<li><b>$P \to Q$ fallacy traps:</b> affirming consequent ($Q \implies P$) or denying antecedent ($\neg P \implies \neg Q$) invalidly invert one-way implication arrows.</li>
</ul>`,
    learn: [
      'Logical arguments and rules of inference',
      'Bayesian inference, conditional probability, and inductive logic',
      'Propositional logic and connectives',
    ],
    categoryLabels: ['logic', 'logic translator'],
    isOfficial: true,
  },

  // =========================================================================
  // CALCULATOR & NUMERICAL COMPUTATION (8 articles)
  // =========================================================================
  {
    id: 'calc-newton-raphson-roots',
    title: 'Newton–Raphson method and numerical root-finding algorithms',
    formula: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}',
    category: ['calculator', 'math'],
    keywords: [
      'newton raphson',
      'root finding',
      'numerical methods',
      'quadratic convergence',
      'bisection',
      'calculator',
    ],
    short: 'Chasing tangent lines to double accurate digits every step when solving equations with no closed-form algebra formula.',
    answer:
      'Newton’s method iterates tangent-line x-intercepts $x_{n+1} = x_n - f(x_n)/f\'(x_n)$, converging quadratically near simple roots—doubling decimal accuracy on every single iteration—while bisection acts as a fail-safe bracket whenever slopes vanish.',
    body: String.raw`<h2>doubling precision every iteration</h2>
<p>equations like $\cos x = x$ or fifth-degree polynomials have no elementary algebraic formula. starting from guess $x_n$, linearizing $f(x) \approx f(x_n) + f'(x_n)(x - x_n) = 0$ immediately jumps to $x_{n+1} = x_n - f(x_n)/f'(x_n)$.</p>
<p>even computing $\sqrt{S}$ reduces to $x_{n+1} = \frac{1}{2}(x_n + S/x_n)$ (the ancient Babylonian step): starting at $1.5$ for $\sqrt{2}$ yields 15 exact decimal digits in just 4 multiplications!</p>
<div class="note">guardrail: if $f'(x_n) \approx 0$, Newton steps can overshoot wildly; scientific calculators pair fast Newton/secant iterations inside bracketed bisection or Brent's method for guaranteed convergence.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$x_n, x_{n+1}$ (current &amp; refined root estimate):</b> iterative sequence chasing $f(x)=0$ with quadratic convergence (correct digits double each step).</li>
<li><b>$f(x_n)$ (residual function value):</b> how far the current height remains from zero.</li>
<li><b>$f'(x_n)$ (tangent slope):</b> local derivative denominator projecting the tangent line down to its $x$-axis crossing ($-\,f(x_n)/f'(x_n)$).</li>
<li><b>$\frac{1}{2}(x_n + S/x_n)$ (Babylonian specialization):</b> Newton's step applied to $f(x) = x^2 - S$ for rapid square-root extraction.</li>
</ul>`,
    learn: [
      'Polynomial Horner evaluation and Durand–Kerner complex roots',
      'How derivatives function: limits and tangent slope',
      'CORDIC algorithms: computing sin, cos, and arctan without multiplying',
    ],
    categoryLabels: ['calculator', 'polynomials & arguments'],
    isOfficial: true,
  },
  {
    id: 'calc-ieee754-floating-point',
    title: 'IEEE 754 floating-point arithmetic, rounding, and machine epsilon',
    formula: '(-1)^s \\times 1.\\text{mantissa}_2 \\times 2^{\\text{exponent}-1023},\\qquad \\varepsilon_{\\text{mach}} = 2^{-52} \\approx 2.22\\times 10^{-16}',
    category: ['calculator', 'math'],
    keywords: [
      'ieee 754',
      'floating point',
      '0.1 + 0.2',
      'machine epsilon',
      'nan',
      'rounding error',
      'catastrophic cancellation',
      'calculator',
    ],
    short: 'Why `0.1 + 0.2 !== 0.3` in binary computers, how 64-bit doubles pack 15–17 decimal digits, and how to avoid catastrophic cancellation.',
    answer:
      'IEEE 754 64-bit floats store numbers using 1 sign bit, 11 biased exponent bits, and 52 explicit significand bits, giving ~15.95 decimal digits of precision; binary fractions like $1/10$ repeat endlessly just as $1/3$ repeats in base 10, creating tiny ulp rounding differences.',
    body: String.raw`<h2>inside a 64-bit scientific float</h2>
<p>to span everything from electron masses ($10^{-31}$) to galactic distances ($10^{26}$) inside fixed 64 bits, IEEE 754 normalizes binary scientific notation $\pm (1 + f)\cdot 2^e$, allocating special bit patterns cleanly for $\pm 0$, $\pm\infty$, subnormals, and <code>NaN</code>.</p>
<h2>the 0.1 + 0.2 trap and subtraction loss</h2>
<p>in base 10, $1/3 = 0.3333\dots$ never terminates; in base 2, $1/10 = 0.0001100110011\dots_2$ repeats endlessly, rounding slightly when truncated to 53 significant bits. even deadlier is <b>catastrophic cancellation</b>: subtracting two nearly equal noisy numbers $10^8 + 1 - 10^8$ wipes out leading digits—why well-engineered calculators rewrite $(1-\cos x)/x^2$ as $2\sin^2(x/2)/x^2$ near $x=0$.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$(-1)^s$ (sign bit $s \in \{0,1\}$):</b> $0$ for positive numbers, $1$ for negative numbers (supporting signed $-0$).</li>
<li><b>$1.\text{mantissa}_2$ (52-bit significand + implicit leading 1):</b> normalized binary fraction giving $53$ bits ($\approx 15.95$ decimal digits) of precision.</li>
<li><b>$2^{\text{exponent}-1023}$ (11-bit biased scale):</b> stored unsigned exponent minus bias $1023$ shifting magnitude across $10^{\pm 308}$.</li>
<li><b>$\varepsilon_{\text{mach}} = 2^{-52} \approx 2.22\times 10^{-16}$ (machine epsilon):</b> smallest gap above $1.0$ representable in IEEE-754 double precision.</li>
</ul>`,
    learn: [
      'Base conversions, repeating radix fractions, and complex bases',
      'Taylor and Padé approximations for calculator functions',
      'Newton–Raphson method and numerical root-finding algorithms',
    ],
    categoryLabels: ['calculator', 'scientific & multi-argument'],
    isOfficial: true,
  },
  {
    id: 'calc-cordic-trig-algorithms',
    title: 'CORDIC algorithms: computing sin, cos, and arctan with bit shifts',
    formula: 'x_{i+1}=x_i - d_i y_i 2^{-i},\\qquad y_{i+1}=y_i + d_i x_i 2^{-i},\\qquad z_{i+1}=z_i - d_i\\arctan(2^{-i})',
    category: ['calculator', 'math'],
    keywords: [
      'cordic',
      'calculator algorithms',
      'trigonometry',
      'shift and add',
      'sine cosine',
      'hardware arithmetic',
      'fpga',
    ],
    short: 'The ingenious 1959 aerospace micro-rotation trick enabling pocket calculators and FPGAs to compute trig, logs, and hyperbolic functions using only adds and shifts.',
    answer:
      'Jack Volder’s CORDIC algorithm rotates a vector toward a target angle using precomputed steps $\\theta_i = \\arctan(2^{-i})$ so every $\\tan\\theta_i$ equals $2^{-i}$—replacing expensive hardware multipliers with simple binary bit shifts and additions.',
    body: String.raw`<h2>rotating vectors without multiplying</h2>
<p>ordinary rotation by angle $\theta_i$ multiplies by $\cos\theta_i$ and $\sin\theta_i$. factoring out $\cos\theta_i$ leaves $\tan\theta_i$: by choosing elementary step angles $\theta_i = \arctan(2^{-i})$ ($45^\circ, 26.565^\circ, 14.036^\circ, \dots$), multiplying by $\tan\theta_i$ becomes a cheap right-shift by $i$ bits!</p>
<div class="formula">K = \prod_{i=0}^{N-1}\frac{1}{\sqrt{1+2^{-2i}}} \approx 0.607252935</div>
<p>pre-scaling $x_0 = K$ turns 40 binary shift-and-adds into full precision $\sin\theta$, $\cos\theta$, polar-to-rectangular vectoring ($\arctan2$), and—with hyperbolic tweaks—$\sinh, \cosh, \ln,$ and $e^x$ inside early HP scientific calculators and modern DSP silicon.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$(x_i, y_i)$ (rotating vector coordinates):</b> evolving 2D coordinates tracing toward $(\cos\theta, \sin\theta)$ across $i = 0, 1, \dots, N-1$ steps.</li>
<li><b>$z_i$ (remaining target angle):</b> residual angle still left to steer to $0$ using lookup steps $\arctan(2^{-i})$.</li>
<li><b>$d_i \in \{+1, -1\}$ (rotation direction sign):</b> picks counterclockwise or clockwise micro-rotation based on sign of $z_i$ (or $y_i$).</li>
<li><b>$2^{-i}$ (binary bit shift):</b> replaces multiplication by $\tan\theta_i$ with a pure hardware arithmetic right-shift by $i$ bits.</li>
<li><b>$K \approx 0.607253$ (CORDIC gain constant):</b> pre-computed product normalizing away the cumulative $\sec\theta_i = \sqrt{1+2^{-2i}}$ stretch of every step.</li>
</ul>`,
    learn: [
      'Taylor and Padé approximations for calculator functions',
      'Trigonometry (sine, cosine, tangent)',
      'IEEE 754 floating-point arithmetic, rounding, and machine epsilon',
    ],
    categoryLabels: ['calculator', 'scientific & multi-argument'],
    isOfficial: true,
  },
  {
    id: 'calc-polynomial-companion-roots',
    title: 'Polynomial Horner evaluation and Durand–Kerner complex roots',
    formula: 'P(x) = a_0 + x(a_1 + x(a_2 + \\cdots + x a_n)),\\qquad z_k^{(m+1)} = z_k^{(m)} - \\frac{P(z_k^{(m)})}{\\prod_{j\\neq k}(z_k^{(m)} - z_j^{(m)})}',
    category: ['calculator', 'math'],
    keywords: [
      'horner method',
      'durand kerner',
      'polynomial roots',
      'complex roots',
      'aberth',
      'calculator',
      'polynomials',
    ],
    short: 'Evaluating degree-$n$ polynomials in $n$ steps and solving all real and complex roots simultaneously without quadratic/cubic edge-case breaks.',
    answer:
      'Horner’s nested scheme evaluates any degree-$n$ polynomial in $n$ multiplies and additions with superior numeric stability, while simultaneous Durand–Kerner / Aberth iterations converge directly onto every real and complex root in the complex plane at once.',
    body: String.raw`<h2>horner's rule and synthetic division</h2>
<p>evaluating $a_3 x^3 + a_2 x^2 + a_1 x + a_0$ naively computes powers repeatedly; nesting $a_0 + x(a_1 + x(a_2 + x a_3))$ cuts arithmetic in half and simultaneously returns the deflated quotient polynomial $(x - r)Q(x)$ cleanly.</p>
<h2>finding all complex roots simultaneously</h2>
<p>because the Abel–Ruffini theorem rules out general radical formulas for degree $\ge 5$, scientific calculators place $n$ distinct complex guesses $z_1, \dots, z_n$ around a symmetry-broken circle and apply electrostatic repulsion (Durand–Kerner or Aberth–Ehrlich): each estimate slides toward a zero while dividing by distances to sibling roots prevents collapsing onto repeated roots.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$P(x), a_0 \dots a_n$ (Horner nested polynomial):</b> degree-$n$ polynomial coefficients evaluated inside-out with only $n$ multiplies and $n$ adds.</li>
<li><b>$z_k^{(m)}$ (k-th simultaneous complex root guess):</b> iteration $m$ approximation to the $k$-th root among $k=1,\dots,n$ in $\mathbb{C}$.</li>
<li><b>$P(z_k^{(m)})$ (polynomial residual):</b> numerator driving $z_k$ toward zero wherever $P \neq 0$.</li>
<li><b>$\prod_{j\neq k}(z_k^{(m)} - z_j^{(m)})$ (sibling repulsion product):</b> approximates the leading derivative while keeping guesses pushed apart toward distinct roots.</li>
</ul>`,
    learn: [
      'Polynomials and roots',
      'Newton–Raphson method and numerical root-finding algorithms',
      'Complex numbers and arguments',
    ],
    categoryLabels: ['calculator', 'polynomials & arguments'],
    isOfficial: true,
  },
  {
    id: 'calc-taylor-pade-approximations',
    title: 'Taylor series, Chebyshev economization, and Padé approximations',
    formula: 'R_{m,k}(x) = \\frac{\\sum_{j=0}^m p_j x^j}{1 + \\sum_{j=1}^k q_j x^j}',
    category: ['calculator', 'math'],
    keywords: [
      'taylor series',
      'pade approximant',
      'chebyshev',
      'minimax polynomial',
      'calculator functions',
      'range reduction',
    ],
    short: 'Why math libraries combine tiny range-reduction intervals with minimax rational fractions instead of slow raw Taylor polynomials.',
    answer:
      'while Taylor polynomials hug a curve tightly at one single center point, scientific math libraries first fold arguments into a tiny fundamental interval and evaluate Chebyshev minimax or rational Padé fractions that distribute error evenly across the entire domain.',
    body: String.raw`<h2>range reduction comes first</h2>
<p>computing $\sin(10^6)$ via Maclaurin terms $x - x^3/6 + \dots$ fails immediately due to huge alternating cancellation. instead, calculators first subtract exact multiples of $\pi/2$ (Payne–Hanek high-precision modular reduction) so the reduced angle $r$ satisfies $|r| \le \pi/4$, where even a degree-11 polynomial reaches machine precision.</p>
<h2>minimax and padé rational speedups</h2>
<p>Padé approximants divide two low-degree polynomials $P(x)/Q(x)$ to match far more derivatives and capture poles smoothly (essential near $\tan(\pi/2)$), while Remez/Chebyshev minimax optimization spreads ripple error into equal microscopic oscillations for minimal CPU cycles.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$R_{m,k}(x)$ (Padé rational approximant):</b> ratio of numerator polynomial of degree $m$ over denominator polynomial of degree $k$.</li>
<li><b>$p_0 \dots p_m$ &amp; $q_1 \dots q_k$ (Padé coefficients):</b> tuned so $R_{m,k}$ matches the target function's Taylor series through degree $m + k$ ($1$ normalizes denominator constant).</li>
<li><b>$r \in [-\pi/4, \pi/4]$ (range-reduced argument):</b> remainder after subtracting integer multiples of $\pi/2$ before polynomial evaluation.</li>
</ul>`,
    learn: [
      'CORDIC algorithms: computing sin, cos, and arctan with bit shifts',
      'IEEE 754 floating-point arithmetic, rounding, and machine epsilon',
      'Simpson’s rule and Gaussian quadrature for numerical integration',
    ],
    categoryLabels: ['calculator', 'scientific & multi-argument'],
    isOfficial: true,
  },
  {
    id: 'calc-base-conversion-radix',
    title: 'Base conversions, repeating radix fractions, and complex bases',
    formula: 'N = \\sum_{k=-m}^{n} d_k\\, b^k\\quad (0\\le d_k < b)',
    category: ['calculator', 'math'],
    keywords: [
      'base conversion',
      'radix',
      'base 6',
      'binary',
      'hexadecimal',
      'sjenaru base',
      'repeating fraction',
      'calculator',
    ],
    short: 'Converting whole integers and fractional parts across bases 2–36 (including Sjenaru base 6) and detecting cyclic repeating fractions.',
    answer:
      'positional integers convert to target base $b$ by recording remainders under repeated integer division, while fractional parts convert by repeatedly multiplying by $b$—terminating only when every prime factor of the denominator divides $b$.',
    body: String.raw`<h2>integers divide; fractions multiply</h2>
<p>converting an integer repeatedly divides by $b$ and reads remainders bottom-to-top ($100_{10} \div 6 = 16\text{ r }4$, $16\div 6 = 2\text{ r }4$, $2\div 6 = 0\text{ r }2 \implies 244_6$). for fractions between $0$ and $1$, multiply by $b$, strip off the integer digit, and track previous fractional states: whenever a remainder repeats, the digits cycle periodically forever.</p>
<h2>why terminating fractions change by base</h2>
<p>in base $10 = 2\times 5$, thirds ($1/3$) repeat forever ($0.\overline{3}_{10}$). in Sjenaru base $6 = 2\times 3$, $1/3 = 0.2_6$ and $1/2 = 0.3_6$ both terminate cleanly in one digit while fifths ($1/5$) cycle endlessly—showing termination is a property of notation, never intrinsic to the number itself.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$N$ (numeric value):</b> base-independent mathematical quantity represented by positional digits.</li>
<li><b>$b$ (radix / base):</b> positional multiplier ($b=2$ binary, $6$ Sjenaru, $10$ decimal, $16$ hex, or complex $-1+i$).</li>
<li><b>$k \in [-m, n]$ (place-value exponent):</b> nonnegative integers $k \ge 0$ index whole-part places ($b^0, b^1, \dots$); negative $k \lt 0$ index fractional places ($b^{-1}, b^{-2}, \dots$).</li>
<li><b>$d_k \in \{0, \dots, b-1\}$ (positional digit):</b> integer coefficient in position $k$ multiplying place weight $b^k$.</li>
</ul>`,
    learn: [
      'Base six and Sjenaru numbers',
      'Complex number bases',
      'IEEE 754 floating-point arithmetic, rounding, and machine epsilon',
    ],
    categoryLabels: ['calculator', 'base converter'],
    isOfficial: true,
  },
  {
    id: 'calc-simpson-gaussian-quadrature',
    title: 'Simpson’s rule and Gaussian quadrature for numerical integration',
    formula: '\\int_a^b f(x)\\,dx \\approx \\frac{\\Delta x}{3}\\bigl(f_0 + 4f_1 + 2f_2 + \\cdots + f_n\\bigr),\\qquad \\int_{-1}^1 f(x)\\,dx \\approx \\sum_{i=1}^n w_i f(x_i)',
    category: ['calculator', 'math'],
    keywords: [
      'numerical integration',
      'simpsons rule',
      'gaussian quadrature',
      'definite integral',
      'legendre polynomials',
      'calculator',
    ],
    short: 'How calculators compute impossible definite integrals like $e^{-x^2}$ to 15 digits using parabolic arcs and Legendre nodes.',
    answer:
      'functions like $e^{-x^2}$ lack elementary antiderivatives, so numerical quadrature fits piecewise parabolas (Simpson’s $O(h^4)$ rule) or places sample points asymmetrically at Legendre polynomial roots (Gaussian quadrature) to integrate polynomials up to degree $2n-1$ exactly with only $n$ evaluations.',
    body: String.raw`<h2>beyond simple rectangles and trapezoids</h2>
<p>trapezoids fit straight lines across subintervals with $O(h^2)$ error. fitting quadratic parabolas across adjacent pairs of subintervals (Simpson's $1\text{-}4\text{-}1$ weighting) cancels cubic error too, leaping accuracy to $O(h^4)$ so halving step size cuts error sixteen-fold.</p>
<h2>gaussian quadrature's magic nodes</h2>
<p>instead of spacing points evenly, Carl Friedrich Gauss proved that optimizing both sample locations $x_i$ (zeros of Legendre polynomials $P_n(x)$) and weights $w_i$ doubles exactness: just 5 function calls integrate every polynomial up to degree $9$ with zero theoretical error, making Gauss–Kronrod adaptive quadrature the gold standard inside scientific software.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\Delta x = (b-a)/n$ (uniform panel width):</b> step spacing splitting $[a,b]$ into an even number $n$ of slices for Simpson's rule.</li>
<li><b>$1\text{-}4\text{-}2\text{-}4\cdots 1$ coefficients ($f_0 + 4f_1 + 2f_2 + \cdots$):</b> parabolic Simpson weights dividing by $3$ to achieve $O(h^4)$ error cancellation.</li>
<li><b>$x_i$ (Gaussian quadrature nodes):</b> optimal sample coordinates placed symmetrically at roots of Legendre polynomial $P_n(x)$ inside $[-1,1]$.</li>
<li><b>$w_i$ (quadrature weights):</b> matched multipliers weighting each $f(x_i)$ to guarantee exactness up to polynomial degree $2n - 1$.</li>
</ul>`,
    learn: [
      'How integrals function: Riemann sums and signed area',
      'Improper integrals and infinite domains',
      'Taylor series, Chebyshev economization, and Padé approximations',
    ],
    categoryLabels: ['calculator', 'scientific & multi-argument'],
    isOfficial: true,
  },
  {
    id: 'calc-bignum-karatsuba-fft',
    title: 'Arbitrary-precision math, Karatsuba, and Fast Fourier multiplication',
    formula: 'T_{\\text{school}}(n)=O(n^2) \\longrightarrow T_{\\text{Karatsuba}}(n)=O(n^{1.585}) \\longrightarrow T_{\\text{FFT}}(n)=O(n\\log n)',
    category: ['calculator', 'math'],
    keywords: [
      'arbitrary precision',
      'bignum',
      'karatsuba',
      'fft multiplication',
      'schonhage strassen',
      'pi digits',
      'calculator',
    ],
    short: 'How computers multiply million-digit integers and compute trillions of digits of $\\pi$ without drowning in $n^2$ work.',
    answer:
      'schoolbook multiplication takes $n^2$ digit steps; Anatoly Karatsuba split numbers to replace 4 half-size multiplies with 3 ($O(n^{1.585})$), while treating digit arrays as polynomials multiplied via the Fast Fourier Transform drops complexity down to near-linear $O(n\\log n)$.',
    body: String.raw`<h2>beating the n-squared barrier</h2>
<p>multiplying two $10{,}000$-digit integers by hand takes $100{,}000{,}000$ single-digit steps. splitting $A = A_1 B + A_0$ and $C = C_1 B + C_0$ normally needs four smaller products ($A_1 C_1, A_1 C_0, A_0 C_1, A_0 C_0$), yet computing $(A_1+A_0)(C_1+C_0) - A_1 C_1 - A_0 C_0$ yields the cross terms in just <b>three</b> recursive products—cutting runtime to $n^{\log_2 3} \approx n^{1.585}$.</p>
<h2>multiplying numbers as sound waves</h2>
<p>for gigantic RSA keys and $100$-trillion-digit $\pi$ records, numbers turn into coefficient polynomials whose product is a discrete convolution. transforming digits into frequency spectra via the Fast Fourier Transform multiplies pointwise in $O(n)$ and transforms back in $O(n\log n)$ total time.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$n$ (limb / digit length):</b> count of digits (or $64\text{-bit}$ machine words) in each large operand.</li>
<li><b>$O(n^2)$ (schoolbook complexity):</b> every digit of the first number multiplies every digit of the second.</li>
<li><b>$O(n^{\log_2 3}) \approx O(n^{1.585})$ (Karatsuba bound):</b> algebraic reuse cutting $4$ half-size recursive multiplies down to $3$.</li>
<li><b>$O(n\log n)$ (FFT convolution bound):</b> Fast Fourier Transform mapping digit arrays into frequency space for $O(n)$ pointwise multiplication plus $O(n\log n)$ transform cost.</li>
</ul>`,
    learn: [
      'Fourier transform, convolution, and decibel SNR',
      'Base conversions, repeating radix fractions, and complex bases',
      'The Leibniz formula for π',
    ],
    categoryLabels: ['calculator', 'base converter'],
    isOfficial: true,
  },
];
