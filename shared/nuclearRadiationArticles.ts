import type { ArticleRecord } from './knowledge';

export const nuclearRadiationArticles: ArticleRecord[] = [
  // =========================================================================
  // NUCLEAR PHYSICS (DEEP STRUCTURE, REACTIONS & ASTROPHYSICS)
  // =========================================================================
  {
    id: 'nuclear-structure-hadrons',
    title: 'Nuclear structure, nucleon spin, and QCD mass origin',
    formula: 'R \\approx R_0 A^{1/3}\\;(R_0\\approx 1.2\\text{ fm}),\\qquad m_p \\approx 938.3\\text{ MeV}/c^2',
    category: ['physics'],
    keywords: [
      'nuclear physics',
      'proton',
      'neutron',
      'qcd',
      'nuclear radius',
      'fermi',
      'nucleon spin',
      'quark gluon',
      'mass origin',
    ],
    short: 'Why atomic nuclei pack nearly constant density at femtometer scales and how gluon dynamics generate 99% of proton mass.',
    answer:
      'atomic nuclei are femtometer-scale quantum droplets of protons and neutrons whose radius scales as $R_0 A^{1/3}$, while roughly 99% of each nucleon’s $938\\text{ MeV}$ mass arises from strong-force quark-gluon kinetic and field energy rather than Higgs quark masses.',
    body: String.raw`<h2>nuclear radius and saturation density</h2>
<p>scattering experiments with high-energy electrons reveal that nuclei are not point charges: nucleons pack closely up to a sharp surface thickness of roughly $2.3\text{ fm}$, giving an average nuclear radius proportional to the cube root of nucleon count $A = Z + N$:</p>
<div class="formula">R \approx R_0 A^{1/3}, \qquad R_0 \approx 1.2 \times 10^{-15}\text{ m}, \qquad \rho_{\text{nuc}} \approx 2.3 \times 10^{17}\text{ kg/m}^3</div>
<p>because volume $V \propto R^3 \propto A$, nuclear density stays remarkably uniform from carbon-12 up to uranium-238. the short-range strong nuclear force saturates across nearest neighbors while long-range coulomb repulsion grows as $Z^2$, limiting the heaviest stable nuclei.</p>
<h2>where nucleon mass and spin actually come from</h2>
<p>a proton contains two up quarks and one down quark whose bare Higgs masses total barely $9\text{ MeV}/c^2$—less than $1\%$ of the proton's measured $938.27\text{ MeV}/c^2$. the rest comes from quantum chromodynamics (QCD): relativistic quark motion, virtual quark-antiquark sea pairs, and gluon flux tubes confined inside a $\sim 0.84\text{ fm}$ sphere.</p>
<p>similarly, polarized scattering experiments proved that valence quark spins carry only $\sim 30\%$ of a proton's $\frac{1}{2}\hbar$ spin; gluon spin and orbital angular momentum of confined partons supply the remainder.</p>
<div class="note">scale check: if an atom's electron cloud were expanded to the size of a cathedral, its nucleus would still be smaller than a grain of sand, yet hold more than $99.95\%$ of the atom's total mass.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$R$ (nuclear radius):</b> effective radius of the nucleus ($\text{fm}$) measured by electron scattering.</li>
<li><b>$R_0$ (Fermi spacing constant):</b> fundamental baseline nucleon radius $\approx 1.2\text{ fm} = 1.2\times 10^{-15}\text{ m}$.</li>
<li><b>$A = Z + N$ (mass number):</b> total count of $Z$ protons plus $N$ neutrons; $A^{1/3}$ growth proves constant sphere-packing volume per nucleon.</li>
<li><b>$m_p$ (proton rest mass):</b> $\approx 938.3\text{ MeV}/c^2$, over $99\%$ created by QCD quark motion and gluon flux energy rather than Higgs quark masses.</li>
<li><b>$\rho_{\text{nuc}}$ (nuclear saturation density):</b> nearly uniform interior density $\sim 2.3\times 10^{17}\text{ kg/m}^3$ across nuclei.</li>
</ul>`,
    learn: [
      'Mass defect and nuclear binding energy',
      'Quantum chromodynamics (QCD) and gluons',
      'Nuclear reactions, Q-values, and cross-sections',
    ],
    categoryLabels: ['physics', 'space and nuclear physics'],
    isOfficial: true,
  },
  {
    id: 'nuclear-reactions-cross-sections',
    title: 'Nuclear reactions, Q-values, and cross-sections',
    formula: 'Q = (m_i - m_f)c^2,\\qquad R = \\Phi\\,N\\,\\sigma,\\qquad 1\\text{ barn} = 10^{-28}\\text{ m}^2',
    category: ['physics'],
    keywords: [
      'nuclear physics',
      'cross section',
      'barn',
      'q value',
      'neutron activation',
      'nuclear reaction',
      'resonance',
    ],
    short: 'Measuring reaction probabilities in barns, energy thresholds via $Q$-values, and Breit–Wigner nuclear resonances.',
    answer:
      'a nuclear reaction $a + X \\to Y + b$ releases energy when $Q = (m_a+m_X-m_Y-m_b)c^2 > 0$, while its reaction rate $R = \\Phi N \\sigma$ depends on the effective target area called the cross-section $\\sigma$ measured in barns ($10^{-28}\\text{ m}^2$).',
    body: String.raw`<h2>energy balance and reaction thresholds</h2>
<p>applying relativistic energy-momentum conservation to a projectile $a$ hitting target $X$ defines the reaction $Q$-value. exothermic reactions ($Q > 0$) proceed even at ultra-low kinetic energy (provided neutral neutrons or tunneling particles reach the core), whereas endothermic reactions ($Q \lt 0$) demand a laboratory threshold kinetic energy exceeding $|Q|(1 + m_a/m_X)$ so center-of-mass momentum stays conserved.</p>
<div class="formula">Q = \left(\sum m_{\text{reactants}} - \sum m_{\text{products}}\right)c^2 = K_{\text{products}} - K_{\text{reactants}}</div>
<h2>microscopic cross-sections and thermal neutron giants</h2>
<p>unlike classical billiard-ball area $\pi R^2$, quantum wave mechanics lets slow neutrons exhibit de broglie wavelengths far wider than a nucleus. when an incident neutron's energy matches an excited compound-nucleus energy level, the capture cross-section spikes sharply via the breit–wigner resonance:</p>
<div class="formula">\sigma(E) \propto \frac{\pi}{k^2}\frac{\Gamma_n \Gamma_\gamma}{(E - E_r)^2 + (\Gamma/2)^2}, \qquad I(x) = I_0 e^{-n \sigma_{\text{tot}} x}</div>
<p>cadmium-113 and xenon-135 reach thermal neutron absorption cross-sections of $20{,}000$ to $2.6 \times 10^6\text{ barns}$—millions of times wider than their geometric nuclear disks—making them extraordinarily potent reactor control absorbers and fission poisons.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$Q$ (reaction energy balance):</b> initial minus final rest mass converted via $c^2$ into outgoing kinetic energy ($Q \gt 0$ releases heat; $Q \lt 0$ demands threshold kinetic energy).</li>
<li><b>$m_i, m_f$ (reactant &amp; product masses):</b> summed nuclear rest masses before vs after collision.</li>
<li><b>$R$ (reaction rate):</b> nuclear interactions occurring per second inside the target.</li>
<li><b>$\Phi$ (incident projectile flux):</b> beam intensity hitting per square meter per second ($\text{m}^{-2}\text{s}^{-1}$).</li>
<li><b>$N$ (target nuclei count):</b> number of exposed nuclei in the beam path.</li>
<li><b>$\sigma$ &amp; $1\text{ barn} = 10^{-28}\text{ m}^2$ (cross-section):</b> effective quantum target area setting collision probability.</li>
<li><b>$E, E_r, k$ (resonance energy &amp; wavenumber):</b> Breit–Wigner resonance peak $E_r$ matching projectile energy $E$ and wavenumber $k$, causing absorption spikes millions of times wider than physical nuclear size.</li>
<li><b>$\Gamma_n, \Gamma_\gamma, \Gamma$ (resonance level widths):</b> neutron-scattering, gamma-emission, and total excited-state widths governing sharpness of the resonance peak.</li>
</ul>`,
    learn: [
      'Neutron moderation and thermalization',
      'Fission product yields and xenon poisoning',
      'How radiation interacts with matter: photoelectric, Compton, pair production, and Bragg peak',
    ],
    categoryLabels: ['physics', 'nuclear fission'],
    isOfficial: true,
  },
  {
    id: 'nuclear-magnetic-resonance-mri',
    title: 'Nuclear magnetic resonance (NMR) and MRI spin physics',
    formula: '\\omega_0 = \\gamma B_0,\\qquad \\Delta E = \\hbar\\gamma B_0,\\qquad M_z(t)=M_0\\left(1-e^{-t/T_1}\\right)',
    category: ['physics', 'chemistry'],
    keywords: [
      'nmr',
      'mri',
      'nuclear magnetic resonance',
      'larmor precession',
      'proton spin',
      'nuclear physics',
      'medical imaging',
    ],
    short: 'How spinning atomic nuclei precess in magnetic fields to reveal molecular bonds in chemistry and soft tissue in MRI.',
    answer:
      'nuclei with nonzero spin—especially hydrogen-1 protons—precess at the Larmor frequency $\\omega_0 = \\gamma B_0$ in a strong magnetic field $B_0$, allowing radiofrequency pulses and magnetic field gradients to map chemical environments (NMR) and 3D human anatomy (MRI) without ionizing radiation.',
    body: String.raw`<h2>larmor precession and quantum spin splitting</h2>
<p>nuclei with odd nucleon counts possess intrinsic magnetic dipole moments $\boldsymbol{\mu} = \gamma \mathbf{I}$. placed inside an external magnetic field $B_0$ (typically $1.5\text{–}3\text{ T}$ in clinical MRI and up to $28\text{ T}$ in research NMR), spin-$\frac{1}{2}$ hydrogen protons split into spin-up and spin-down Zeeman levels separated by radiofrequency photon energy:</p>
<div class="formula">f_0 = \frac{\gamma}{2\pi} B_0 \approx (42.58\text{ MHz/T})\,B_0, \qquad \frac{N_\uparrow}{N_\downarrow} = \exp\!\left(\frac{\hbar\gamma B_0}{k_B T}\right)</div>
<h2>chemical shift and spatial mri gradients</h2>
<p>in chemical NMR, surrounding electron clouds slightly shield each proton ($B_{\text{eff}} = B_0(1-\sigma)$), shifting its resonance by parts per million ($\delta$) and splitting peaks via $J$-coupling so chemists can deduce exact carbon-hydrogen molecular skeletons.</p>
<p>in medical MRI, calibrated gradient coils vary $B_0(\mathbf{r}) = B_0 + \mathbf{G}\cdot\mathbf{r}$ linearly across the body, encoding spatial position into frequency and phase while $T_1$ (spin-lattice) and $T_2$ (spin-spin) relaxation times distinguish gray matter, fluid, and tumors cleanly.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\omega_0$ (Larmor precession frequency):</b> angular wobble rate ($\text{rad/s}$) of nuclear spin axes circling the magnet direction ($f_0 = \omega_0/(2\pi)$ in $\text{Hz}$).</li>
<li><b>$\gamma$ (gyromagnetic ratio):</b> isotope-specific magnetic-moment-to-spin ratio ($\gamma/(2\pi) \approx 42.58\text{ MHz/T}$ for hydrogen protons).</li>
<li><b>$B_0$ (static magnetic field):</b> main superconducting MRI bore field in teslas ($\text{T}$).</li>
<li><b>$\Delta E$ (Zeeman spin-flip energy):</b> radiofrequency photon energy $\hbar \gamma B_0$ separating spin-up and spin-down proton alignments.</li>
<li><b>$M_z(t)$ &amp; $M_0$ (longitudinal magnetization):</b> net spin alignment recovering toward thermal equilibrium $M_0$ after an RF pulse.</li>
<li><b>$T_1$ &amp; $T_2$ (relaxation constants):</b> longitudinal spin-lattice recovery time $T_1$ vs transverse spin-spin dephasing time $T_2$, providing MRI soft-tissue contrast.</li>
</ul>`,
    learn: [
      'Atomic orbitals, Pauli exclusion, Hund’s rule, and Aufbau filling',
      'Relaxation T1 and dephasing T2 times',
      'Positron emission tomography (PET)',
    ],
    categoryLabels: ['physics', 'space and nuclear physics'],
    isOfficial: true,
  },
  {
    id: 'stellar-nucleosynthesis-r-process',
    title: 'Stellar nucleosynthesis: s-process, r-process, and neutron star mergers',
    formula: 'A(Z,N) + n \\longrightarrow A+1(Z,N+1) + \\gamma \\xrightarrow{\\beta^-} A+1(Z+1,N)',
    category: ['physics'],
    keywords: [
      'nucleosynthesis',
      'r process',
      's process',
      'neutron star merger',
      'kilonova',
      'gold platinum',
      'nuclear astrophysics',
    ],
    short: 'How stars forge elements up to iron by fusion and synthesize gold, platinum, and uranium through rapid neutron capture.',
    answer:
      'charged-particle fusion stalls near iron-56 because heavier nuclei become endothermic and face steep Coulomb barriers; elements from strontium to uranium form instead via slow ($s$-process) neutron captures in red giants and explosive rapid ($r$-process) captures in neutron star mergers and core-collapse supernovae.',
    body: String.raw`<h2>why fusion stops at iron and neutron capture takes over</h2>
<p>above $Z=26$ (iron), adding protons requires surmounting huge electrostatic repulsion while yielding negative binding energy gain. uncharged neutrons feel zero Coulomb repulsion and slip effortlessly into heavy seed nuclei, stepping isotopes toward the neutron drip line until beta-minus decay converts excess neutrons into protons ($n \to p + e^- + \bar{\nu}_e$).</p>
<h2>the s-process versus the r-process</h2>
<ul>
<li><b>slow ($s$-process):</b> in asymptotic giant branch (AGB) stars, neutron flux is sparse ($\sim 10^8\text{ cm}^{-3}$), so unstable isotopes beta-decay before catching another neutron, hugging the valley of beta stability up to bismuth-209.</li>
<li><b>rapid ($r$-process):</b> during kilonova collisions of binary neutron stars (confirmed by gravitational wave GW170817 and optical spectroscopy), ultra-dense neutron floods ($> 10^{20}\text{ cm}^{-3}$) cram dozens of neutrons into seed nuclei within milliseconds before beta decay can occur, forging roughly half of all elements heavier than iron—including gold, platinum, thorium, and uranium.</li>
</ul>
<div class="note">cosmic provenance: the copper in circuit traces, iodine in thyroid hormones, and uranium warming Earth's mantle are ancient nuclear ashes from dying stars and colliding stellar remnants.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$A(Z, N)$ (seed nuclide):</b> nucleus of atomic proton number $Z$, neutron count $N$, and mass number $A = Z + N$.</li>
<li><b>$+ n$ (neutron capture):</b> neutral neutron slips into the nucleus without Coulomb repulsion, advancing mass to $A+1$ and $N+1$.</li>
<li><b>$+ \gamma$ (capture gamma photon):</b> releases nuclear binding energy as a gamma ray upon locking the neutron in.</li>
<li><b>$\xrightarrow{\beta^-}$ (beta-minus decay step):</b> converts an excess trapped neutron into a proton ($Z \to Z+1,\, N \to N-1$) plus $e^- + \bar{\nu}_e$.</li>
<li><b>$s\text{-process}$ vs $r\text{-process}$ (flux regimes):</b> slow capture in giant stars (beta decay completes between hits) vs rapid capture in neutron star mergers ($>10^{20}\text{ cm}^{-3}$) forging gold and uranium.</li>
</ul>`,
    learn: [
      'Binding energy per nucleon curve',
      'Gravitational waves, LIGO interferometry, and binary inspiral chirps',
      'Triple-alpha helium burning and the Hoyle state',
    ],
    categoryLabels: ['physics', 'space and nuclear physics'],
    isOfficial: true,
  },
  {
    id: 'nuclear-gen4-smr-thorium',
    title: 'Generation IV reactors, SMRs, and thorium molten-salt cycles',
    formula: '{}^{232}_{90}\\text{Th} + n \\longrightarrow {}^{233}_{90}\\text{Th} \\xrightarrow{\\beta^-} {}^{233}_{91}\\text{Pa} \\xrightarrow{\\beta^-} {}^{233}_{92}\\text{U}',
    category: ['physics'],
    keywords: [
      'smr',
      'small modular reactor',
      'thorium',
      'molten salt reactor',
      'generation iv',
      'nuclear energy',
      'passive safety',
    ],
    short: 'Next-generation nuclear fission architectures using passive gravity/convection cooling, ambient-pressure molten salts, and thorium breeding.',
    answer:
      'generation IV reactors and small modular reactors (SMRs) pursue passive physics-driven shutdown—such as negative thermal reactivity coefficients, atmospheric-pressure molten fluoride salts, and fertile thorium-232 breeding into fissile uranium-233—to maximize fuel utilization and eliminate high-pressure meltdown paths.',
    body: String.raw`<h2>passive safety and small modular design</h2>
<p>conventional pressurized-water reactors maintain $\sim 15\text{ MPa}$ pressure to keep liquid water near $315^\circ\text{C}$, requiring active emergency pumps if power fails. small modular reactors ($\le 300\text{ MWe}$) rely on factory-built integral pressure vessels and large surface-to-volume ratios so natural convection and air-cooled containment dissipate decay heat indefinitely without operator action.</p>
<h2>molten-salt and thorium fuel cycles</h2>
<p>in liquid-fluoride thorium reactors (LFTRs), fuel is dissolved directly inside hot fluoride salts ($\text{LiF–BeF}_2$) near $650^\circ\text{C}$ at atmospheric pressure—eliminating steam-explosion pressure altogether. fertile $ {}^{232}\text{Th}$ absorbs a thermal neutron and beta-decays twice over a $27\text{-day}$ protactinium intermediate into fissile $ {}^{233}\text{U}$:</p>
<div class="formula">{}^{232}\text{Th}(n,\gamma){}^{233}\text{Th} \xrightarrow{22\text{ m}} {}^{233}\text{Pa} \xrightarrow{27\text{ d}} {}^{233}\text{U}</div>
<p>if the salt overheats, thermal expansion pushes fissile fuel out of the core geometry (negative temperature coefficient), or a frozen-salt drain plug melts passively by gravity into an actively cooled subcritical dump tank.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$ {}^{232}_{90}\text{Th}$ (fertile thorium-232):</b> abundant non-fissile isotope ($Z=90$ protons, $A=232$ nucleons) absorbing a thermal neutron $n$.</li>
<li><b>$ {}^{233}_{90}\text{Th}$ ($22\text{-min}$ $\beta^-$ step):</b> neutron-rich thorium decays rapidly by beta-minus emission ($Z: 90 \to 91$).</li>
<li><b>$ {}^{233}_{91}\text{Pa}$ ($27\text{-day}$ protactinium intermediate):</b> decays over $27$ days into thermally fissile uranium fuel.</li>
<li><b>$ {}^{233}_{92}\text{U}$ (bred fissile fuel):</b> sustains fission inside molten fluoride salts without high-pressure water steam risk.</li>
<li><b>$(n, \gamma)$ (nuclear reaction notation):</b> shorthand indicating target absorbs incoming neutron $n$ and emits capture gamma ray $\gamma$.</li>
</ul>`,
    learn: [
      'Fast neutron reactors and fuel breeding',
      'Nuclear reactor kinetics and delayed neutrons',
      'Mechanisms of nuclear fission',
    ],
    categoryLabels: ['physics', 'nuclear fission'],
    isOfficial: true,
  },

  // =========================================================================
  // RADIATION PHYSICS (SPECTRUM, BLACKBODY, MATTER INTERACTION & COSMIC)
  // =========================================================================
  {
    id: 'radiation-em-spectrum',
    title: 'The electromagnetic radiation spectrum: radio waves to gamma rays',
    formula: 'c = \\lambda \\nu,\\qquad E = h\\nu = \\frac{hc}{\\lambda}\\quad (hc \\approx 1240\\text{ eV}\\cdot\\text{nm})',
    category: ['physics'],
    keywords: [
      'radiation',
      'electromagnetic spectrum',
      'wavelength',
      'frequency',
      'photon energy',
      'gamma rays',
      'x rays',
      'infrared',
      'ultraviolet',
    ],
    short: 'Connecting 20 orders of magnitude in wavelength—from long radio waves to MeV nuclear gamma photons—via one Maxwell relation.',
    answer:
      'every band of electromagnetic radiation—radio, microwave, infrared, visible, ultraviolet, X-ray, and gamma ray—is an oscillation of the same coupled electric and magnetic fields traveling at $c = \\lambda\\nu$, distinguished only by wavelength $\\lambda$ and photon energy $E = h\\nu$.',
    body: String.raw`<h2>one field, twenty decades of scale</h2>
<p>in vacuum, wavelength $\lambda$ and frequency $\nu$ always multiply to $c = 2.998\times 10^8\text{ m/s}$, while quantum mechanics packages each mode into photons carrying energy $E = h\nu = hc/\lambda$:</p>
<div class="formula">E_{\text{photon}}(\text{eV}) \approx \frac{1239.84}{\lambda(\text{nm})}</div>
<ul>
<li><b>radio &amp; microwaves ($\lambda \sim 10^3\text{ m}$ to $1\text{ mm}$):</b> emitted by oscillating antenna currents and rotational transitions ($10^{-9}\text{–}10^{-3}\text{ eV}$).</li>
<li><b>infrared &amp; visible ($1\text{ mm}$ to $380\text{ nm}$):</b> molecular bond vibrations (thermal IR) and outer valence electron jumps ($1.6\text{–}3.3\text{ eV}$ in visible RGB light).</li>
<li><b>ultraviolet &amp; X-rays ($380\text{ nm}$ to $0.01\text{ nm}$):</b> core inner-shell electron transitions and decelerating electron beams ($10\text{ eV–}100\text{ keV}$).</li>
<li><b>gamma rays ($\lambda \lt 0.01\text{ nm}$, $E \gt 100\text{ keV}$):</b> nuclear de-excitation, particle annihilation, and cosmic accelerators.</li>
</ul>
<div class="note">precision distinction: X-rays and gamma rays overlap in photon energy; historically X-rays originate from atomic electrons or bremsstrahlung, while gamma rays originate inside atomic nuclei or particle annihilation.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$c$ (vacuum speed of light):</b> universal wave speed $\approx 2.998 \times 10^8\text{ m/s}$ shared by all electromagnetic bands.</li>
<li><b>$\lambda$ (wavelength):</b> spatial distance between consecutive electric/magnetic wave crests ($\text{m}$ or $\text{nm}$).</li>
<li><b>$\nu$ (frequency):</b> wave oscillation cycles passing a point per second ($\text{Hz} = \text{s}^{-1}$).</li>
<li><b>$h$ (Planck’s constant):</b> fundamental quantum scale factor $\approx 6.626\times 10^{-34}\text{ J}\cdot\text{s}$ ($hc \approx 1240\text{ eV}\cdot\text{nm}$).</li>
<li><b>$E = h\nu$ (single-photon energy):</b> quantized packet energy jumping 20 orders of magnitude from neV radio waves to MeV nuclear gamma rays.</li>
</ul>`,
    learn: [
      'Ionizing versus non-ionizing radiation and photon energy thresholds',
      "Maxwell's equations (differential and integral forms)",
      'Blackbody radiation and Planck quanta',
    ],
    categoryLabels: ['physics', 'maxwell\'s equations & electromagnetism'],
    isOfficial: true,
  },
  {
    id: 'radiation-ionizing-vs-nonionizing',
    title: 'Ionizing versus non-ionizing radiation and photon thresholds',
    formula: 'E_{\\text{ion}} \\approx 10\\text{–}13.6\\text{ eV},\\qquad H = \\sum_R w_R D_R\\;(\\text{Sv})',
    category: ['physics'],
    keywords: [
      'radiation',
      'ionizing radiation',
      'non ionizing',
      'sievert',
      'gray',
      'dna damage',
      'photon threshold',
      'radiation safety',
    ],
    short: 'Why individual photon energy—not total beam brightness—decides whether radiation strips electrons from molecules and DNA.',
    answer:
      'non-ionizing waves (radio, microwaves, visible light) only heat matter or excite valence electrons regardless of intensity unless extreme intensities occur, whereas ionizing radiation carries $\\ge 10\\text{ eV}$ per photon or MeV particle energy capable of breaking covalent chemical bonds directly.',
    body: String.raw`<h2>why single-photon energy beats bulk brightness</h2>
<p>just as in Einstein's photoelectric effect, breaking an oxygen-hydrogen or carbon-nitrogen bond in tissue requires $\sim 4\text{–}13.6\text{ eV}$ delivered in a single quantum hit. a $1{,}000\text{ W}$ Wi-Fi or microwave emitter sends trillions of micro-electronvolt photons that jostle polar water molecules into gentle heat without stripping electrons; by contrast, extreme-UV, X-rays, gamma rays, alpha particles, and beta particles knock bound electrons cleanly out of orbitals, forming reactive hydroxyl radicals ($\cdot\text{OH}$) and double-strand DNA breaks.</p>
<h2>absorbed dose versus biological sieverts</h2>
<p>health physics separates raw physical energy deposited per kilogram (the <b>gray</b>, $1\text{ Gy} = 1\text{ J/kg}$) from weighted biological harm (the <b>sievert</b>, $\text{Sv}$):</p>
<div class="formula">D = \frac{d\bar{\varepsilon}}{dm}\;\text{(Gy)}, \qquad H_T = \sum_R w_R D_{T,R}\;\text{(Sv)}, \qquad E = \sum_T w_T H_T</div>
<p>photons and electrons carry radiation weighting factor $w_R = 1$, whereas densely ionizing alpha nuclei carry $w_R = 20$ because their heavy charge dumps massive energy along micrometer tracks inside single cells.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$E_{\text{ion}}$ (molecular ionization threshold):</b> minimum single-photon energy ($\sim 10\text{–}13.6\text{ eV}$) needed to eject valence electrons and snap DNA bonds directly.</li>
<li><b>$D = d\bar{\varepsilon}/dm$ (absorbed dose, gray $\text{Gy}$):</b> physical ionizing energy $\bar{\varepsilon}$ ($\text{J}$) deposited per unit tissue mass ($\text{kg}$).</li>
<li><b>$w_R$ (radiation weighting factor):</b> biological track-density multiplier ($1$ for photons/electrons vs $20$ for dense alpha tracks).</li>
<li><b>$H_T = \sum_R w_R D_{T,R}$ (equivalent organ dose, sievert $\text{Sv}$):</b> biological dose on organ $T$ summing across radiation types $R$.</li>
<li><b>$E = \sum_T w_T H_T$ (effective whole-body dose, $\text{Sv}$):</b> sums organ doses weighted by each organ’s sensitivity $w_T$.</li>
</ul>`,
    learn: [
      'Radiation dosimetry and shielding',
      'How radiation interacts with matter: photoelectric, Compton, pair production, and Bragg peak',
      'The photoelectric effect and light quanta',
    ],
    categoryLabels: ['physics', 'radioactive decay'],
    isOfficial: true,
  },
  {
    id: 'radiation-blackbody-planck-wien',
    title: 'Blackbody thermal radiation, Planck’s law, and Wien displacement',
    formula: 'B_\\lambda(T)=\\frac{2hc^2}{\\lambda^5}\\frac{1}{e^{hc/(\\lambda k_B T)}-1},\\qquad \\lambda_{\\max} T = 2.898\\times 10^{-3}\\text{ m}\\cdot\\text{K}',
    category: ['physics'],
    keywords: [
      'blackbody radiation',
      'planck law',
      'wien displacement',
      'stefan boltzmann',
      'thermal radiation',
      'emissivity',
      'color temperature',
    ],
    short: 'How every warm object radiates a universal thermal spectrum whose peak color shifts from red to blue-white with temperature.',
    answer:
      'an idealized perfect absorber (blackbody) at kelvin temperature $T$ emits a universal spectrum given by Planck’s law, peaking at wavelength $\\lambda_{\\max} = b/T$ (Wien’s law) and radiating total flux $\\sigma T^4$ (Stefan–Boltzmann).',
    body: String.raw`<h2>curing the ultraviolet catastrophe</h2>
<p>classical equipartition predicted infinite energy density at short wavelengths inside a glowing oven. in 1900 max planck cured the divergence by postulating discrete energy exchanges $E = n h\nu$, matching cavity spectra across all wavelengths simultaneously:</p>
<div class="formula">B_\nu(T) = \frac{2h\nu^3}{c^2}\frac{1}{e^{h\nu/(k_B T)} - 1}, \qquad j^\star = \varepsilon \sigma T^4</div>
<h2>from glowing embers to stars and humans</h2>
<p>setting $dB_\lambda/d\lambda = 0$ yields wien's displacement law $\lambda_{\max} T \approx 2.898\times 10^{-3}\text{ m}\cdot\text{K}$. a $310\text{ K}$ human body peaks near $9.3\;\mu\text{m}$ in thermal infrared; a $5{,}772\text{ K}$ sun peaks near $502\text{ nm}$ right in green-yellow visible light; and $2.725\text{ K}$ cosmic microwave background photons peak near $1.06\text{ mm}$.</p>
<div class="note">greenhouse physics link: Earth absorbs $\sim 500\text{ nm}$ sunlight efficiently while re-emitting near $10\;\mu\text{m}$ thermal infrared where $\text{H}_2\text{O}$ and $\text{CO}_2$ vibrational bands trap outgoing flux.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$B_\lambda(T)$ (spectral radiance):</b> radiant power emitted per unit area, solid angle, and wavelength interval $\lambda$ (or frequency interval $\nu$ in $B_\nu$).</li>
<li><b>$h$ &amp; $c$ (Planck’s constant &amp; light speed):</b> set single-photon quantum size $hc/\lambda$ preventing infinite short-wavelength UV emission.</li>
<li><b>$k_B$ (Boltzmann’s constant):</b> converts kelvin temperature into thermal energy per degree of freedom.</li>
<li><b>$T$ (absolute surface temperature):</b> blackbody temperature in kelvins ($\text{K}$).</li>
<li><b>$e^{hc/(\lambda k_B T)} - 1$ (Bose–Einstein denominator):</b> suppresses high-energy modes exponentially when $hc/\lambda \gg k_B T$.</li>
<li><b>$\lambda_{\max} T = 2.898\times 10^{-3}\text{ m}\cdot\text{K}$ (Wien’s law):</b> peak emission color shifts inversely with temperature $T$.</li>
<li><b>$j^\star = \varepsilon\sigma T^4$ (Stefan–Boltzmann flux):</b> total power per square meter scaling as fourth power of $T$ times surface emissivity $\varepsilon$.</li>
</ul>`,
    learn: [
      'Blackbody radiation and Planck quanta',
      'Heat transfer: Fourier conduction, convection, and radiation',
      'Cosmic background radiation (CMB), solar flares, and radiation shielding in space',
    ],
    categoryLabels: ['physics', 'matter and energy'],
    isOfficial: true,
  },
  {
    id: 'radiation-matter-interactions',
    title: 'How radiation interacts with matter: photoelectric, Compton, pair production, and Bragg peak',
    formula: '\\lambda\' - \\lambda = \\frac{h}{m_e c}(1 - \\cos\\theta),\\qquad -\\frac{dE}{dx} \\propto \\frac{z^2}{v^2}',
    category: ['physics'],
    keywords: [
      'compton scattering',
      'photoelectric effect',
      'pair production',
      'bragg peak',
      'bethe bloch',
      'attenuation',
      'radiation shielding',
    ],
    short: 'Why X-rays obey exponential attenuation while heavy proton beams dump maximum energy sharply at a precise depth.',
    answer:
      'photons shed energy in matter via photoelectric absorption (low $E$, high $Z$), Compton recoil scattering (mid $E$), and electron-positron pair production above $1.022\\text{ MeV}$, whereas charged ions slow via Bethe–Bloch collisions ending in a sharp Bragg peak used for cancer therapy.',
    body: String.raw`<h2>three photon regimes</h2>
<p>photon beams attenuate exponentially as $I(x) = I_0 e^{-\mu x}$ across three energy-dependent mechanisms:</p>
<ul>
<li><b>photoelectric absorption ($\propto Z^{4\text{–}5}/E^{3.5}$):</b> dominant below $\sim 100\text{ keV}$, a photon vanishes completely by ejecting a bound inner electron—why dense calcium bone casts crisp X-ray shadows against soft tissue.</li>
<li><b>compton scattering ($0.1\text{–}5\text{ MeV}$):</b> the photon bounces elastically off a valence electron, losing energy while shifting wavelength by $\Delta\lambda = \lambda_C(1 - \cos\theta)$ with Compton wavelength $\lambda_C = h/(m_e c) \approx 2.426\text{ pm}$.</li>
<li><b>pair production ($E_\gamma \ge 2m_e c^2 = 1.022\text{ MeV}$):</b> near a heavy nucleus's Coulomb field (to conserve momentum), the photon converts directly into an $e^- + e^+$ matter-antimatter pair.</li>
</ul>
<h2>the bethe–bloch bragg peak for charged particles</h2>
<p>unlike photons, protons and carbon ions continually ionize atomic electrons along straight tracks. because stopping power $-dE/dx$ rises roughly as $1/v^2$, energy deposition spikes dramatically right before the particle halts—allowing proton therapy beams to destroy deep tumors while sparing healthy organs behind them.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\lambda$ &amp; $\lambda'$ (incident &amp; scattered wavelengths):</b> X-ray/gamma photon wavelength before vs after Compton bouncing off an electron at deflection angle $\theta$.</li>
<li><b>$\lambda_C = h/(m_e c)$ (Compton wavelength):</b> characteristic recoil shift $\approx 2.426\text{ pm}$ built from Planck constant $h$, electron mass $m_e$, and light speed $c$.</li>
<li><b>$2m_e c^2 = 1.022\text{ MeV}$ (pair-production threshold):</b> minimum photon energy needed near a recoil nucleus to materialize an $e^- + e^+$ pair.</li>
<li><b>$-dE/dx$ (Bethe–Bloch stopping power):</b> energy lost per millimeter by an ion of charge $z$ and speed $v$; $1/v^2$ spike produces the sharp tumor-targeting Bragg peak as $v\to 0$.</li>
<li><b>$\mu$ &amp; $x$ (attenuation coefficient &amp; absorber depth):</b> material stopping probability per thickness setting exponential beam decay $I(x) = I_0 e^{-\mu x}$.</li>
</ul>`,
    learn: [
      'Pair production and two-gamma annihilation',
      'Ionizing versus non-ionizing radiation and photon energy thresholds',
      'Radiation dosimetry and shielding',
    ],
    categoryLabels: ['physics', 'radioactive decay'],
    isOfficial: true,
  },
  {
    id: 'radiation-cherenkov-synchrotron',
    title: 'Cherenkov radiation, synchrotron light, and bremsstrahlung X-rays',
    formula: '\\cos\\theta_C = \\frac{1}{n\\beta},\\qquad P_{\\text{Larmor}} = \\frac{q^2 a^2}{6\\pi\\varepsilon_0 c^3}\\gamma^4',
    category: ['physics'],
    keywords: [
      'cherenkov radiation',
      'synchrotron radiation',
      'bremsstrahlung',
      'relativistic electrodynamics',
      'blue glow reactor',
      'larmor formula',
    ],
    short: 'Optical shockwaves from superluminal-in-medium particles, magnetic synchrotron beams, and braking X-ray spectra.',
    answer:
      'charged particles outrunning light’s reduced phase speed $c/n$ inside water or glass emit an eerie blue optical shock cone called Cherenkov radiation, while relativistic electrons bent in magnets or stopped in metal targets radiate intense synchrotron and bremsstrahlung X-rays.',
    body: String.raw`<h2>cherenkov blue glow: an electromagnetic sonic boom</h2>
<p>nothing exceeds vacuum speed $c$, yet inside water ($n \approx 1.333$), light waves crawl at $0.75c$. a beta electron or muon racing faster than $c/n$ ($\beta = v/c \gt 1/n$) polarizes water molecules faster than their dipoles can relax constructively, creating a coherent Mach-like wave cone at half-angle:</p>
<div class="formula">\cos\theta_C = \frac{1}{n\beta}, \qquad \frac{d^2 N}{dx\,d\lambda} = \frac{2\pi\alpha z^2}{\lambda^2}\left(1 - \frac{1}{n^2\beta^2}\right)</div>
<p>because emission density scales as $1/\lambda^2$, shorter blue and ultraviolet wavelengths dominate—producing the famous sapphire glow inside underwater spent-fuel pools and Super-Kamiokande neutrino tanks.</p>
<h2>bremsstrahlung and synchrotron radiation</h2>
<p>any accelerated charge radiates electromagnetic waves. decelerating fast electrons abruptly inside a tungsten anode emits broad-spectrum <b>bremsstrahlung</b> ("braking radiation") X-rays used in hospitals and baggage scanners. bending GeV electrons inside ring magnets produces ultra-bright, collimated <b>synchrotron</b> X-rays whose power explodes with $\gamma^4$, probing protein crystals and battery cathodes down to atomic resolution.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\theta_C$ (Cherenkov cone half-angle):</b> forward blue optical shockwave angle relative to the particle’s track ($\cos\theta_C = 1/(n\beta)$).</li>
<li><b>$n$ (refractive index):</b> factor slowing light inside water or glass to phase speed $c/n$.</li>
<li><b>$\beta = v/c$ (speed fraction):</b> ratio of particle speed to vacuum light speed; shock cone forms whenever $\beta \gt 1/n$.</li>
<li><b>$P_{\text{Larmor}}$ (radiated power):</b> electromagnetic watts radiated by accelerated charge $q$ ($\text{C}$) undergoing acceleration $a$ ($\text{m/s}^2$).</li>
<li><b>$\gamma = (1 - \beta^2)^{-1/2}$ (Lorentz factor):</b> multiplies synchrotron centripetal radiation power steeply as $\gamma^4$.</li>
<li><b>$\alpha \approx 1/137$ (fine-structure constant):</b> electromagnetic coupling strength in the Frank–Tamm $1/\lambda^2$ blue photon yield.</li>
</ul>`,
    learn: [
      'Electromagnetic wave equation and Poynting vector',
      'Particle detectors and calorimeters',
      'Neutrino oscillations and PMNS mixing',
    ],
    categoryLabels: ['physics', 'particle physics'],
    isOfficial: true,
  },
  {
    id: 'radiation-cosmic-cmb-shielding',
    title: 'Cosmic background radiation (CMB), solar flares, and space shielding',
    formula: 'T_{\\text{CMB}} = 2.7255\\text{ K},\\qquad z \\approx 1090,\\qquad \\text{GCR} + \\text{SPE} \\rightarrow \\text{HZE shielding}',
    category: ['physics'],
    keywords: [
      'cmb',
      'cosmic microwave background',
      'cosmic rays',
      'space radiation',
      'solar particle event',
      'radiation shielding',
      'hydrogen rich shielding',
    ],
    short: 'Reading the universe’s 380,000-year-old afterglow alongside protecting astronauts from galactic cosmic rays and secondary neutrons.',
    answer:
      'the cosmic microwave background (CMB) is redshifted thermal light from when hydrogen neutralized $380{,}000$ years after the Big Bang ($T = 2.7255\\text{ K}$), whereas deep-space astronauts face GeV galactic heavy ions (GCRs) best shielded by hydrogen-rich plastics rather than heavy lead.',
    body: String.raw`<h2>echoes of recombination: the 2.7255 K microwave sky</h2>
<p>during the universe's first $380{,}000$ years, hot protons and electrons trapped photons in an opaque plasma fog. once expansion cooled the cosmos below $\sim 3{,}000\text{ K}$, neutral hydrogen formed and light streamed freely. cosmic expansion stretched those $1000\text{ nm}$ wavelengths by $1+z \approx 1090$ into a pristine $2.7255\text{ K}$ microwave blackbody rippling by only $\Delta T/T \sim 10^{-5}$—the gravitational seeds of every galaxy cluster.</p>
<h2>why deep-space hulls avoid lead and prefer polyethylene</h2>
<p>outside Earth's magnetosphere, crews face sudden solar proton storms (SPEs) plus steady relativistic galactic cosmic rays (GCRs) including iron nuclei ($\text{Fe}^{26+}$). paradoxically, thick high-$Z$ shields like lead shatter relativistic heavy ions into bursts of secondary neutrons and bremsstrahlung that worsen internal tissue dose. hydrogen-rich polyethylene ($\text{CH}_2$), water walls, and lithium hydride absorb momentum per nucleon with minimal secondary spallation.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$T_{\text{CMB}} = 2.7255\text{ K}$ (CMB temperature):</b> present-day microwave blackbody temperature of relic Big Bang afterglow photons.</li>
<li><b>$z \approx 1090$ (recombination redshift):</b> cosmic expansion factor $(1+z)$ stretching $3000\text{ K}$ emission wavelengths $1091\times$ down to microwaves.</li>
<li><b>$\text{GCR} / \text{HZE}$ (galactic cosmic rays / heavy ions):</b> continuous relativistic heavy nuclei ($\text{Fe}^{26+}$, etc.) arriving from outside the solar system.</li>
<li><b>$\text{SPE}$ (solar particle event):</b> sudden solar flare proton bursts; mitigated via hydrogen-rich shields ($\text{CH}_2$, water) instead of lead to prevent secondary neutron spallation.</li>
</ul>`,
    learn: [
      'Blackbody thermal radiation, Planck’s law, and Wien displacement',
      'How radiation interacts with matter: photoelectric, Compton, pair production, and Bragg peak',
      'Ionizing versus non-ionizing radiation and photon energy thresholds',
    ],
    categoryLabels: ['physics', 'space and nuclear physics'],
    isOfficial: true,
  },

  // =========================================================================
  // REMARKABLE & NEW FRONTIERS IN PHYSICS
  // =========================================================================
  {
    id: 'physics-superconductivity-bcs',
    title: 'Superconductivity, Cooper pairs, and the Meissner effect',
    formula: '\\mathbf{B}(\\mathbf{r}) = \\mathbf{B}_0 e^{-x/\\lambda_L},\\qquad \\Phi_0 = \\frac{h}{2e} \\approx 2.068\\times 10^{-15}\\text{ Wb}',
    category: ['physics'],
    keywords: [
      'superconductivity',
      'cooper pairs',
      'meissner effect',
      'bcs theory',
      'josephson junction',
      'squid',
      'quantum physics',
    ],
    short: 'Zero electrical resistance and perfect magnetic flux expulsion when lattice vibrations bind electrons into boson-like pairs.',
    answer:
      'below a critical temperature $T_c$, electrons pair via lattice phonons into bosonic Cooper pairs that condense into a single macroscopic quantum wavefunction, yielding zero DC resistance, magnetic flux expulsion (the Meissner effect), and quantized flux vortices $\\Phi_0 = h/(2e)$.',
    body: String.raw`<h2>more than zero resistance: active flux expulsion</h2>
<p>a hypothetical classical "perfect conductor" would merely trap whatever magnetic field existed when cooled. real superconductors actively expel weak interior magnetic flux below $T_c$ via dissipationless surface supercurrents decaying over the london penetration depth $\lambda_L$:</p>
<div class="formula">\nabla^2 \mathbf{B} = \frac{1}{\lambda_L^2}\mathbf{B}, \qquad \Delta_{\text{BCS}}(0) \approx 1.764\,k_B T_c</div>
<h2>bcs pairing, type-ii magnets, and josephson qubits</h2>
<p>in Bardeen–Cooper–Schrieffer (BCS) theory, an electron attracts nearby positive lattice ions slightly, creating a retarded phonon wake that binds an opposite-spin, opposite-momentum partner hundreds of nanometers away. this $2e$-charged Cooper condensate opens an energy gap $2\Delta$ forbidding low-energy scattering.</p>
<p>type-II superconductors (like $\text{NbTi}$ and cuprate $\text{YBCO}$) admit quantized magnetic fluxoids $\Phi_0 = h/(2e)$ above lower critical field $B_{c1}$, powering MRI coils, tokamak fusion magnets, and superconducting transmon quantum processors.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\mathbf{B}(\mathbf{r})$ &amp; $\mathbf{B}_0$ (interior vs applied magnetic field):</b> external field $\mathbf{B}_0$ actively expelled below depth $x$ inside the superconductor (Meissner effect).</li>
<li><b>$\lambda_L$ (London penetration depth):</b> thin surface skin thickness (typically $20\text{–}200\text{ nm}$) where dissipationless screening supercurrents flow.</li>
<li><b>$\Phi_0 = \frac{h}{2e}$ (magnetic flux quantum):</b> indivisible fluxoid tube ($\approx 2.068\times 10^{-15}\text{ Wb}$) whose $2e$ charge denominator proves paired electrons.</li>
<li><b>$\Delta_{\text{BCS}}(0)$ (superconducting energy gap):</b> minimum binding energy protecting Cooper pairs at zero temperature ($\approx 1.764\,k_B T_c$).</li>
<li><b>$T_c$ (critical transition temperature):</b> threshold below which phonon pairing condenses into zero-resistance superconductivity.</li>
</ul>`,
    learn: [
      'Bose–Einstein condensates, superfluids, and macroscopic quantum coherence',
      'Tokamaks and stellarators',
      'Fermions versus bosons and spin-statistics',
    ],
    categoryLabels: ['physics', 'quantum physics'],
    isOfficial: true,
  },
  {
    id: 'physics-topological-graphene',
    title: 'Graphene, Dirac fermions, and topological insulators',
    formula: 'E(\\mathbf{q}) = \\pm \\hbar v_F |\\mathbf{q}|\\;(v_F \\approx 10^6\\text{ m/s}),\\qquad \\sigma_{xy} = \\nu \\frac{e^2}{h}',
    category: ['physics'],
    keywords: [
      'graphene',
      'topological insulator',
      'dirac cone',
      'quantum hall effect',
      'condensed matter',
      'berry phase',
    ],
    short: 'Two-dimensional honeycomb carbon where electrons behave like massless photons and bulk insulators conduct perfectly along edges.',
    answer:
      'in monolayer graphene’s honeycomb lattice, electrons near the Dirac cones move linearly with $E = \\pm\\hbar v_F |\\mathbf{q}|$ like massless relativistic fermions, while topological insulators host an insulating interior wrapped in protected surface channels immune to non-magnetic disorder.',
    body: String.raw`<h2>massless electrons in honeycomb carbon</h2>
<p>ordinary metals give electrons parabolic energy dispersion $E = p^2/(2m^*)$. in one-atom-thick graphene, symmetric carbon sublattices A and B intersect at six Brillouin-zone corners where energy rises linearly—just like photons, except at Fermi speed $v_F \approx c/300$:</p>
<div class="formula">H(\mathbf{q}) = \hbar v_F (\sigma_x q_x + \sigma_y q_y) \implies E_\pm(\mathbf{q}) = \pm\hbar v_F |\mathbf{q}|</div>
<p>this chirality suppresses backscattering and yields graphene's extraordinary room-temperature mobility, strength, and thermal conductivity.</p>
<h2>topological protection and quantized hall steps</h2>
<p>topological phases cannot be broken without closing an energy gap—analogous to how a torus's single hole survives smooth stretching. strong spin-orbit coupling in bismuth telluride inverts electronic bands, forcing conducting helical edge states locked to spin-momentum orientation and inspiring fault-tolerant spintronics and quantum resistance standards $R_K = h/e^2$.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$E(\mathbf{q})$ (Dirac cone band energy):</b> linear energy dispersion around graphene’s Brillouin-zone corners, mimicking massless photons ($+$ conduction cone, $-$ valence cone).</li>
<li><b>$\mathbf{q}$ (crystal wavevector offset):</b> momentum vector measured relative to a honeycomb Dirac point.</li>
<li><b>$\hbar$ (reduced Planck constant) &amp; $v_F$ (Fermi velocity):</b> graphene Fermi speed $v_F \approx 10^6\text{ m/s}$ ($c/300$) setting the cone slope.</li>
<li><b>$\sigma_x, \sigma_y$ (Pauli pseudospin matrices):</b> $2\times 2$ operators coupling A and B carbon sublattices.</li>
<li><b>$\sigma_{xy}$ (Hall conductance) &amp; $\nu$ (integer Chern invariant):</b> topological transverse conductance quantized rigidly in multiples of $e^2/h = 1/R_K$.</li>
</ul>`,
    learn: [
      'Superconductivity, Cooper pairs, and the Meissner effect',
      'Topology, homeomorphisms, Euler characteristic, and the Poincaré conjecture',
      'Semiconductor band theory, p–n junctions, LEDs, and MOSFET physics',
    ],
    categoryLabels: ['physics', 'quantum physics'],
    isOfficial: true,
  },
  {
    id: 'physics-gravitational-waves-ligo',
    title: 'Gravitational waves, LIGO interferometry, and binary inspiral chirps',
    formula: 'h = \\frac{\\Delta L}{L} \\sim 10^{-21},\\qquad \\mathcal{M}_c = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}',
    category: ['physics'],
    keywords: [
      'gravitational waves',
      'ligo',
      'general relativity',
      'black hole merger',
      'chirp mass',
      'interferometer',
      'spacetime strain',
    ],
    short: 'Ripples of spacetime curvature stretched by quadrupally accelerating black holes and resolved to less than a proton’s thousandth width.',
    answer:
      'binary black holes and neutron stars lose orbital energy by radiating transverse quadrupolar ripples of spacetime strain $h = \\Delta L/L \\sim 10^{-21}$, measured by LIGO’s $4\\text{-km}$ laser Fabry–Pérot interferometers as rising-pitch chirp waveforms.',
    body: String.raw`<h2>quadrupole ripples in spacetime</h2>
<p>linearizing einstein's field equations $g_{\mu\nu} = \eta_{\mu\nu} + h_{\mu\nu}$ produces transverse waves propagating at exact vacuum light speed $c$ in two polarizations ($+$ and $\times$). because mass and momentum conservation forbid monopole and dipole gravitational radiation, lowest-order emission requires a changing quadrupole moment:</p>
<div class="formula">h_{ij}^{\text{TT}} = \frac{2G}{c^4 r} \ddot{I}_{ij}^{\text{TT}}\!\left(t - \frac{r}{c}\right), \qquad \dot{f} = \frac{96}{5}\pi^{8/3}\left(\frac{G\mathcal{M}_c}{c^3}\right)^{5/3} f^{11/3}</div>
<h2>measuring 10^-18 meters across 4 kilometers</h2>
<p>as orbiting black holes spiral inward, both wave frequency and amplitude sweep upward into an audible "chirp" encoding chirp mass $\mathcal{M}_c$ directly. LIGO and Virgo suspend $40\text{ kg}$ fused-silica mirrors on multi-stage pendulums inside $4\text{-km}$ ultra-high vacuum arms, deploying squeezed quantum vacuum states to beat shot noise below $10^{-18}\text{ m}$—about $1/10{,}000$ the diameter of a single proton.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$h$ (gravitational wave strain):</b> fractional alternating arm stretch-and-squeeze ($\sim 10^{-21}$) as a spacetime ripple passes.</li>
<li><b>$\Delta L$ &amp; $L$ (mirror shift &amp; arm length):</b> sub-attometer mirror motion $\Delta L$ ($<10^{-18}\text{ m}$) measured across LIGO’s $L = 4\text{ km}$ Fabry–Pérot vacuum arms.</li>
<li><b>$\eta_{\mu\nu}$ &amp; $h_{\mu\nu}$ (linearized spacetime metric):</b> flat Minkowski geometry perturbed by small transverse traceless wave ripple $h_{\mu\nu}$.</li>
<li><b>$\mathcal{M}_c$ (binary chirp mass):</b> symmetric mass combination $(m_1 m_2)^{3/5}(m_1+m_2)^{-1/5}$ of orbiting compact objects $m_1, m_2$ dictating inspiral chirp rate $\dot{f}$.</li>
<li><b>$\ddot{I}_{ij}^{\text{TT}}$ (quadrupole acceleration):</b> second time derivative of the mass quadrupole moment driving wave emission scaled by $2G / (c^4 r)$ at distance $r$.</li>
</ul>`,
    learn: [
      'Black holes',
      'Squeezed quantum states and LIGO',
      'Stellar nucleosynthesis: s-process, r-process, and neutron star mergers',
    ],
    categoryLabels: ['physics', 'space and nuclear physics'],
    isOfficial: true,
  },
  {
    id: 'physics-bose-einstein-condensate',
    title: 'Bose–Einstein condensates, superfluids, and macroscopic quantum coherence',
    formula: '\\lambda_{\\text{dB}} = \\frac{h}{\\sqrt{2\\pi m k_B T}},\\qquad n\\,\\lambda_{\\text{dB}}^3 \\ge 2.612',
    category: ['physics'],
    keywords: [
      'bose einstein condensate',
      'bec',
      'superfluidity',
      'ultracold atoms',
      'de broglie wavelength',
      'quantum coherence',
    ],
    short: 'Cooling dilute atomic gases to nanokelvins until individual de Broglie matter waves merge into one giant atom-scale wavefunction.',
    answer:
      'when identical bosons are cooled so tightly that thermal de Broglie wavelengths $\\lambda_{\\text{dB}}$ overlap ($n\\lambda_{\\text{dB}}^3 \\ge 2.612$), a macroscopic fraction collapses into the lowest quantum state, yielding frictionless superfluidity and coherent matter-wave interferometry.',
    body: String.raw`<h2>overlapping matter waves at nanokelvins</h2>
<p>at room temperature, gas atoms act like tiny classical billiard balls separated by vast voids relative to $\lambda_{\text{dB}} \sim 10^{-11}\text{ m}$. using laser Doppler cooling followed by magnetic evaporative cooling down to $\sim 50\text{ nK}$ stretches rubidium-87 wavepackets across micrometers until adjacent clouds overlap and phase-lock into a single Gross–Pitaevskii order parameter $\Psi(\mathbf{r},t)$:</p>
<div class="formula">i\hbar\frac{\partial \Psi}{\partial t} = \left(-\frac{\hbar^2}{2m}\nabla^2 + V_{\text{ext}}(\mathbf{r}) + g|\Psi|^2\right)\Psi</div>
<h2>vortices, zero viscosity, and atom lasers</h2>
<p>superfluid helium-4 below $2.17\text{ K}$ climbs container walls without viscosity and admits rotation only through discrete quantized whirlpools carrying circulation $h/m$. ultracold condensates serve as ultra-sensitive gravity gradiometers, dark-matter detectors, and quantum simulators of solid-state physics.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\lambda_{\text{dB}}$ (thermal de Broglie wavelength):</b> spatial quantum spread $h/\sqrt{2\pi m k_B T}$ of each atom of mass $m$ at nanokelvin temperature $T$.</li>
<li><b>$n$ (atomic number density):</b> atoms per cubic meter; condensation begins when $n\,\lambda_{\text{dB}}^3 \ge 2.612$ (Bose threshold $\zeta(3/2)$).</li>
<li><b>$\Psi(\mathbf{r}, t)$ (macroscopic condensate wavefunction):</b> single phase-locked quantum order parameter shared by millions of bosons together.</li>
<li><b>$V_{\text{ext}}(\mathbf{r})$ (confining trap potential):</b> external magnetic or optical laser bowl holding the ultracold cloud.</li>
<li><b>$g|\Psi|^2$ (self-interaction term):</b> s-wave atomic repulsion $g$ scaled by local condensate density $|\Psi|^2$ inside the Gross–Pitaevskii equation.</li>
</ul>`,
    learn: [
      'Superconductivity, Cooper pairs, and the Meissner effect',
      'Fermions versus bosons and spin-statistics',
      'Zero-point energy in liquid helium',
    ],
    categoryLabels: ['physics', 'quantum physics'],
    isOfficial: true,
  },
  {
    id: 'physics-semiconductors-band-theory',
    title: 'Semiconductor band theory, p–n junctions, LEDs, and MOSFETs',
    formula: 'I = I_s\\left(e^{qV/(nk_B T)} - 1\\right),\\qquad I_D = \\frac{1}{2}\\mu_n C_{\\text{ox}}\\frac{W}{L}(V_{GS}-V_{\\text{th}})^2',
    category: ['physics'],
    keywords: [
      'semiconductor',
      'band gap',
      'pn junction',
      'diode',
      'mosfet',
      'transistor',
      'led',
      'solar cell',
      'electrical engineering',
    ],
    short: 'How periodic crystal lattices create valence and conduction bands powering every diode, LED, solar cell, and CPU transistor.',
    answer:
      'Bloch electrons inside silicon crystals split into a filled valence band and empty conduction band separated by a $1.12\\text{ eV}$ band gap; controlled $p$-type and $n$-type doping creates rectifying junctions, photon-emitting LEDs, and voltage-gated MOSFET switches.',
    body: String.raw`<h2>band gaps, holes, and Fermi–Dirac doping</h2>
<p>isolated atoms hold sharp energy levels, whereas $10^{23}\text{ cm}^{-3}$ silicon atoms hybridize into continuous energy bands separated by forbidden band gap $E_g$. doping trace phosphorus ($n$-type, 5 valence electrons) donates mobile electrons; boron ($p$-type, 3 valence electrons) creates mobile positive holes.</p>
<h2>the p–n diode, leds, and mosfet gate</h2>
<p>joining $p$ and $n$ silicon forms a depletion barrier whose exponential Shockley diode curve conducts easily under forward bias while blocking reverse flow:</p>
<div class="formula">I = I_s\left(\exp\!\left(\frac{qV}{n k_B T}\right) - 1\right), \qquad E_{\text{LED}} \approx E_g = \frac{hc}{\lambda}</div>
<p>in a MOSFET, an insulated nanometer gate oxide modulates an inversion channel between source and drain—switching billions of logic gates on modern silicon chips with femtowatt static leakage.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$I$ &amp; $I_s$ (diode &amp; saturation currents):</b> forward conduction current rising exponentially from tiny reverse-leakage scale current $I_s$.</li>
<li><b>$V$ &amp; $n$ (bias voltage &amp; ideality factor):</b> applied junction voltage $V$ divided by dimensionless junction factor $n$ ($1\text{–}2$) and thermal scale $k_B T / q$.</li>
<li><b>$E_g$ &amp; $\lambda$ (band gap &amp; LED wavelength):</b> forbidden energy gap separating valence and conduction bands ($1.12\text{ eV}$ in Si); sets emitted photon wavelength $\lambda = hc/E_g$.</li>
<li><b>$I_D$ (MOSFET drain current):</b> switched transistor channel current flowing from drain to source.</li>
<li><b>$\mu_n$ &amp; $C_{\text{ox}}$ (mobility &amp; gate capacitance):</b> silicon electron mobility $\mu_n$ times oxide capacitance per area $C_{\text{ox}}$ setting drive strength.</li>
<li><b>$W/L$ (aspect ratio):</b> physical transistor channel width divided by gate length.</li>
<li><b>$V_{GS}$ &amp; $V_{\text{th}}$ (gate-source &amp; threshold voltage):</b> applied gate voltage excess $(V_{GS} - V_{\text{th}})^2$ pinching open the inversion channel.</li>
</ul>`,
    learn: [
      'Fundamental circuit laws: Ohm, KVL, KCL, and power',
      'Op-amp gain, Shannon–Hartley capacity, and Nyquist sampling',
      'Orbital hybridization and sigma/pi bonds',
    ],
    categoryLabels: ['physics', 'electrical engineering'],
    isOfficial: true,
  },
];
