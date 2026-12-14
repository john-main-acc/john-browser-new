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
<div class="note">scale check: if an atom's electron cloud were expanded to the size of a cathedral, its nucleus would still be smaller than a grain of sand, yet hold more than $99.95\%$ of the atom's total mass.</div>`,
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
<p>cadmium-113 and xenon-135 reach thermal neutron absorption cross-sections of $20{,}000$ to $2.6 \times 10^6\text{ barns}$—millions of times wider than their geometric nuclear disks—making them extraordinarily potent reactor control absorbers and fission poisons.</p>`,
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
<p>in medical MRI, calibrated gradient coils vary $B_0(\mathbf{r}) = B_0 + \mathbf{G}\cdot\mathbf{r}$ linearly across the body, encoding spatial position into frequency and phase while $T_1$ (spin-lattice) and $T_2$ (spin-spin) relaxation times distinguish gray matter, fluid, and tumors cleanly.</p>`,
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
<div class="note">cosmic provenance: the copper in circuit traces, iodine in thyroid hormones, and uranium warming Earth's mantle are ancient nuclear ashes from dying stars and colliding stellar remnants.</div>`,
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
<p>if the salt overheats, thermal expansion pushes fissile fuel out of the core geometry (negative temperature coefficient), or a frozen-salt drain plug melts passively by gravity into an actively cooled subcritical dump tank.</p>`,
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
<div class="note">precision distinction: X-rays and gamma rays overlap in photon energy; historically X-rays originate from atomic electrons or bremsstrahlung, while gamma rays originate inside atomic nuclei or particle annihilation.</div>`,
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
<p>photons and electrons carry radiation weighting factor $w_R = 1$, whereas densely ionizing alpha nuclei carry $w_R = 20$ because their heavy charge dumps massive energy along micrometer tracks inside single cells.</p>`,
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
<div class="note">greenhouse physics link: Earth absorbs $\sim 500\text{ nm}$ sunlight efficiently while re-emitting near $10\;\mu\text{m}$ thermal infrared where $\text{H}_2\text{O}$ and $\text{CO}_2$ vibrational bands trap outgoing flux.</div>`,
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
<p>unlike photons, protons and carbon ions continually ionize atomic electrons along straight tracks. because stopping power $-dE/dx$ rises roughly as $1/v^2$, energy deposition spikes dramatically right before the particle halts—allowing proton therapy beams to destroy deep tumors while sparing healthy organs behind them.</p>`,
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
<p>any accelerated charge radiates electromagnetic waves. decelerating fast electrons abruptly inside a tungsten anode emits broad-spectrum <b>bremsstrahlung</b> ("braking radiation") X-rays used in hospitals and baggage scanners. bending GeV electrons inside ring magnets produces ultra-bright, collimated <b>synchrotron</b> X-rays whose power explodes with $\gamma^4$, probing protein crystals and battery cathodes down to atomic resolution.</p>`,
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
<p>outside Earth's magnetosphere, crews face sudden solar proton storms (SPEs) plus steady relativistic galactic cosmic rays (GCRs) including iron nuclei ($\text{Fe}^{26+}$). paradoxically, thick high-$Z$ shields like lead shatter relativistic heavy ions into bursts of secondary neutrons and bremsstrahlung that worsen internal tissue dose. hydrogen-rich polyethylene ($\text{CH}_2$), water walls, and lithium hydride absorb momentum per nucleon with minimal secondary spallation.</p>`,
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
<p>type-II superconductors (like $\text{NbTi}$ and cuprate $\text{YBCO}$) admit quantized magnetic fluxoids $\Phi_0 = h/(2e)$ above lower critical field $B_{c1}$, powering MRI coils, tokamak fusion magnets, and superconducting transmon quantum processors.</p>`,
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
<p>topological phases cannot be broken without closing an energy gap—analogous to how a torus's single hole survives smooth stretching. strong spin-orbit coupling in bismuth telluride inverts electronic bands, forcing conducting helical edge states locked to spin-momentum orientation and inspiring fault-tolerant spintronics and quantum resistance standards $R_K = h/e^2$.</p>`,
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
<p>as orbiting black holes spiral inward, both wave frequency and amplitude sweep upward into an audible "chirp" encoding chirp mass $\mathcal{M}_c$ directly. LIGO and Virgo suspend $40\text{ kg}$ fused-silica mirrors on multi-stage pendulums inside $4\text{-km}$ ultra-high vacuum arms, deploying squeezed quantum vacuum states to beat shot noise below $10^{-18}\text{ m}$—about $1/10{,}000$ the diameter of a single proton.</p>`,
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
<p>superfluid helium-4 below $2.17\text{ K}$ climbs container walls without viscosity and admits rotation only through discrete quantized whirlpools carrying circulation $h/m$. ultracold condensates serve as ultra-sensitive gravity gradiometers, dark-matter detectors, and quantum simulators of solid-state physics.</p>`,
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
<p>in a MOSFET, an insulated nanometer gate oxide modulates an inversion channel between source and drain—switching billions of logic gates on modern silicon chips with femtowatt static leakage.</p>`,
    learn: [
      'Fundamental circuit laws: Ohm, KVL, KCL, and power',
      'Op-amp gain, Shannon–Hartley capacity, and Nyquist sampling',
      'Orbital hybridization and sigma/pi bonds',
    ],
    categoryLabels: ['physics', 'electrical engineering'],
    isOfficial: true,
  },
];
