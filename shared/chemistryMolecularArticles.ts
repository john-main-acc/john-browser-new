import type { ArticleRecord } from './knowledge';

export const chemistryMolecularArticles: ArticleRecord[] = [
  // =========================================================================
  // HOW MOLECULES ARE BUILT (8 articles)
  // =========================================================================
  {
    id: 'chem-atomic-orbitals-aufbau',
    title: 'Atomic orbitals (s, p, d, f), Pauli exclusion, and Aufbau filling',
    formula: '\\psi_{n\\ell m}(r,\\theta,\\phi) = R_{n\\ell}(r)Y_\\ell^m(\\theta,\\phi),\\qquad n\\ge 1,\\; 0\\le \\ell \\lt n',
    category: ['chemistry', 'physics'],
    keywords: [
      'how molecules are built',
      'atomic orbitals',
      's p d f',
      'pauli exclusion',
      'hunds rule',
      'aufbau principle',
      'electron configuration',
      'quantum numbers',
    ],
    short: 'The quantum standing waves around a nucleus that dictate valence electrons, the periodic table, and every chemical bond.',
    answer:
      'electrons inhabit 3D quantum standing waves labeled by $(n, \\ell, m_\\ell, m_s)$; Pauli exclusion forbids two identical fermions in one orbital, Aufbau fills lowest energy shells first, and Hund’s rule spreads parallel spins before pairing.',
    body: String.raw`<h2>four quantum numbers build atomic architecture</h2>
<p>molecules start with atomic orbitals—exact solutions of the hydrogen-like Schrödinger wave equation whose shapes dictate directional bonding in space:</p>
<ul>
<li><b>principal shell ($n = 1, 2, 3, \dots$):</b> sets average radial radius and primary energy level.</li>
<li><b>angular subshell ($\ell = 0, 1, 2, 3 \leftrightarrow s, p, d, f$):</b> spherical $s$ orbitals have zero nodal planes; dumbbell $p_x, p_y, p_z$ orbitals align orthogonally along $x, y, z$; cloverleaf $d$ orbitals govern transition-metal color and catalysis.</li>
<li><b>magnetic ($m_\ell \in \{-\ell,\dots,+\ell\}$) &amp; spin ($m_s = \pm\frac{1}{2}$):</b> each spatial orbital holds at most two spin-paired electrons by the Pauli exclusion principle.</li>
</ul>
<h2>aufbau order and hund's rule</h2>
<p>electrons fill subshells in roughly increasing $n + \ell$ order ($1s, 2s, 2p, 3s, 3p, 4s, 3d\dots$). within degenerate $p$ or $d$ orbitals, Hund's rule places one parallel-spin electron into each room first to minimize Coulomb repulsion—explaining why carbon ($1s^2 2s^2 2p^2$) and oxygen carry unpaired valence electrons ready to form covalent bonds.</p>
<div class="note">periodic connection: moving across a row of the periodic table fills valence $s$ and $p$ orbitals from $1$ to $8$ electrons, driving chemical valence directly from quantum mechanics.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\psi_{n\ell m}(r,\theta,\phi)$ (atomic orbital wavefunction):</b> 3D quantum amplitude whose square $|\psi|^2$ gives electron probability density around the nucleus.</li>
<li><b>$R_{n\ell}(r)$ &amp; $Y_\ell^m(\theta,\phi)$ (radial &amp; spherical-harmonic parts):</b> $R_{n\ell}$ controls shell distance from radius $r$; $Y_\ell^m$ sculpts $s, p, d, f$ angular lobes across polar/azimuthal angles $\theta,\phi$.</li>
<li><b>$n$ (principal quantum number, $1,2,3,\dots$):</b> shell number setting main energy level and average orbital size.</li>
<li><b>$\ell$ (azimuthal/angular number, $0 \le \ell \lt n$):</b> subshell shape index ($0=s, 1=p, 2=d, 3=f$).</li>
<li><b>$m_\ell$ (magnetic quantum number, $-\ell \dots +\ell$):</b> spatial orientation of the orbital along $x, y, z$ axes ($2\ell + 1$ sub-orbitals).</li>
<li><b>$m_s = \pm\frac{1}{2}$ (electron spin):</b> intrinsic magnetic two-state label limiting each spatial orbital to at most $2$ opposite-spin electrons (Pauli exclusion).</li>
</ul>`,
    learn: [
      'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
      'Octet rule, Lewis structures, formal charge, and resonance',
      'Molecular orbital (MO) theory and bond order',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-lewis-resonance-formal-charge',
    title: 'Octet rule, Lewis structures, formal charge, and resonance',
    formula: '\\text{FC} = V - N_{\\text{nonbond}} - \\frac{1}{2}B_{\\text{bond}}',
    category: ['chemistry'],
    keywords: [
      'how molecules are built',
      'lewis structure',
      'octet rule',
      'formal charge',
      'resonance',
      'delocalization',
      'benzene',
    ],
    short: 'Blueprinting molecular connectivity by counting valence electrons, minimizing formal charge, and blending equivalent resonance forms.',
    answer:
      'Lewis structures map how atoms share valence electron pairs to reach closed octets (duet for H), formal charge identifies the lowest-energy electron distribution, and resonance averages multiple equivalent drawings into a single stabilized quantum hybrid.',
    body: String.raw`<h2>step-by-step molecular blueprinting</h2>
<p>to assemble any main-group molecule or polyatomic ion on paper: (1) sum all valence electrons (adjusting for ionic charge), (2) connect peripheral atoms to the least electronegative central atom with single bonds, (3) fill outer octets, and (4) fold lone pairs into double or triple bonds whenever the central atom falls short of eight.</p>
<div class="formula">\text{Formal Charge} = (\text{Valence } e^-) - (\text{Lone-pair } e^-) - \frac{1}{2}(\text{Shared } e^-)</div>
<h2>resonance: one quantum hybrid, not flipping pictures</h2>
<p>in ozone ($\text{O}_3$), carbonate ($\text{CO}_3^{2-}$), or benzene ($\text{C}_6\text{H}_6$), no single Lewis drawing can express identical $1.5$-order bonds. rather than oscillating back and forth, electrons delocalize simultaneously across the entire $\pi$-ring—lowering energy substantially via resonance stabilization.</p>
<div class="note">exceptions: hydrogen stops at 2 electrons, boron stabilizes happily at 6 ($\text{BF}_3$), and Period 3+ centers like phosphorus or sulfur ($\text{SF}_6$) expand beyond an octet using hypervalent bonding.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{FC}$ (formal charge):</b> hypothetical bookkeeping charge on an atom assuming covalent bonds split $50/50$; best Lewis drawings keep $|\text{FC}|$ closest to $0$.</li>
<li><b>$V$ (free-atom valence electrons):</b> outer-shell electron count from the periodic table group (e.g., $\text{C}=4, \text{N}=5, \text{O}=6$).</li>
<li><b>$N_{\text{nonbond}}$ (lone-pair electrons):</b> electrons localized exclusively on that atom as nonbonding dots (each lone pair counts as $2$).</li>
<li><b>$B_{\text{bond}}$ (total shared bonding electrons):</b> all electrons in lines attached to that atom ($2$ per single bond, $4$ double, $6$ triple), halved via $\frac{1}{2}B_{\text{bond}}$.</li>
<li><b>$\text{Resonance } \longleftrightarrow$ (quantum hybrid):</b> blends degenerate Lewis diagrams so $\pi$ electron density spreads across multiple bonds simultaneously.</li>
</ul>`,
    learn: [
      'VSEPR theory and 3D molecular geometry',
      'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
      'Chemical bonding',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-hybridization-sigma-pi',
    title: 'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
    formula: 'sp^3\\;(109.5^\\circ),\\qquad sp^2\\;(120^\\circ,\\;1\\pi),\\qquad sp\\;(180^\\circ,\\;2\\pi)',
    category: ['chemistry'],
    keywords: [
      'how molecules are built',
      'hybridization',
      'sp3',
      'sp2',
      'sp',
      'sigma bond',
      'pi bond',
      'double bond',
      'triple bond',
    ],
    short: 'Mixing atomic $s$ and $p$ orbitals into directional bonding lobes that explain tetrahedral methane, flat ethylene, and rigid double bonds.',
    answer:
      'atoms blend valence $s$ and $p$ orbitals into equivalent directional hybrids—tetrahedral $sp^3$, trigonal planar $sp^2$, or linear $sp$—while head-on overlap forms strong cylindrically symmetric $\\sigma$ bonds and side-by-side $p$ overlap creates rigid $\\pi$ bonds.',
    body: String.raw`<h2>why atomic p orbitals aren't enough</h2>
<p>pure $p_x, p_y, p_z$ orbitals sit at $90^\circ$ to one another, yet methane ($\text{CH}_4$) displays four completely identical $\text{C–H}$ bonds separated by $109.5^\circ$. linear superposition combines carbon's $2s$ and three $2p$ waves into four symmetric $sp^3$ lobes pointing toward a tetrahedron's corners.</p>
<ul>
<li><b>$sp^3$ (4 electron domains, $109.5^\circ$):</b> single bonds only; free rotation around the $\sigma$ axis (alkanes, water, ammonia).</li>
<li><b>$sp^2$ (3 domains, $120^\circ$):</b> leaves one unhybridized $p$ lobe perpendicular to the plane to overlap side-by-side into one $\pi$ bond (ethene $\text{C=C}$, carbonyl $\text{C=O}$, graphite sheets).</li>
<li><b>$sp$ (2 domains, $180^\circ$):</b> leaves two orthogonal $p$ orbitals forming a triple bond ($1\sigma + 2\pi$, as in acetylene $\text{HC}\equiv\text{CH}$ and $\text{N}_2$).</li>
</ul>
<h2>why double bonds lock geometry</h2>
<p>twisting a $\text{C=C}$ double bond breaks side-by-side $\pi$ overlap, creating a high rotation barrier that locks *cis/trans* biological isomers—the exact photophysical switch in human retinal vision.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$s, p$ (parent atomic orbitals):</b> spherical $s$ orbital and orthogonal dumbbell $p_x, p_y, p_z$ orbitals mixed mathematically on the same atom.</li>
<li><b>$sp^3$ (four tetrahedral lobes, $109.5^\circ$):</b> blends $1\,s + 3\,p$ orbitals for four single $\sigma$ bonds (like $\text{CH}_4$).</li>
<li><b>$sp^2$ (three planar lobes, $120^\circ$):</b> blends $1\,s + 2\,p$ orbitals in a triangle, leaving one vertical $p$ orbital to form a side-by-side $\pi$ bond (double bond $= 1\sigma + 1\pi$).</li>
<li><b>$sp$ (two linear lobes, $180^\circ$):</b> blends $1\,s + 1\,p$ orbital in a straight line, leaving two orthogonal $p$ orbitals to form two $\pi$ bonds (triple bond $= 1\sigma + 2\pi$).</li>
<li><b>$\sigma$ (sigma bond):</b> head-on orbital overlap along the internuclear axis, allowing free bond rotation.</li>
<li><b>$\pi$ (pi bond):</b> side-by-side $p$-orbital overlap above and below the bond axis, preventing rotation.</li>
</ul>`,
    learn: [
      'VSEPR theory and 3D molecular geometry',
      'Molecular orbital (MO) theory and bond order',
      'Stereochemistry, chirality, and enantiomers',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-vsepr-molecular-geometry',
    title: 'VSEPR theory and 3D molecular geometry',
    formula: '\\text{Steric Number} = (\\sigma\\text{ bonds}) + (\\text{lone pairs})',
    category: ['chemistry'],
    keywords: [
      'how molecules are built',
      'vsepr',
      'molecular geometry',
      'tetrahedral',
      'bent water',
      'trigonal planar',
      'octahedral',
      'bond angle',
    ],
    short: 'Predicting exact three-dimensional molecular shapes from electron-domain repulsion around each central atom.',
    answer:
      'Valence Shell Electron Pair Repulsion (VSEPR) arranges bonding pairs and lone pairs around an atom as far apart in 3D space as possible, compressing bond angles slightly wherever spacious lone pairs push bonding arms together.',
    body: String.raw`<h2>electron domains dictate 3d architecture</h2>
<p>because negatively charged electron clouds repel each other electrostatically, counting total $\sigma$-bonded neighbors plus nonbonding lone pairs (the steric number) predicts molecular shape reliably across both organic and inorganic chemistry:</p>
<ul>
<li><b>2 domains:</b> linear ($180^\circ$, e.g. $\text{CO}_2$).</li>
<li><b>3 domains:</b> trigonal planar ($120^\circ$, e.g. $\text{BF}_3$) or bent with 1 lone pair ($\text{SO}_2$).</li>
<li><b>4 domains:</b> tetrahedral ($109.5^\circ$, $\text{CH}_4$), trigonal pyramidal ($107^\circ$, $\text{NH}_3$), or bent ($104.5^\circ$, $\text{H}_2\text{O}$).</li>
<li><b>5 domains:</b> trigonal bipyramidal ($\text{PCl}_5$), seesaw ($\text{SF}_4$), T-shaped ($\text{ClF}_3$), or linear ($\text{XeF}_2$).</li>
<li><b>6 domains:</b> octahedral ($\text{SF}_6$, $90^\circ$), square pyramidal ($\text{BrF}_5$), or square planar ($\text{XeF}_4$).</li>
</ul>
<div class="note">why water bends: lone pairs spread closer to the oxygen nucleus than shared $\text{O–H}$ pairs, squeezing the $\text{H–O–H}$ angle from $109.5^\circ$ down to $104.5^\circ$ and giving water its strong dipole moment.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{Steric Number}$ (electron-domain count):</b> total regions of concentrated electron density repelling one another around a central atom.</li>
<li><b>$\sigma\text{ bonds}$ (attached neighbor count):</b> number of atoms bonded directly to the center (multiple $\pi$ bonds in a double/triple bond still occupy the same direction, counting as $1$ domain).</li>
<li><b>$\text{lone pairs}$ (nonbonding pairs):</b> unshared valence electron pairs taking up extra angular room and compressing adjacent bond angles.</li>
<li><b>Ideal angles ($180^\circ, 120^\circ, 109.5^\circ, 90^\circ$):</b> maximum-separation 3D angles for linear, trigonal planar, tetrahedral, and octahedral repulsion domains.</li>
</ul>`,
    learn: [
      'Electronegativity, bond polarity, dipole moments, and intermolecular forces',
      'Water (H₂O)',
      'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-molecular-orbital-theory',
    title: 'Molecular orbital (MO) theory: bonding, antibonding, and bond order',
    formula: '\\text{Bond Order} = \\frac{1}{2}\\left(N_{\\text{bonding}} - N_{\\text{antibonding}}\\right)',
    category: ['chemistry', 'physics'],
    keywords: [
      'how molecules are built',
      'molecular orbital theory',
      'mo diagram',
      'bonding antibonding',
      'bond order',
      'paramagnetism oxygen',
      'homo lumo',
    ],
    short: 'Combining atomic waves across an entire molecule to explain bond order, light absorption (HOMO–LUMO), and liquid oxygen’s magnetism.',
    answer:
      'in Molecular Orbital (MO) theory, atomic wavefunctions interfere constructively to form lower-energy bonding orbitals ($\\sigma, \\pi$) and destructively to form higher-energy antibonding orbitals ($\\sigma^*, \\pi^*$), predicting bond stability and why $\\text{O}_2$ is paramagnetic.',
    body: String.raw`<h2>wave interference builds molecules</h2>
<p>just as waves add or cancel, two atomic orbitals $\phi_A$ and $\phi_B$ combine into a stabilized bonding molecular orbital $\psi_+ = \phi_A + \phi_B$ (concentrating electron density between nuclei) and an unstable antibonding orbital $\psi_- = \phi_A - \phi_B$ bearing a zero-density node between nuclei.</p>
<div class="formula">\text{Bond Order} = \frac{n_b - n_a}{2}, \qquad \Delta E_{\text{gap}} = E_{\text{LUMO}} - E_{\text{HOMO}}</div>
<h2>why oxygen sticks to magnets and helium forms no dimer</h2>
<p>in $\text{He}_2$, 2 bonding and 2 antibonding electrons give $\text{Bond Order} = (2-2)/2 = 0$, so helium remains monatomic. meanwhile Lewis drawings falsely show $\text{O}_2$ with all electrons paired; MO filling places its highest two electrons singly into degenerate $\pi_{2p}^*$ orbitals with parallel spins—directly explaining why pale-blue liquid oxygen clings between magnet poles.</p>
<p>the energy gap between the Highest Occupied Molecular Orbital (HOMO) and Lowest Unoccupied Molecular Orbital (LUMO) sets a molecule's UV-visible absorption color and organic-LED emission wavelength.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{Bond Order}$ (net bond strength index):</b> $0$ means no stable molecule ($\text{He}_2$), $1$ single bond, $2$ double ($\text{O}_2$), $3$ triple ($\text{N}_2$).</li>
<li><b>$N_{\text{bonding}}$ / $n_b$ (bonding electron count):</b> electrons occupying stabilized constructive-interference $\sigma$ and $\pi$ orbitals (pulled between nuclei).</li>
<li><b>$N_{\text{antibonding}}$ / $n_a$ (antibonding electron count):</b> electrons in higher-energy destructive $\sigma^*$ and $\pi^*$ orbitals bearing an internuclear node.</li>
<li><b>$\frac{1}{2}$ factor:</b> divides electron count by $2$ because a full covalent bond consists of a pair of electrons.</li>
<li><b>$\phi_A, \phi_B \to \psi_\pm$ (LCAO wave combination):</b> atomic wavefunctions adding ($\psi_+$) or subtracting ($\psi_-$) across the whole molecule.</li>
<li><b>$\text{HOMO}, \text{LUMO}, \Delta E_{\text{gap}}$ (frontier orbitals):</b> highest filled level and lowest empty level whose difference governs optical excitation and reactivity.</li>
</ul>`,
    learn: [
      'Atomic orbitals (s, p, d, f), Pauli exclusion, and Aufbau filling',
      'Octet rule, Lewis structures, formal charge, and resonance',
      'Chemical bonding',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-polarity-intermolecular-forces',
    title: 'Electronegativity, dipole moments, and intermolecular forces',
    formula: '\\boldsymbol{\\mu} = q\\mathbf{d},\\qquad V_{\\text{London}}(r) \\propto -\\frac{\\alpha_1 \\alpha_2}{r^6}',
    category: ['chemistry', 'physics'],
    keywords: [
      'how molecules are built',
      'electronegativity',
      'dipole moment',
      'hydrogen bond',
      'van der waals',
      'london dispersion',
      'intermolecular forces',
    ],
    short: 'How asymmetric electron pull and hydrogen bonds determine boiling points, solubility, ice floating, and DNA pairing.',
    answer:
      'differences in Pauling electronegativity pull bond electrons unevenly into polar vectors; when geometry fails to cancel those vectors, permanent molecular dipoles interact alongside hydrogen bonds and universal London dispersion forces.',
    body: String.raw`<h2>from polar bonds to net molecular dipoles</h2>
<p>fluorine ($\chi = 3.98$) and oxygen ($\chi = 3.44$) tug shared electron density strongly away from carbon or hydrogen. symmetric $\text{CO}_2$ ($180^\circ$) cancels two strong $\text{C=O}$ bond dipoles to zero net polarity, whereas bent $\text{H}_2\text{O}$ sums both vectors into a large $1.85\text{ D}$ dipole.</p>
<h2>four forces holding condensed matter together</h2>
<ol>
<li><b>ion–dipole:</b> dissolves ionic salts like $\text{NaCl}$ in water.</li>
<li><b>hydrogen bonding ($\text{H}$ attached to $\text{N, O, F}$):</b> directional partial-covalent attraction raising water's boiling point by over $180^\circ\text{C}$ and zipping DNA helices together.</li>
<li><b>dipole–dipole (Keesom):</b> aligns permanent polar molecules.</li>
<li><b>London dispersion ($\propto -1/r^6$):</b> fleeting quantum electron fluctuations induce instantaneous dipoles even in nonpolar noble gases and long-chain waxes—letting geckos climb glass via millions of microscopic seta contacts.</li>
</ol>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\boldsymbol{\mu} = q\mathbf{d}$ (electric dipole vector):</b> magnitude of separated partial charge $q$ (coulombs) times separation displacement vector $\mathbf{d}$ (measured in debyes $\text{D}$).</li>
<li><b>$\chi$ (Pauling electronegativity):</b> dimensionless scale ($\text{F}=3.98, \text{O}=3.44, \text{C}=2.55, \text{H}=2.20$) rating an atom's pull on shared bonding electrons.</li>
<li><b>$V_{\text{London}}(r)$ (dispersion potential):</b> attractive quantum-fluctuation interaction energy falling sharply with the sixth power of intermolecular separation $r$.</li>
<li><b>$\alpha_1, \alpha_2$ (polarizabilities):</b> ease with which each molecule's electron cloud sloshes to form a fleeting induced dipole.</li>
<li><b>$r$ (intermolecular distance):</b> center-to-center spacing; $1/r^6$ explains why van der Waals forces require intimate molecular contact.</li>
</ul>`,
    learn: [
      'VSEPR theory and 3D molecular geometry',
      'Polymers, proteins, and DNA double-helix molecular architecture',
      'Water (H₂O)',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-stereochemistry-chirality',
    title: 'Stereochemistry, chirality, enantiomers, and biological handedness',
    formula: '\\text{Stereoisomers}_{\max} = 2^n\\quad (n\\text{ chiral centers})',
    category: ['chemistry'],
    keywords: [
      'how molecules are built',
      'stereochemistry',
      'chirality',
      'enantiomers',
      'isomers',
      'handedness',
      'optical activity',
    ],
    short: 'Why mirror-image molecules sharing identical formulas and bonds trigger totally different scents, flavors, and drug actions.',
    answer:
      'a tetrahedral carbon attached to four distinct groups is chiral—non-superimposable on its mirror image like a left and right glove—creating enantiomer pairs with identical melting points yet opposite optical rotation and selective biological receptor binding.',
    body: String.raw`<h2>molecular handedness in 3d space</h2>
<p>two molecules can share every atom and bond connectivity yet differ purely in 3D spatial arrangement. a chiral stereocenter ($sp^3$ carbon with four different substituents) produces mirror-image $(R)$ and $(S)$ enantiomers that rotate plane-polarized light by equal angles in opposite directions.</p>
<h2>why biology cares intensely about mirror images</h2>
<p>enzymes, taste buds, and odor receptors are built exclusively from left-handed $L$-amino acids and right-handed $D$-sugars. consequently, $(R)$-carvone smells like spearmint while its exact mirror twin $(S)$-carvone smells like caraway seed; similarly, asymmetric catalytic synthesis is mandatory in modern pharmaceuticals so drugs match target pockets cleanly without off-target mirror toxicity.</p>
<div class="note">geometric isomers too: rigid $\text{C=C}$ double bonds create diastereomers (*cis* vs *trans*, or $E/Z$) with distinct polarity, melting points, and packing shapes—critical in unsaturated fats and polymer elasticity.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$n$ (chiral stereocenter count):</b> number of asymmetric tetrahedral ($sp^3$) carbons bonded to four different chemical groups.</li>
<li><b>$2^n$ (maximum stereoisomer count):</b> combinatorial upper bound ($2$ handed states per center: left vs right), reduced if internal mirror symmetry creates an achiral <i>meso</i> compound.</li>
<li><b>$(R) / (S)$ (Cahn–Ingold–Prelog labels):</b> clockwise (<i>rectus</i>) vs counterclockwise (<i>sinister</i>) 3D substituent priority around a stereocenter.</li>
<li><b>$L / D$ &amp; *cis/trans* (handedness &amp; double-bond descriptors):</b> biochemical backbone configuration vs same-side / opposite-side orientation across locked $\pi$ bonds.</li>
</ul>`,
    learn: [
      'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
      'Polymers, proteins, and DNA double-helix molecular architecture',
      'Catalysis, enzymes, and the Haber–Bosch nitrogen fix',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
  {
    id: 'chem-polymers-macromolecules-dna',
    title: 'Polymers, proteins, and DNA double-helix molecular architecture',
    formula: 'n\\,\\text{monomer} \\longrightarrow -(\\text{monomer})_n- \\quad (\\text{addition or condensation})',
    category: ['chemistry'],
    keywords: [
      'how molecules are built',
      'polymers',
      'macromolecules',
      'proteins',
      'dna',
      'hydrogen bonds',
      'peptide bond',
    ],
    short: 'Scaling covalent building blocks into thousands-long synthetic plastics, folded enzyme catalysts, and self-copying DNA strands.',
    answer:
      'macromolecules link small repeating monomers into covalent chains via addition or condensation polymerization; in biology, peptide-linked amino acids fold into active 3D enzymes while complementary A=T and G≡C hydrogen-bonded base pairs twist into DNA’s double helix.',
    body: String.raw`<h2>synthetic polymers: chaining covalent backbones</h2>
<p>addition polymerization opens double bonds (turning $\text{CH}_2\text{=CH}_2$ ethylene gas into tough polyethylene), whereas condensation links bifunctional monomers while expelling small molecules like water—forming nylon polyamides, PET polyesters, and ultra-strong Kevlar aramid sheets stiffened by inter-chain hydrogen bonds.</p>
<h2>biomolecular assembly: proteins and dna</h2>
<ul>
<li><b>proteins:</b> 20 distinct amino acids link via resonance-planar amide (peptide) bonds; backbone hydrogen bonds fold chains into $\alpha$-helices and $\beta$-sheets, while hydrophobic burial sculpts active enzyme pockets.</li>
<li><b>DNA:</b> a negatively charged sugar-phosphate backbone coils outside while planar aromatic bases stack inside; exact donor-acceptor spacing forces adenine to pair strictly with thymine (2 H-bonds) and guanine with cytosine (3 H-bonds), storing heritable digital code chemically.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$n$ (degree of polymerization):</b> integer count of small repeating monomer units linked into one macromolecule (often $10^3\text{–}10^7$).</li>
<li><b>$\text{monomer} \to -(\text{monomer})_n-$ (chain notation):</b> brackets enclose the repeating structural backbone segment linked by covalent end bonds.</li>
<li><b>$\text{Peptide bond } -\text{C(=O)–NH}-$ (protein link):</b> rigid, resonance-stabilized amide bond joining amino acid monomers via water condensation.</li>
<li><b>$\text{A=T}, \text{G}\equiv\text{C}$ (base-pair H-bonds):</b> two hydrogen bonds locking Adenine–Thymine vs three hydrogen bonds locking Guanine–Cytosine across DNA strands.</li>
</ul>`,
    learn: [
      'Electronegativity, bond polarity, dipole moments, and intermolecular forces',
      'Stereochemistry, chirality, enantiomers, and biological handedness',
      'Catalysis, enzymes, and the Haber–Bosch nitrogen fix',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },

  // =========================================================================
  // REACTIONS, CATALYSIS & ELECTROCHEMISTRY (4 articles)
  // =========================================================================
  {
    id: 'chem-reaction-mechanisms-pes',
    title: 'Reaction mechanisms, nucleophiles, and potential energy surfaces',
    formula: '\\text{Rate} = k[A]^m[B]^n,\\qquad k = \\frac{k_B T}{h} e^{-\\Delta G^\\ddagger / (RT)}',
    category: ['chemistry'],
    keywords: [
      'reaction mechanism',
      'nucleophile',
      'electrophile',
      'transition state',
      'activation energy',
      'sn2',
      'kinetics',
    ],
    short: 'Tracking electron-pair arrows from electron-rich nucleophiles to electron-poor centers across mountain-pass transition states.',
    answer:
      'chemical reactions proceed step-by-step as electron-rich nucleophiles attack electron-deficient electrophiles over a free-energy saddle point (transition state $\\Delta G^\\ddagger$), with the slowest step dictating the overall experimental rate law.',
    body: String.raw`<h2>curved arrows and the mountain pass</h2>
<p>every elementary organic or inorganic step obeys conservation of orbitals and charge: curved arrows trace the flow of an electron pair from a filled HOMO (nucleophile) into an empty LUMO (electrophile). in a concerted $\text{S}_\text{N}2$ substitution, backside attack simultaneously forms a new bond and ejects a leaving group in one single-peak umbrella inversion.</p>
<div class="formula">\text{Nu}^- + \text{R–X} \longrightarrow [\text{Nu}\cdots\text{R}\cdots\text{X}]^\ddagger \longrightarrow \text{Nu–R} + \text{X}^-</div>
<h2>kinetics versus thermodynamics</h2>
<p>thermodynamics ($\Delta G^\circ$) compares reactant and product valleys to ask *whether* a reaction favors products at equilibrium, whereas kinetics ($\Delta G^\ddagger$, the saddle-point height) asks *how fast* it gets there. diamond is thermodynamically unstable relative to graphite, yet an enormous kinetic barrier keeps diamonds sparkling for billions of years.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{Rate}, k$ (reaction velocity &amp; rate constant):</b> speed of product formation ($\text{mol/(L}\cdot\text{s)}$) governed by temperature-dependent constant $k$.</li>
<li><b>$[A]^m [B]^n$ (reactant concentrations &amp; orders):</b> molarities ($\text{mol/L}$) raised to experimentally determined reaction orders $m, n$ from the slow rate-determining step.</li>
<li><b>$k_B, T, h$ (Eyring prefactor):</b> Boltzmann constant $k_B$, Kelvin temperature $T$, and Planck constant $h$, giving universal molecular collision attempt frequency $k_B T / h \sim 6\times 10^{12}\text{ s}^{-1}$.</li>
<li><b>$\Delta G^\ddagger, R$ (activation barrier &amp; gas constant):</b> free energy required to climb from reactants to the transition-state saddle ($\ddagger$), divided by $RT$ in the Boltzmann exponent.</li>
<li><b>$\text{Nu}^-, \text{R–X}$ (nucleophile &amp; substrate):</b> electron-pair donor attacking electrophilic carbon $\text{R}$ while displacing leaving group $\text{X}^-$.</li>
</ul>`,
    learn: [
      "Fick's laws of diffusion, Arrhenius kinetics, and mass balance",
      'Ideal gas law, Van der Waals gas, and Gibbs free energy',
      'Catalysis, enzymes, and the Haber–Bosch nitrogen fix',
    ],
    categoryLabels: ['chemistry', 'mixtures and compounds'],
    isOfficial: true,
  },
  {
    id: 'chem-electrochemistry-batteries',
    title: 'Electrochemistry, galvanic cells, Nernst equation, and Li-ion batteries',
    formula: 'E_{\\text{cell}} = E_{\\text{cell}}^\\circ - \\frac{RT}{nF}\\ln Q,\\qquad \\Delta G = -nFE_{\\text{cell}}',
    category: ['chemistry', 'physics'],
    keywords: [
      'electrochemistry',
      'nernst equation',
      'galvanic cell',
      'lithium ion battery',
      'redox',
      'voltage',
      'faraday constant',
    ],
    short: 'Converting spontaneous redox chemistry directly into electrical work and shuttling $\\text{Li}^+$ ions inside rechargeable batteries.',
    answer:
      'electrochemical cells split oxidation (electron loss at the anode) and reduction (electron gain at the cathode) across an external wire, producing voltage governed by the Nernst equation while lithium-ion batteries reversibly intercalate $\\text{Li}^+$ between layered electrodes.',
    body: String.raw`<h2>redox thermodynamics and the nernst potential</h2>
<p>whenever spontaneous electron transfer ($\Delta G \lt 0$) is routed through an external load instead of direct collision, chemical free energy converts cleanly into electrical voltage ($\text{J/C}$) scaled by Faraday's constant $F \approx 96{,}485\text{ C/mol}$:</p>
<div class="formula">\Delta G^\circ = -n F E_{\text{cell}}^\circ, \qquad E = E^\circ - \frac{0.0592\text{ V}}{n}\log_{10} Q\quad (\text{at } 298\text{ K})</div>
<h2>how lithium-ion batteries avoid destroying themselves</h2>
<p>during discharge, $\text{Li}^+$ ions leave a layered graphite anode, swim across a non-aqueous electrolyte membrane, and slide gently into transition-metal oxide crystals ($\text{LiCoO}_2$ or $\text{LiFePO}_4$) without shattering the crystal lattice, while electrons flow outside through your laptop or electric motor at $3.2\text{–}3.8\text{ V}$. charging simply applies higher external voltage to reverse the intercalation path cleanly.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$E_{\text{cell}}, E_{\text{cell}}^\circ$ (actual &amp; standard cell potential):</b> live cell voltage ($\text{V}$) vs idealized voltage at standard $1\text{ M}$, $1\text{ bar}$, $298\text{ K}$ conditions.</li>
<li><b>$R, T$ (thermal energy scale):</b> ideal gas constant $8.314\text{ J/(mol}\cdot\text{K)}$ times absolute temperature $T$ ($\text{K}$).</li>
<li><b>$n$ (transferred electrons):</b> moles of electrons crossing the external wire per mole of balanced redox reaction.</li>
<li><b>$F$ (Faraday constant):</b> total electric charge of one mole of electrons ($\approx 96{,}485\text{ C/mol}$).</li>
<li><b>$Q$ (reaction quotient):</b> instantaneous ratio of product concentrations/pressures to reactant concentrations/pressures; as $Q$ rises during discharge, $E_{\text{cell}}$ drops.</li>
<li><b>$\Delta G = -n F E_{\text{cell}}$ (Gibbs–voltage conversion):</b> ties positive cell voltage ($E \gt 0$) directly to spontaneous negative free energy ($\Delta G \lt 0$).</li>
</ul>`,
    learn: [
      'Fundamental circuit laws: Ohm, KVL, KCL, and power',
      'Ideal gas law, Van der Waals gas, and Gibbs free energy',
      'Chemical bonding',
    ],
    categoryLabels: ['chemistry', 'mixtures and compounds'],
    isOfficial: true,
  },
  {
    id: 'chem-catalysis-enzymes-haber',
    title: 'Catalysis, enzymes, and the Haber–Bosch nitrogen fix',
    formula: '\\text{N}_2(g) + 3\\text{H}_2(g) \\xrightleftharpoons{\\text{Fe/Ru},\\;450^\\circ\\text{C}} 2\\text{NH}_3(g)',
    category: ['chemistry'],
    keywords: [
      'catalysis',
      'catalyst',
      'enzymes',
      'haber bosch',
      'activation energy',
      'transition state',
      'chemical engineering',
    ],
    short: 'How iron surfaces and biological enzymes carve lower-energy pathways through stubborn molecular bonds without being consumed.',
    answer:
      'a catalyst accelerates both forward and reverse rates identically by offering an alternate multi-step pathway with a much lower activation barrier $\\Delta G^\\ddagger$, leaving final equilibrium unchanged while unlocking reactions from car exhaust scrubbing to ammonia synthesis.',
    body: String.raw`<h2>lowering the barrier without altering the valley</h2>
<p>catalysts never violate thermodynamics or shift equilibrium $K_{\text{eq}}$; instead, they temporarily bind reactants to stabilize the stretched transition state. because rate constants scale exponentially with $-E_a/(RT)$, cutting $E_a$ even moderately can accelerate a reaction by $10^6$ to $10^{12}$ times.</p>
<h2>the haber–bosch miracle and enzymatic precision</h2>
<p>atmospheric $\text{N}_2$ holds an astonishingly strong $945\text{ kJ/mol}$ triple bond. fritz haber and carl bosch discovered that potassium-promoted iron surfaces dissociate $\text{N}_2$ at $450^\circ\text{C}$ and $200\text{ atm}$ to synthesize ammonia fertilizer feeding roughly half the human population today.</p>
<p>meanwhile, nitrogenase enzymes inside root bacteria cleave that exact same triple bond at ambient room temperature and $1\text{ atm}$ using an intricate iron-molybdenum cofactor cage—demonstrating nature's unmatched transition-state engineering.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\text{N}_2(g), \text{H}_2(g), \text{NH}_3(g)$ (chemical states):</b> dinitrogen and dihydrogen reactant gases combining stoichiometrically ($1:3$) into $2$ moles of gaseous ammonia ($g$ = gas phase).</li>
<li><b>$\xrightleftharpoons{\text{Fe/Ru}, 450^\circ\text{C}}$ (catalyzed reversible equilibrium):</b> double half-arrows show forward synthesis and reverse decomposition compete; iron/ruthenium catalyst speeds arrival at equilibrium without being consumed.</li>
<li><b>$E_a, \Delta G^\ddagger$ (activation energy):</b> barrier height lowered by surface adsorption or enzyme active-site stabilization.</li>
<li><b>$K_{\text{eq}}$ (equilibrium constant):</b> final product-to-reactant ratio unchanged by catalysis; driven toward ammonia via high pressure ($200\text{ atm}$) by Le Chatelier's principle.</li>
</ul>`,
    learn: [
      'Reaction mechanisms, nucleophiles, and potential energy surfaces',
      "Fick's laws of diffusion, Arrhenius kinetics, and mass balance",
      'Polymers, proteins, and DNA double-helix molecular architecture',
    ],
    categoryLabels: ['chemistry', 'mixtures and compounds'],
    isOfficial: true,
  },
  {
    id: 'chem-nanomaterials-mofs',
    title: 'Nanomaterials: buckyballs (C₆₀), carbon nanotubes, and MOFs',
    formula: 'S_{\\text{BET, MOF}} \\sim 2{,}000\\text{–}7{,}000\\text{ m}^2/\\text{g}',
    category: ['chemistry', 'physics'],
    keywords: [
      'nanomaterials',
      'fullerene',
      'buckyball',
      'c60',
      'carbon nanotubes',
      'mof',
      'metal organic framework',
      'quantum dots',
    ],
    short: 'Designing hollow molecular cages, rolled carbon cylinders, and crystalline sponges whose surface areas exceed football fields per gram.',
    answer:
      'nanoscale carbon allotropes—soccer-ball $C_{60}$ fullerenes and rolled nanotubes—alongside porous Metal–Organic Frameworks (MOFs) unlock tunable strength, quantum confinement, and colossal internal surface area for carbon capture, water harvesting, and targeted drug delivery.',
    body: String.raw`<h2>carbon cages and rolled cylinders</h2>
<p>curving an $sp^2$ graphene sheet with exactly 12 pentagons closes into $C_{60}$ buckminsterfullerene, while rolling it seamlessly into a nanometer tube yields carbon nanotubes with tensile strength roughly $50\times$ higher than steel and ballistic electrical conduction tuned by twist angle (chirality vector).</p>
<h2>metal–organic frameworks: programmable molecular sponges</h2>
<p>reticular chemists snap metal-oxide cluster joints together with rigid organic struts to build crystalline Metal–Organic Frameworks (MOFs) riddled with angstrom-precise pores. a single gram of advanced MOF exposes up to $7{,}000\text{ m}^2$ of interior wall area—capturing $\text{CO}_2$ selectively from flue gas, harvesting liquid drinking water from desert night air, and storing hydrogen safely at moderate pressures.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$S_{\text{BET}}$ (Brunauer–Emmett–Teller surface area):</b> total accessible interior pore wall area per gram of solid ($\text{m}^2/\text{g}$), measured by nitrogen gas adsorption isotherms.</li>
<li><b>$\text{C}_{60}$ (buckminsterfullerene):</b> closed hollow sphere of $60$ $sp^2$-hybridized carbon atoms tiled into $20$ hexagons and $12$ pentagons (Euler formula closure).</li>
<li><b>$sp^2$ graphene strut (nanotube wall):</b> planar hexagonal carbon lattice rolled seamlessly into cylinders whose chiral vector $(n,m)$ dictates metallic vs semiconducting behavior.</li>
<li><b>$\text{SBU} + \text{linker}$ (MOF components):</b> inorganic metal-cluster Secondary Building Units (nodes) bridged by organic carboxylate/imidazolate struts (edges) forming 3D porous crystals.</li>
</ul>`,
    learn: [
      'Graphene, Dirac fermions, and topological insulators',
      'Orbital hybridization (sp, sp², sp³) and σ vs π covalent bonds',
      'Catalysis, enzymes, and the Haber–Bosch nitrogen fix',
    ],
    categoryLabels: ['chemistry', 'how molecules are built'],
    isOfficial: true,
  },
];
