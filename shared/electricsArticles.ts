import type { ArticleRecord } from './knowledge';

export const electricsArticles: ArticleRecord[] = [
  {
    id: 'electrics-how-circuits-work',
    title: 'How voltage, current, and resistance work (the complete circuit)',
    formula: 'I = \\frac{V}{R},\\qquad P = VI = I^2R = \\frac{V^2}{R},\\qquad \\sum I_{\\text{node}} = 0,\\qquad \\sum V_{\\text{loop}} = 0',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how circuits work',
      'voltage',
      'current',
      'resistance',
      'ohms law',
      'kirchhoff',
      'series',
      'parallel',
      'electric field',
    ],
    short:
      'Why a closed loop is needed, how electric fields push charge carriers almost instantly while electrons drift slowly, and how Ohm’s and Kirchhoff’s laws divide energy.',
    answer:
      'a circuit works when a voltage source sets up an electric field along a closed conductive path, pushing electrons around the loop at steady current $I = V/R$: voltage is electrical energy per unit charge (volts = joules/coulomb), current is charge flow rate (amperes = coulombs/second), and resistance converts electrical energy into heat, light, or mechanical work.',
    body: String.raw`<h2>1. what voltage, current, and resistance actually do</h2>
<p>Every electrical device runs on a continuous loop of moving charge. Metals such as copper and aluminum already overflow with loosely bound conduction electrons, even when unplugged. What a battery or wall outlet adds is an <b>electric potential difference (voltage $V$)</b>—an electrical pressure difference measured in joules per coulomb ($\text{1 V} = \text{1 J/C}$).</p>
<ul>
<li><b>Voltage ($V$):</b> how strongly the source pushes each coulomb of charge from high potential energy to low potential energy.</li>
<li><b>Current ($I$):</b> how much charge actually flows past a cross-section each second ($\text{1 A} = \text{1 C/s} \approx 6.24\times 10^{18}\text{ electrons/s}$).</li>
<li><b>Resistance ($R$):</b> how strongly lattice atoms scatter moving electrons, opposing current and converting electrical energy into heat ($R = \rho L / A$, measured in ohms $\Omega$).</li>
</ul>
<div class="formula">V = I R, \qquad I = \frac{dQ}{dt}, \qquad R = \rho \frac{L}{A}</div>

<h2>2. why lights turn on instantly even though electrons drift slowly</h2>
<p>Flipping a switch flips on a lamp miles away in nanoseconds, yet individual copper electrons drift at mere fractions of a millimeter per second! That works because closing the switch launches an <b>electromagnetic field wave</b> down the wires near the speed of light ($c/\sqrt{\varepsilon_r}$). That field nudges all conduction electrons throughout the entire loop almost simultaneously—like pushing water already filling a long garden hose.</p>

<h2>3. series vs parallel circuits &amp; kirchhoff's balance</h2>
<p>Because electric charge cannot pile up forever inside a wire junction, total current entering any node equals total current leaving it (<b>KCL</b>). And because energy per unit charge returns to its starting value after a full trip around any closed loop, source voltage rises must equal load voltage drops (<b>KVL</b>).</p>
<div class="formula">R_{\text{series}} = R_1 + R_2 + \cdots, \qquad \frac{1}{R_{\text{parallel}}} = \frac{1}{R_1} + \frac{1}{R_2} + \cdots</div>
<ul>
<li><b>Series path:</b> the exact same current flows through every component, while total voltage splits proportionally across their resistances ($V_k = V_{\text{total}}\frac{R_k}{R_{\text{total}}}$). One break opens the entire chain.</li>
<li><b>Parallel branches:</b> every branch receives the full supply voltage across it, while current splits into independent paths. Home wall outlets are wired in parallel so unplugging a toaster never shuts off the fridge.</li>
</ul>
<div class="note">power takeaway: energy delivered per second is $P = V I = I^2 R$. doubling current quadruples heat waste in transmission wires—explaining why power lines transmit electricity at high voltage and low current.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$V$ (voltage / potential difference):</b> electric energy push per unit charge, measured in volts ($\text{1 V} = \text{1 J/C}$).</li>
<li><b>$I$ (electric current):</b> rate of electric charge flowing past a wire cross-section, measured in amperes ($\text{1 A} = \text{1 C/s}$).</li>
<li><b>$R$ (electrical resistance):</b> opposition to charge drift converting electric energy to heat, measured in ohms ($\Omega$).</li>
<li><b>$P$ (electrical power):</b> rate of energy transfer or dissipation ($P = VI = I^2R = V^2/R$), measured in watts ($\text{W} = \text{J/s}$).</li>
<li><b>$dQ/dt$ (charge flow rate):</b> derivative of electric charge $Q$ (coulombs) with respect to time $t$ (seconds).</li>
<li><b>$\rho, L, A$ (material geometry):</b> conductor resistivity $\rho$ ($\Omega\cdot\text{m}$), wire length $L$ ($\text{m}$), and cross-sectional area $A$ ($\text{m}^2$).</li>
<li><b>$\sum I_{\text{node}} = 0$ &amp; $\sum V_{\text{loop}} = 0$ (KCL &amp; KVL):</b> Kirchhoff's current conservation at every junction and voltage energy balance around every closed path.</li>
<li><b>$R_{\text{series}}, R_{\text{parallel}}$ (equivalent combinations):</b> series resistances sum directly; parallel conductances ($1/R$) sum directly.</li>
</ul>`,
    learn: [
      'Fundamental circuit laws: Ohm, KVL, KCL, and power',
      'How batteries, cells, and DC power supplies work',
      'How capacitors store energy in electric fields',
    ],
    categoryLabels: ['electrics', 'dc circuits & components'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-batteries-work',
    title: 'How batteries, cells, and DC power supplies work',
    formula: 'V_{\\text{term}} = E_{\\text{cell}} - I r_{\\text{int}},\\qquad E_{\\text{Wh}} = V_{\\text{nom}} \\cdot C_{\\text{Ah}},\\qquad \\Delta G^\\circ = -n F E^\\circ',
    category: ['electrics', 'physics', 'chemistry'],
    keywords: [
      'electrics',
      'how batteries work',
      'electrochemical cell',
      'anode',
      'cathode',
      'electrolyte',
      'internal resistance',
      'lithium ion',
      'lead acid',
      'dc power supply',
    ],
    short:
      'Inside galvanic and rechargeable cells: how oxidation-reduction chemistry separates charge internally while an external wire completes the circuit.',
    answer:
      'a battery works by keeping two half-reactions physically separated by an ion-conducting electrolyte and separator: oxidation at the anode releases electrons that cannot cross the separator, forcing them through your external circuit to the cathode, while internal ions balance charge until open-circuit voltage $E_{\\text{cell}}$ drops under load by $I r_{\\text{int}}$.',
    body: String.raw`<h2>1. how chemistry creates steady voltage</h2>
<p>A battery is not a tank filled with pre-packed electrons; it is a controlled chemical reactor waiting for an external bridge. Two distinct electrodes sit inside an ion-conducting <b>electrolyte</b> separated by a porous insulating membrane:</p>
<ul>
<li><b>Anode (negative during discharge):</b> undergoes <i>oxidation</i>, releasing electrons into the external negative terminal and positive ions into the electrolyte.</li>
<li><b>Cathode (positive during discharge):</b> undergoes <i>reduction</i>, absorbing electrons returning from the load along with ions migrating through the separator.</li>
<li><b>Separator &amp; electrolyte:</b> blocks direct electron tunneling inside the cell (which would cause an internal short) while letting charged ions shuttle through to keep both halves electrically neutral.</li>
</ul>
<div class="formula">E_{\text{cell}}^\circ = E_{\text{cathode}}^\circ - E_{\text{anode}}^\circ, \qquad \Delta G^\circ = -n F E_{\text{cell}}^\circ</div>

<h2>2. internal resistance and why voltage sags under heavy load</h2>
<p>Ions move far more sluggishly through liquid paste or gel than electrons move through copper. That ionic friction behaves like a tiny resistor $r_{\text{int}}$ in series inside the battery casing. When you draw current $I$, terminal voltage dips:</p>
<div class="formula">V_{\text{terminal}} = E_{\text{ocv}} - I\,r_{\text{int}}, \qquad P_{\text{heat inside cell}} = I^2 r_{\text{int}}</div>
<p>As a cell ages or gets freezing cold, $r_{\text{int}}$ rises—so a worn car battery may still read 12.4 V with no load yet collapse below 8 V the instant the starter motor demands 200 A.</p>

<h2>3. series vs parallel packs &amp; rechargeable chemistries</h2>
<ul>
<li><b>Series cells ($+$ to $-$):</b> voltages add ($n \times V_{\text{cell}}$) while amp-hour capacity stays unchanged. Six 2 V lead-acid cells make a 12 V car battery.</li>
<li><b>Parallel cells ($+$ to $+$, $-$ to $-$):</b> voltage stays the same while capacity (Ah) and maximum discharge current multiply.</li>
<li><b>Rechargeables (Li-ion / LiFePO₄ / NiMH):</b> driving an external charger voltage slightly above $E_{\text{cell}}$ reverses the redox reaction, pushing lithium ions back into the graphite anode lattice for hundreds to thousands of cycles.</li>
</ul>
<div class="note">capacity rule: amp-hours ($\text{Ah}$) measure total charge ($1\text{ Ah} = 3600\text{ C}$), while watt-hours ($\text{Wh} = V\times\text{Ah}$) measure true stored energy.</div>
<h2>bare components breakdown</h2>
<ul>
<li><b>$E_{\text{cell}}^\circ$ or $E_{\text{ocv}}$ (open-circuit cell voltage):</b> zero-load electrochemical potential difference between cathode and anode ($\text{V}$).</li>
<li><b>$V_{\text{term}}$ (terminal voltage):</b> actual voltage available outside the battery terminals once current $I$ flows ($\text{V}$).</li>
<li><b>$I$ (discharge/charge current):</b> external electron flow in amperes ($\text{A}$).</li>
<li><b>$r_{\text{int}}$ (internal resistance):</b> combined ionic electrolyte drag and electrode/contact resistance inside the cell ($\Omega$), causing $I r_{\text{int}}$ sag.</li>
<li><b>$\Delta G^\circ$ (standard Gibbs free energy change):</b> chemical driving energy available to perform electrical work ($\text{J/mol}$).</li>
<li><b>$n$ (electron count):</b> moles of electrons transferred per mole of reaction; <b>$F$ (Faraday constant):</b> charge per mole of electrons ($\approx 96{,}485\text{ C/mol}$).</li>
<li><b>$C_{\text{Ah}}, E_{\text{Wh}}, V_{\text{nom}}$ (pack ratings):</b> amp-hour charge capacity, watt-hour energy capacity, and nominal voltage.</li>
</ul>`,
    learn: [
      'How voltage, current, and resistance work (the complete circuit)',
      'How inverters, chargers, and battery backup (UPS) systems work',
      'Electrochemistry, galvanic cells, and Nernst potentials',
    ],
    categoryLabels: ['electrics', 'dc circuits & components'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-capacitors-work',
    title: 'How capacitors store energy in electric fields',
    formula: 'Q = C V,\\qquad C = \\frac{\\varepsilon_0 \\varepsilon_r A}{d},\\qquad i(t) = C\\frac{dv}{dt},\\qquad W = \\frac{1}{2}CV^2',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how capacitors work',
      'capacitor',
      'dielectric',
      'electric field',
      'rc time constant',
      'decoupling',
      'filtering',
    ],
    short:
      'Why two insulated plates block steady DC yet pass rapid AC fluctuations, how dielectrics boost capacitance, and why capacitors smooth power rails.',
    answer:
      'a capacitor stores electrical energy directly in an electrostatic field between two conductive plates separated by an insulating dielectric: pumping electrons onto one plate repels electrons off the opposite plate, building voltage $V = Q/C$ and energy $\\frac{1}{2}CV^2$ without any chemical reaction.',
    body: String.raw`<h2>1. plates, electric fields, and dielectric polarization</h2>
<p>Take two parallel metal foils separated by a thin insulator (ceramic, polyester film, aluminum oxide, or vacuum). Connect a voltage source: positive charge accumulates on one plate and equal negative charge $-Q$ on the other. An electric field $E = V/d$ spans the gap, storing energy almost instantaneously.</p>
<p>Sliding an insulating <b>dielectric</b> between the plates twists tiny molecular dipoles inside the material against the applied field. That partially cancels internal electric field, letting far more charge pack onto the plates at the same voltage—multiplying capacitance by relative permittivity $\varepsilon_r$:</p>
<div class="formula">C = \varepsilon_0 \varepsilon_r \frac{A}{d}, \qquad W_E = \frac{1}{2} C V^2 = \frac{Q^2}{2C}</div>

<h2>2. why capacitors hate sudden voltage jumps ($i = C\,dv/dt$)</h2>
<p>Voltage across a capacitor cannot teleport instantaneously because changing $V$ instantly would require infinite current ($i = C\,dv/dt \to \infty$). Through a series resistor $R$, capacitor voltage charges and discharges smoothly along an exponential curve governed by the time constant $\tau = RC$:</p>
<div class="formula">v_C(t) = V_{\text{final}}\left(1 - e^{-t/RC}\right)\;\text{(charging)}, \qquad v_C(t) = V_0\,e^{-t/RC}\;\text{(discharging)}</div>
<p>After $1\tau$ the capacitor reaches $63.2\%$ of its step; after $5\tau$ it is over $99.3\%$ settled.</p>

<h2>3. real-world jobs of capacitors</h2>
<ul>
<li><b>DC blocking &amp; AC coupling:</b> once charged to steady DC, current stops flowing—yet high-frequency AC oscillations shuttle back and forth across the field, letting audio/RF signals cross amplifier stages without upsetting DC bias.</li>
<li><b>Power supply smoothing &amp; decoupling:</b> electrolytic reservoir caps fill in rectifier dips at 100/120 Hz, while tiny $0.1\;\mu\text{F}$ ceramic caps parked right next to CPU pins supply nanosecond switching spikes before trace inductance chokes the voltage rail.</li>
<li><b>Camera flashes &amp; defibrillators:</b> slowly sip energy from small batteries, then dump hundreds of amps in milliseconds.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$C$ (capacitance):</b> charge stored per volt across the plates ($Q/V$), measured in farads ($\text{1 F} = \text{1 C/V}$).</li>
<li><b>$Q$ (stored plate charge):</b> equal and opposite electric charge ($+Q$ and $-Q$ coulombs) separated across the dielectric.</li>
<li><b>$V$ or $v_C(t)$ (plate voltage):</b> electric potential across the capacitor at time $t$ ($\text{V}$).</li>
<li><b>$\varepsilon_0$ (vacuum permittivity):</b> fundamental electric constant $\approx 8.854 \times 10^{-12}\text{ F/m}$; <b>$\varepsilon_r$ (relative dielectric constant):</b> polarizing boost factor of the insulator.</li>
<li><b>$A, d$ (geometry):</b> overlapping conductive plate area $A$ ($\text{m}^2$) divided by dielectric gap thickness $d$ ($\text{m}$).</li>
<li><b>$i(t) = C\,\frac{dv}{dt}$ (dynamic current law):</b> instantaneous current proportional to how rapidly capacitor voltage changes.</li>
<li><b>$W_E = \frac{1}{2}CV^2$ (electrostatic energy):</b> joules of energy stored in the gap electric field; <b>$\tau = RC$ (time constant):</b> seconds needed to change by $63.2\%$ ($1 - e^{-1}$).</li>
</ul>`,
    learn: [
      'Reactive components, impedance, and RLC resonance',
      'How inductors and electromagnets work',
      'How diodes, bridge rectifiers, and LEDs work',
    ],
    categoryLabels: ['electrics', 'dc circuits & components'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-inductors-work',
    title: 'How inductors and electromagnets work',
    formula: 'v(t) = L\\frac{di}{dt},\\qquad L \\approx \\frac{\\mu_0 \\mu_r N^2 A}{\\ell},\\qquad W_B = \\frac{1}{2}L I^2',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how inductors work',
      'inductor',
      'electromagnet',
      'magnetic flux',
      'flyback diode',
      'solenoid',
      'lenz law',
    ],
    short:
      'How coiled copper wire traps kinetic-like energy in a magnetic field, resists sudden current changes, powers relays, and causes inductive kickback sparks.',
    answer:
      'an inductor works like electrical inertia: coiling wire concentrates its magnetic field inside a core so current $I$ stores magnetic energy $\\frac{1}{2}LI^2$, and whenever current tries to change, Lenz’s law induces a voltage $v = L\\,di/dt$ pushing back against the change.',
    body: String.raw`<h2>1. turning current into concentrated magnetism</h2>
<p>Every wire carrying current wraps itself in circular magnetic field lines. Wind that wire into a tight $N$-turn helix (solenoid) around air, ferrite, or laminated iron, and all individual turns reinforce one another down the center axis:</p>
<div class="formula">B \approx \mu_0 \mu_r \frac{N}{\ell} I, \qquad L = \frac{N \Phi_B}{I} \approx \frac{\mu_0 \mu_r N^2 A}{\ell}</div>
<p>Ferromagnetic cores (iron, silicon steel, MnZn ferrite) align microscopic magnetic domains with the coil, multiplying inductance $\mu_r$ by hundreds or thousands of times until core saturation.</p>

<h2>2. magnetic flywheel ($v = L\,di/dt$) and flyback spikes</h2>
<p>Inductors are the dual of capacitors: a capacitor opposes sudden <i>voltage</i> changes, whereas an inductor opposes sudden <i>current</i> changes. To steady DC, an ideal inductor looks like plain copper wire ($X_L = 0$); to rapid surges or high-frequency noise, it presents stiff impedance $X_L = 2\pi f L$.</p>
<p>When you abruptly yank a switch open on a relay coil or motor carrying current $I$, $di/dt$ becomes hugely negative. Determined to keep current moving, the collapsing magnetic field generates a massive reverse voltage spike ($v = L\,di/dt$, easily hundreds or thousands of volts) that arcs across switch contacts or blows out transistors unless clamped by a reverse <b>flyback diode</b>.</p>

<h2>3. where inductors and electromagnets work</h2>
<ul>
<li><b>Buck &amp; boost DC-DC converters:</b> rapid MOSFET switches chop voltage into pulses, and an inductor averages current smoothly—stepping 12 V down to 3.3 V (or up to 24 V) at over $92\%$ efficiency.</li>
<li><b>Electromagnets, relays, &amp; speakers:</b> current in a coil pulls an iron armature to snap high-current contacts shut, strikes doorbells, or vibrates speaker cones.</li>
<li><b>Common-mode chokes:</b> ferrite beads and dual-wound coils pass steady power while choking high-frequency EMI noise on USB and mains cables.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$L$ (self-inductance):</b> magnetic flux linkage per ampere ($N\Phi_B/I$), measured in henrys ($\text{1 H} = \text{1 Wb/A} = \text{1 V}\cdot\text{s/A}$).</li>
<li><b>$v(t) = L\,\frac{di}{dt}$ (induced voltage law):</b> back-voltage opposing any change in current rate $di/dt$ per Lenz's law.</li>
<li><b>$\mu_0, \mu_r$ (magnetic permeability):</b> vacuum permeability $4\pi\times 10^{-7}\text{ H/m}$ times the ferromagnetic core's relative permeability $\mu_r$.</li>
<li><b>$N, A, \ell$ (coil geometry):</b> total wire turns $N$ (squared effect on $L$), core cross-sectional area $A$ ($\text{m}^2$), and magnetic path length $\ell$ ($\text{m}$).</li>
<li><b>$B, \Phi_B$ (magnetic field &amp; flux):</b> magnetic flux density $B$ (teslas $\text{T}$) and total magnetic flux $\Phi_B = B A$ (webers $\text{Wb}$).</li>
<li><b>$W_B = \frac{1}{2}LI^2$ (stored magnetic energy):</b> joules trapped in the surrounding magnetic field; <b>$X_L = 2\pi f L$ (inductive reactance):</b> AC opposition in ohms ($\Omega$).</li>
</ul>`,
    learn: [
      "Faraday's law of induction and Lenz's law",
      'How capacitors store energy in electric fields',
      'How transformers step AC voltage up and down',
    ],
    categoryLabels: ['electrics', 'dc circuits & components'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-diodes-leds-work',
    title: 'How diodes, bridge rectifiers, and LEDs work',
    formula: 'I = I_s\\left(e^{V / (n V_T)} - 1\\right),\\qquad E_{\\text{photon}} = \\frac{hc}{\\lambda} \\approx E_g',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how diodes work',
      'how leds work',
      'pn junction',
      'bridge rectifier',
      'zener diode',
      'semiconductor',
      'depletion zone',
    ],
    short:
      'How p-n semiconductor junctions form a one-way electrical valve, convert AC wall power into smooth DC via bridge rectifiers, and emit colored light in LEDs.',
    answer:
      'a diode joins p-type (electron-poor hole) and n-type (electron-rich) semiconductor crystals to form an insulating depletion barrier at the seam: forward voltage shrinks the barrier so current surges above ~0.7 V (silicon), reverse voltage widens it to block flow, and in direct-bandgap LEDs each crossing electron drops across bandgap $E_g$ to emit a photon of wavelength $\\lambda \\approx hc/E_g$.',
    body: String.raw`<h2>1. inside the p-n junction one-way street</h2>
<p>Pure silicon has four valence electrons per atom locked in a crystal lattice. Doping tiny traces of phosphorus (5 valence electrons) produces <b>n-type</b> silicon with mobile electrons; doping boron (3 valence electrons) creates <b>p-type</b> silicon with mobile electron vacancies called <b>holes</b>.</p>
<p>Where p meets n, electrons diffuse briefly across the boundary and fill nearby holes, leaving behind fixed charged ions that create an internal electric barrier—the <b>depletion zone</b>—with zero free carriers:</p>
<ul>
<li><b>Forward bias ($+$ on anode/p, $-$ on cathode/n):</b> external voltage pushes holes and electrons toward the seam, shrinking the depletion zone until around $0.6\text{–}0.7\text{ V}$ (Si) or $0.2\text{–}0.3\text{ V}$ (Schottky) the barrier collapses and current conducts exponentially.</li>
<li><b>Reverse bias ($-$ on p, $+$ on n):</b> carriers get pulled away from the junction, widening the insulating gap so practically zero current passes until reverse breakdown.</li>
</ul>
<div class="formula">I = I_s\left(e^{V_D / (n V_T)} - 1\right), \qquad V_T = \frac{k_B T}{q} \approx 25.85\text{ mV at }300\text{ K}</div>

<h2>2. turning AC into DC: full-wave bridge rectifiers</h2>
<p>Arranging four diodes in a diamond <b>bridge rectifier</b> routes both positive and negative AC half-cycles through the load in the exact same direction. Adding a smoothing reservoir capacitor turns bumpy pulsating DC into steady DC ready for voltage regulators and phone chargers.</p>

<h2>3. how light-emitting diodes (LEDs) shine</h2>
<p>While ordinary silicon diodes waste crossing energy as crystal lattice vibrations (heat), compound semiconductors such as $\text{GaAs}$, $\text{AlGaInP}$, and $\text{InGaN}$ release the electron-hole recombination energy directly as a visible photon:</p>
<div class="formula">\lambda = \frac{h c}{E_g} \approx \frac{1240\text{ eV}\cdot\text{nm}}{E_g}, \qquad R_{\text{limit}} = \frac{V_s - V_f}{I_{\text{LED}}}</div>
<p>Red LEDs need only $\sim 1.8\text{–}2.0\text{ V}$ forward drop, whereas blue and white LEDs (blue chip + yellow phosphor) drop $\sim 3.0\text{–}3.4\text{ V}$. Because diode current shoots up exponentially above $V_f$, LEDs always need a series resistor or constant-current driver.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$I, I_s$ (diode &amp; saturation current):</b> forward/reverse diode current $I$ ($\text{A}$) vs tiny thermally generated reverse leakage scale $I_s$ ($\sim 10^{-12}\text{ A}$).</li>
<li><b>$V_D$ or $V$ (junction bias voltage):</b> voltage applied from p-type anode to n-type cathode ($\text{V}$).</li>
<li><b>$n$ (ideality factor):</b> dimensionless crystal recombination factor typically between $1$ and $2$.</li>
<li><b>$V_T = k_B T / q$ (thermal voltage):</b> Boltzmann constant $k_B$ times Kelvin temperature $T$ divided by electron charge $q$ ($\approx 25.85\text{ mV}$ at $300\text{ K}$).</li>
<li><b>$E_{\text{photon}}, E_g$ (energy &amp; band gap):</b> emitted photon energy equaling the semiconductor energy gap $E_g$ (electronvolts $\text{eV}$).</li>
<li><b>$h, c, \lambda$ (wave-photon link):</b> Planck constant $h$, speed of light $c$, and emitted light wavelength $\lambda$ ($\text{nm}$).</li>
<li><b>$R_{\text{limit}}, V_s, V_f, I_{\text{LED}}$ (current limiter):</b> series resistor dropping excess supply voltage $V_s - V_f$ at target diode current $I_{\text{LED}}$.</li>
</ul>`,
    learn: [
      'How transistors (BJT and MOSFET) amplify and switch',
      'How inverters, chargers, and battery backup (UPS) systems work',
      'How capacitors store energy in electric fields',
    ],
    categoryLabels: ['electrics', 'semiconductors & electronics'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-transistors-work',
    title: 'How transistors (BJT and MOSFET) amplify and switch',
    formula: 'I_C = \\beta I_B,\\qquad I_D = \\frac{1}{2}\\mu_n C_{\\text{ox}}\\frac{W}{L}(V_{GS} - V_{\\text{th}})^2',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how transistors work',
      'mosfet',
      'bjt',
      'cmos',
      'amplifier',
      'electronic switch',
      'logic gates',
      'microchip',
    ],
    short:
      'The bedrock of modern electronics: how a tiny signal at a third terminal controls huge currents for audio amplification, power switching, and billions of CPU logic gates.',
    answer:
      'a transistor acts as an electronically controlled valve with three terminals: either a small base current $I_B$ unlocks a large collector-emitter current $I_C = \\beta I_B$ in a BJT, or an insulated electric field from gate voltage $V_{GS}$ opens a conductive channel between drain and source in a MOSFET.',
    body: String.raw`<h2>1. bipolar junction transistors (BJTs): current-controlled valves</h2>
<p>An NPN BJT sandwiches a wafer-thin p-type <b>base</b> between an electron-rich <b>emitter</b> and a <b>collector</b>. Forward-biasing the base-emitter junction ($\sim 0.7\text{ V}$) injects electrons into the thin base; most sweep straight across into the collector before recombining, giving current amplification $\beta = I_C / I_B \approx 50\text{–}300$:</p>
<ul>
<li><b>Cutoff ($V_{BE} &lt; 0.6\text{ V}$):</b> switch open, $I_C \approx 0$.</li>
<li><b>Active region:</b> linear amplifier where $I_C = \beta I_B$ tracks microphone or sensor signals smoothly.</li>
<li><b>Saturation:</b> fully on switch ($V_{CE,\text{sat}} \approx 0.1\text{–}0.2\text{ V}$) driving LEDs, buzzers, and relays.</li>
</ul>

<h2>2. MOSFETs: voltage-controlled switches powering CPUs and EVs</h2>
<p>A <b>MOSFET</b> (Metal-Oxide-Semiconductor Field-Effect Transistor) separates its metal/polysilicon <b>gate</b> from the silicon channel with an ultra-thin layer of glass ($\text{SiO}_2$), so the gate draws virtually zero steady DC current! Applying positive $V_{GS}$ above threshold $V_{\text{th}}$ attracts electrons beneath the oxide to carve a conducting channel from <b>source</b> to <b>drain</b>:</p>
<div class="formula">I_D = \frac{1}{2}\mu_n C_{\text{ox}}\frac{W}{L}\left(V_{GS} - V_{\text{th}}\right)^2\;\text{(saturation)}, \qquad P_{\text{cond}} = I_D^2 R_{DS(\text{on})}</div>
<p>Modern power MOSFETs drop on-resistance $R_{DS(\text{on})}$ down to milliohms, switching hundreds of amps in motor controllers and phone chargers with tiny heat loss.</p>

<h2>3. how billions of MOSFETs think: CMOS logic</h2>
<p>Pairing an n-channel MOSFET at the bottom with a complementary p-channel MOSFET at the top creates a <b>CMOS inverter</b>: when input is LOW, the top switch connects output to $V_{DD}$ (1); when input is HIGH, the bottom switch pulls output to GND (0). Because one switch is always off in steady states, CMOS chips sip almost zero idle power—making multi-billion-transistor processors possible.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$I_C, I_B$ (BJT collector &amp; base current):</b> large output collector current driven proportionally by tiny input base current ($\text{A}$).</li>
<li><b>$\beta$ (current gain $h_{FE}$):</b> dimensionless amplification ratio $I_C/I_B$ (typically $50\text{–}300$ for small-signal BJTs).</li>
<li><b>$I_D$ (MOSFET drain current):</b> controlled channel current flowing from drain to source ($\text{A}$).</li>
<li><b>$\mu_n C_{\text{ox}}$ (process transconductance):</b> electron mobility $\mu_n$ times gate-oxide capacitance per unit area $C_{\text{ox}}$ ($\text{A/V}^2$).</li>
<li><b>$W / L$ (transistor sizing ratio):</b> channel width $W$ divided by channel length $L$ tuned by chip designers to scale current drive.</li>
<li><b>$V_{GS}, V_{\text{th}}$ (gate-source &amp; threshold voltage):</b> insulated gate voltage needed to invert the channel above turn-on threshold $V_{\text{th}}$ ($\text{V}$).</li>
<li><b>$R_{DS(\text{on})}, P_{\text{cond}}$ (switch conduction loss):</b> residual drain-source resistance when fully switched on ($\text{m}\Omega$), heating the switch as $I_D^2 R_{DS(\text{on})}$.</li>
</ul>`,
    learn: [
      'How diodes, bridge rectifiers, and LEDs work',
      'Op-amp gain, Shannon–Hartley capacity, and Nyquist sampling',
      'How inverters, chargers, and battery backup (UPS) systems work',
    ],
    categoryLabels: ['electrics', 'semiconductors & electronics'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-ac-phasors-work',
    title: 'How alternating current (AC), RMS, phasors, and resonance work',
    formula: 'v(t) = V_m\\sin(\\omega t),\\quad V_{\\text{rms}} = \\frac{V_m}{\\sqrt{2}},\\quad Z = R + j\\left(\\omega L - \\frac{1}{\\omega C}\\right),\\quad \\cos\\varphi = \\frac{P}{S}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how ac works',
      'alternating current',
      'rms voltage',
      'phasor',
      'reactance',
      'power factor',
      'resonance',
    ],
    short:
      'Why grids reverse polarity 50 or 60 times a second, what RMS really measures, why coils and capacitors shift current out of step with voltage, and how power factor works.',
    answer:
      'alternating current reverses direction rhythmically as a sine wave $v(t) = V_m\\sin(2\\pi f t)$, whose effective heating equivalent is $V_{\\text{rms}} = V_m/\\sqrt{2}$; inductors make current lag voltage by $90^\\circ$ while capacitors make it lead by $90^\\circ$, and rotating vectors called phasors turn differential equations into simple right-triangle geometry.',
    body: String.raw`<h2>1. why sinusoidal AC and what RMS means</h2>
<p>Spinning a magnet past stationary stator coils naturally generates a smooth sine wave whose polarity flips every half-cycle ($50\text{ Hz}$ or $60\text{ Hz}$). Although the plain time average of a sine wave is zero, its heating power depends on $v(t)^2$, which averages to half the peak squared. Thus <b>Root-Mean-Square (RMS)</b> value is the exact DC voltage that delivers identical heat in a resistor:</p>
<div class="formula">V_{\text{rms}} = \frac{V_m}{\sqrt{2}} \approx 0.707\,V_m, \qquad V_{\text{peak}}(\text{230 V mains}) \approx 325\text{ V}</div>

<h2>2. reactance &amp; phasors: why current gets out of phase</h2>
<ul>
<li><b>Resistor ($R$):</b> current rises and falls exactly in step with voltage ($\varphi = 0^\circ$).</li>
<li><b>Inductor ($X_L = 2\pi f L$):</b> opposes rising current, so voltage peaks $90^\circ$ before current ("ELI": $V$ leads $I$).</li>
<li><b>Capacitor ($X_C = \frac{1}{2\pi f C}$):</b> must charge up before voltage rises, so current rushes in $90^\circ$ before voltage peaks ("ICE": $I$ leads $V$).</li>
</ul>
<p>Plotting these waves as rotating arrows (<b>phasors</b>) lets engineers add voltages using complex numbers ($j = \sqrt{-1}$): $Z = R + j(X_L - X_C)$.</p>

<h2>3. real power, reactive power, and resonance</h2>
<p>When current and voltage are shifted by angle $\varphi$, energy sloshes back and forth between the utility generator and reactive magnetic/electric fields without doing net work:</p>
<div class="formula">P = V I \cos\varphi\;\text{(W)}, \qquad Q = V I \sin\varphi\;\text{(var)}, \qquad S = V I\;\text{(VA)}, \qquad f_0 = \frac{1}{2\pi\sqrt{LC}}</div>
<p>Utilities penalize factories with poor <b>power factor ($\cos\varphi &lt; 0.9$)</b> because wasted sloshing current still heats grid cables. Adding shunt capacitors cancels motor inductance, bringing $\cos\varphi \to 1$—just as tuning $X_L = X_C$ in an $RLC$ loop creates sharp <b>resonance</b> at $f_0$ to pick out one radio station from thousands.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$v(t), V_m$ (instantaneous &amp; peak voltage):</b> sinusoidal AC voltage at time $t$ oscillating between $+V_m$ and $-V_m$ volts.</li>
<li><b>$\omega = 2\pi f$ (angular frequency):</b> cycle rate in radians per second ($\text{rad/s}$), where $f$ is grid frequency in hertz ($\text{Hz}$).</li>
<li><b>$V_{\text{rms}} = V_m / \sqrt{2}$ (effective heating voltage):</b> DC-equivalent voltage producing the same resistive heat.</li>
<li><b>$Z = R + jX$ (complex impedance):</b> total AC opposition ($\Omega$), combining resistance $R$, inductive reactance $X_L = \omega L$, capacitive reactance $X_C = 1/(\omega C)$, and imaginary unit $j = \sqrt{-1}$.</li>
<li><b>$\varphi, \cos\varphi$ (phase angle &amp; power factor):</b> lag/lead angle between voltage and current waves; $\cos\varphi = P/S$ measures usable active fraction.</li>
<li><b>$P, Q, S$ (power triangle):</b> true work power $P$ ($\text{W}$), oscillating reactive power $Q$ ($\text{var}$), and apparent power $S = \sqrt{P^2+Q^2}$ ($\text{VA}$).</li>
<li><b>$f_0 = \frac{1}{2\pi\sqrt{LC}}$ (resonant frequency):</b> point where $X_L = X_C$ cancels reactance completely.</li>
</ul>`,
    learn: [
      'Reactive components, impedance, and RLC resonance',
      'How transformers step AC voltage up and down',
      'AC three-phase power, transformers, and transmission lines',
    ],
    categoryLabels: ['electrics', 'ac power & transformers'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-transformers-work',
    title: 'How transformers step AC voltage up and down',
    formula: 'E_{\\text{rms}} = 4.44\\,f\\,N\\,\\Phi_m,\\qquad \\frac{V_1}{V_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how transformers work',
      'transformer',
      'turns ratio',
      'mutual induction',
      'eddy currents',
      'silicon steel',
      'why dc fails transformer',
    ],
    short:
      'Moving power magnetically with zero moving parts: how a shared iron core scales voltage and current inversely, why cores are sliced into thin sheets, and why DC cannot work.',
    answer:
      'a transformer transfers electrical energy across two electrically isolated coils by pulsing an alternating magnetic field through a shared laminated steel core: each turn encloses the same changing flux $d\\phi/dt$, forcing voltage per turn to match across both coils so $V_2/V_1 = N_2/N_1$ while conservation of power scales current oppositely.',
    body: String.raw`<h2>1. magnetic linkage instead of wired connection</h2>
<p>Wrap a primary coil of $N_1$ turns on one leg of a closed silicon-steel frame and a secondary coil of $N_2$ turns on the opposite leg. Alternating voltage $V_1$ drives a small magnetizing current that pushes alternating flux $\phi(t) = \Phi_m \sin(2\pi f t)$ endlessly around the steel loop.</p>
<p>Because virtually every magnetic flux line passes cleanly through all $N_1$ primary turns and all $N_2$ secondary turns, Faraday's law guarantees identical volts-per-turn in both coils:</p>
<div class="formula">\frac{E_1}{N_1} = \frac{E_2}{N_2} = 4.44\,f\,\Phi_m \implies \frac{V_2}{V_1} \approx \frac{N_2}{N_1}, \qquad I_1 V_1 \approx I_2 V_2</div>
<p>Drawing current out of the secondary coil creates an opposing magnetic push (Lenz's law) that instantaneously pulls more current into the primary coil—automatic power matching with zero moving parts.</p>

<h2>2. why transformers fail on pure DC</h2>
<p>Hook a steady DC battery to a transformer primary: after the first split-second transient, flux stops changing ($d\phi/dt = 0$). Induced back EMF vanishes completely, leaving only the tiny copper wire resistance ($\lt 1\;\Omega$). Massive DC current surges, saturates the steel, and overheats the winding.</p>

<h2>3. inside real efficiency (95%–99%): laminations &amp; losses</h2>
<ul>
<li><b>Laminated cores combat eddy currents:</b> a solid iron block acts like a giant single-turn shorted coil, brewing swirling eddy currents that bake the core. Stacking thin insulated silicon-steel sheets perpendicular to current loops chokes eddy heating ($P_e \propto t^2$).</li>
<li><b>Soft silicon steel cuts hysteresis:</b> flipping magnetic domains $100\text{–}120$ times a second wastes energy proportional to the $B$-$H$ loop area; adding ~3% silicon narrows the loop and boosts resistivity.</li>
<li><b>Copper ($I^2R$) losses:</b> rise with load squared, so large grid transformers reach peak efficiency right where daily copper loss matches constant iron loss ($P_{cu} = P_i$).</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$E_{\text{rms}}, E_1, E_2$ (induced RMS EMFs):</b> alternating voltages induced across primary and secondary windings ($\text{V}$).</li>
<li><b>$4.44$ (sinusoidal RMS factor):</b> numerical factor $2\pi / \sqrt{2} \approx 4.4429$ converting peak flux rate $\omega\Phi_m$ to RMS volts.</li>
<li><b>$f$ (AC frequency):</b> mains frequency ($\text{Hz}$, e.g. $50$ or $60\text{ Hz}$); if $f = 0$ (DC), $E_{\text{rms}} = 0$.</li>
<li><b>$N_1, N_2$ (coil turns):</b> number of copper loops wrapped on primary vs secondary winding; turns ratio $N_2/N_1$ scales voltage.</li>
<li><b>$\Phi_m$ (peak core magnetic flux):</b> maximum magnetic flux $B_m A_{\text{core}}$ circulating inside the silicon-steel core ($\text{Wb}$).</li>
<li><b>$V_1, V_2, I_1, I_2$ (terminal quantities):</b> primary/secondary voltages and currents obeying $V_1/V_2 = N_1/N_2 = I_2/I_1$ for ideal power transfer.</li>
<li><b>$P_e, P_h, P_{cu}$ (loss components):</b> eddy-current loss (scales with lamination thickness $t^2$), hysteresis core loss, and winding copper $I^2R$ loss.</li>
</ul>`,
    learn: [
      'Single-phase transformers: EMF equation, losses, and efficiency',
      'How three-phase power grids and substations work',
      "Faraday's law of induction and Lenz's law",
    ],
    categoryLabels: ['electrics', 'ac power & transformers'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-motors-generators-work',
    title: 'How electric motors and generators turn motion into electricity and back',
    formula: '\\mathbf{F} = I(\\boldsymbol{\\ell} \\times \\mathbf{B}),\\qquad E_b = k_e \\omega,\\qquad N_s = \\frac{120 f}{P},\\qquad s = \\frac{N_s - N_r}{N_s}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how electric motors work',
      'how generators work',
      'back emf',
      'induction motor',
      'bldc motor',
      'lorentz force',
      'commutator',
    ],
    short:
      'Every motor is also a generator: how Lorentz magnetic push creates torque, why back EMF limits free-spinning current, and how brushless and AC induction motors spin without brushes.',
    answer:
      'electric motors and generators are the exact same machine run in opposite directions: pushing current through conductors in a magnetic field exerts Lorentz torque (motor), while spinning those conductors mechanically sweeps them through the field to push out voltage (generator); even when running as a motor, internal generator action creates back EMF $E_b$ that self-regulates current and speed.',
    body: String.raw`<h2>1. the shared reversible core: lorentz push vs faraday pull</h2>
<p>Place a copper wire inside a magnetic field. Send current $I$ down it, and the field pushes the wire sideways with Lorentz force $\mathbf{F} = I\boldsymbol{\ell}\times\mathbf{B}$—creating shaft torque. Conversely, shove that wire across the same magnetic field mechanically, and electrons inside are pushed along the wire with electromotive force $\mathcal{E} = B\ell v$.</p>

<h2>2. brushed DC motors and self-regulating back EMF</h2>
<p>In a brushed DC motor, carbon brushes press against a segmented copper <b>commutator</b> that flips current direction every half-turn so torque always pushes clockwise. The moment the rotor accelerates, its spinning coils also cut the stator field and generate an opposing <b>back EMF ($E_b \propto \omega$)</b>:</p>
<div class="formula">I_a = \frac{V_{\text{supply}} - E_b}{R_a}, \qquad T \propto \Phi I_a</div>
<p>At idle, $E_b$ climbs close to $V_{\text{supply}}$, throttling current down to a trickle. Clamp a heavy load onto the shaft so speed slows: $E_b$ drops instantly, letting $I_a$ surge upward automatically to muscle the load—which is also why stalling a drill motor draws dangerous locked-rotor current.</p>

<h2>3. brushless DC (BLDC) and 3-phase induction motors</h2>
<ul>
<li><b>3-phase AC induction motor (industrial workhorse):</b> three stator coil sets driven $120^\circ$ apart synthesize a smooth, brushless <b>rotating magnetic field (RMF)</b> circling at synchronous speed $N_s = 120f/P$. Sweeping flux induces huge currents inside shorted aluminum bars on a squirrel-cage rotor, dragging it slightly slower at slip $s = (N_s - N_r)/N_s \approx 2\text{–}5\%$.</li>
<li><b>BLDC &amp; EV traction motors:</b> place permanent magnets on the spinning rotor and replace mechanical brushes with MOSFET inverters timed by Hall sensors or encoders—delivering silent, long-life torque in drones, fans, and electric cars.</li>
</ul>
<h2>bare components breakdown</h2>
<ul>
<li><b>$\mathbf{F} = I(\boldsymbol{\ell} \times \mathbf{B})$ (Lorentz conductor force):</b> sideways force ($\text{N}$) on wire length vector $\boldsymbol{\ell}$ ($\text{m}$) carrying current $I$ ($\text{A}$) through magnetic field $\mathbf{B}$ ($\text{T}$).</li>
<li><b>$E_b = k_e \omega$ (back EMF):</b> opposing self-generated voltage ($\text{V}$) proportional to rotor angular speed $\omega$ ($\text{rad/s}$) and motor constant $k_e$.</li>
<li><b>$V_{\text{supply}}, I_a, R_a$ (armature circuit):</b> applied voltage, armature current, and winding resistance limiting stall current to $V_{\text{supply}}/R_a$.</li>
<li><b>$T \propto \Phi I_a$ (electromagnetic torque):</b> shaft twisting force ($\text{N}\cdot\text{m}$) driven by stator flux $\Phi$ and rotor current $I_a$.</li>
<li><b>$N_s = 120f / P$ (synchronous RMF speed):</b> stator magnetic field speed in $\text{rpm}$ from supply frequency $f$ ($\text{Hz}$) and magnetic pole count $P$.</li>
<li><b>$N_r, s$ (rotor speed &amp; slip):</b> actual shaft $\text{rpm}$ $N_r$ and fractional lag $s = (N_s - N_r)/N_s$ required to induce rotor current in induction motors.</li>
</ul>`,
    learn: [
      'Electrical machines: DC generators, DC motors, and 3-phase induction RMF',
      'How three-phase power grids and substations work',
      'How transistors (BJT and MOSFET) amplify and switch',
    ],
    categoryLabels: ['electrics', 'motors, grids & safety'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-power-grid-works',
    title: 'How three-phase power grids and substations work',
    formula: 'P_{3\\phi} = \\sqrt{3}\\,V_L I_L \\cos\\varphi,\\qquad P_{\\text{line loss}} = 3 I_{\\text{line}}^2 R_{\\text{wire}} \\propto \\frac{1}{V_L^2}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how power grid works',
      'three phase power',
      'substation',
      'star delta',
      'high voltage transmission',
      'frequency synchronization',
    ],
    short:
      'From turbine alternators to wall outlets: why utilities step up to hundreds of kilovolts, why three staggered sine waves save copper and eliminate flicker, and how star-delta distribution splits voltage.',
    answer:
      'the electrical grid runs on balanced three-phase AC because stepping voltage up to 110–765 kV slashes $I^2R$ line heating quadratically, three phases $120^\\circ$ apart sum to zero in a balanced neutral wire while delivering silky-smooth constant power, and neighborhood star ($Y$) transformers provide both high line voltage for equipment and safe single-phase voltage to neutral for homes.',
    body: String.raw`<h2>1. why transmit at dangerously high voltage first?</h2>
<p>Delivering $100\text{ MW}$ across $200\text{ km}$ of wire at $230\text{ V}$ would demand over $430,000\text{ A}$—melting cables thicker than tree trunks. Because power equals $P = \sqrt{3}V_L I_L \cos\varphi$, multiplying voltage by $1000\times$ (say $230\text{ V} \to 230\text{ kV}$) cuts current by $1000\times$ and slashes $I^2 R$ heat loss by <b>one million times</b>.</p>
<div class="formula">\text{Generation (11–25 kV)} \xrightarrow{\text{step up}} \text{HV Grid (115–765 kV)} \xrightarrow{\text{substation}} \text{Distribution (11–33 kV)} \xrightarrow{\text{pole/pad tx}} \text{Home (120/230 V)}</div>

<h2>2. why three phases instead of one or two?</h2>
<p>Sending three identical sine waves staggered by $120^\circ$ ($\frac{2\pi}{3}$ radians) solves three engineering headaches at once:</p>
<ul>
<li><b>Zero neutral waste:</b> at every single instant in a balanced 3-phase load, $\sin(\theta) + \sin(\theta - 120^\circ) + \sin(\theta + 120^\circ) = 0$. The three phases act as each other's return wire, carrying $73\%$ more power with only $3$ wires instead of $6$.</li>
<li><b>Constant instantaneous power:</b> single-phase power pulses to zero twice every cycle; 3-phase total power stays rock steady, keeping factory motors vibration-free.</li>
<li><b>Dual voltage levels in Star ($Y$):</b> neighborhood transformers wind secondary coils in a Y-shape grounded at center neutral $N$. Measuring line-to-neutral gives $230\text{ V}$ (for lights/outlets), while across any two phases gives $\sqrt{3}\times 230 \approx 400\text{ V}$ for elevators and HVAC.</li>
</ul>

<h2>3. real-time grid frequency balancing</h2>
<p>Unlike water pipes, an AC grid stores almost zero energy in mid-air: total turbine torque must match total nationwide customer load second by second. If demand suddenly jumps, generators slow down slightly (dropping grid frequency from $60.00\text{ Hz}$ to $59.95\text{ Hz}$), signaling automatic governor valves and grid batteries to inject power within milliseconds.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$P_{3\phi}$ (balanced three-phase active power):</b> total useful power delivered across all three phases simultaneously ($\text{W}$).</li>
<li><b>$\sqrt{3}$ (three-phase geometric factor):</b> $\approx 1.732$, arising from adding two $120^\circ$-separated phase voltages ($2\cos 30^\circ$) to get line-to-line voltage $V_L = \sqrt{3}V_{\text{phase}}$.</li>
<li><b>$V_L, I_L$ (line voltage &amp; line current):</b> RMS voltage measured between any two phase conductors ($\text{V}$) and current flowing down each conductor ($\text{A}$).</li>
<li><b>$\cos\varphi$ (load power factor):</b> fraction of apparent power doing real mechanical/thermal work ($0 \le \cos\varphi \le 1$).</li>
<li><b>$P_{\text{line loss}} = 3 I_{\text{line}}^2 R_{\text{wire}}$ (wire heat waste):</b> total $I^2R$ loss summed over the 3 transmission wires; scaling $V_L$ up cuts $I_{\text{line}}$ proportionally and drops losses as $1/V_L^2$.</li>
</ul>`,
    learn: [
      'AC three-phase power, transformers, and transmission lines',
      'How transformers step AC voltage up and down',
      'How circuit breakers, fuses, ELCBs, and earthing keep you safe',
    ],
    categoryLabels: ['electrics', 'motors, grids & safety'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-breakers-earthing-work',
    title: 'How circuit breakers, fuses, ELCBs, and earthing keep you safe',
    formula: 'V_{\\text{touch}} = I_{\\text{fault}} R_{\\text{earth}},\\qquad \\Delta I_{\\text{ELCB}} = |I_{\\text{phase}} - I_{\\text{neutral}}| \\ge 30\\text{ mA}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how circuit breakers work',
      'how earthing works',
      'mcb',
      'elcb',
      'rccb',
      'gfci',
      'fuse',
      'grounding',
    ],
    short:
      'Two trips inside every MCB (slow heat strip + fast magnet), how ELCB/RCCB detects tiny body-shock leakage currents in milliseconds, and why earthing clears live metal faults.',
    answer:
      'electrical protection combines two layers: overcurrent devices (fuses and MCBs using a bending bimetallic strip for slow overloads plus an electromagnetic coil for instant short-circuit trips) stop wires from catching fire, while earthing and ELCB/RCCB ground-fault breakers sense tiny >30 mA phase-neutral imbalances and shut power off before lethal shock.',
    body: String.raw`<h2>1. fuses vs MCBs: stopping overloaded and shorted wires</h2>
<p>Wall outlets carry enough current capacity to vaporize thin extension cords or start behind-wall fires during short circuits. Protection sits upstream at the breaker panel:</p>
<ul>
<li><b>Fuse / SFU:</b> a calibrated metal strip chosen to melt cleanly at a specific $I^2 t$ thermal threshold, snapping the circuit open once (sacrificial).</li>
<li><b>MCB (Miniature Circuit Breaker):</b> resettable dual-mechanism switch. Slight sustained overloads ($1.3\times$ rated current) slowly warm a <b>bimetallic strip</b> that bends and unlatches the breaker before wire insulation softens. Dead short circuits ($5\times\text{–}10\times$ rating) slam a <b>magnetic solenoid plunger</b> to trip the contacts in under $5\text{ milliseconds}$, shooting any arc into metal arc-chute plates to extinguish it safely.</li>
</ul>

<h2>2. how ELCB / RCCB / GFCI prevents electrocution</h2>
<p>An ordinary 20 A breaker will <i>not</i> trip if $50\text{ mA}$ flows through a person to wet floor—yet $30\text{–}100\text{ mA}$ across the chest can trigger fatal ventricular fibrillation! Enter the residual-current breaker (RCCB / GFCI):</p>
<p>Both live (phase) and return (neutral) wires pass together through a small toroidal sensing core. Normally $I_{\text{phase}} = I_{\text{neutral}}$ identically, so their magnetic fields cancel to zero. The instant even $30\text{ mA}$ leaks elsewhere (faulty toaster chassis or human touch to ground), net flux imbalance induces a signal in the sense winding that snaps power off in $\sim 20\text{–}30\text{ ms}$.</p>

<h2>3. why earthing (grounding) is non-negotiable</h2>
<p>Suppose a loose live wire touches a washing machine's steel cabinet. Without an earth wire, the machine sits quietly energized at $120\text{ V}$ or $230\text{ V}$ waiting for someone to touch it. With low-resistance <b>pipe or plate earthing</b> ($R_e &lt; 1\text{–}2\;\Omega$ to damp soil), fault current blasts straight down the green/yellow earth conductor, instantly tripping the MCB and clamping chassis touch voltage near zero.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$V_{\text{touch}}$ (accessible chassis touch voltage):</b> voltage between grounded metal appliance casing and the floor ($\text{V}$), kept safe ($&lt; 25\text{–}50\text{ V}$) by low $R_{\text{earth}}$.</li>
<li><b>$I_{\text{fault}}, R_{\text{earth}}$ (fault current &amp; earth resistance):</b> short-circuit current flowing to ground ($\text{A}$) through soil/electrode resistance ($\Omega$).</li>
<li><b>$\Delta I_{\text{ELCB}} = |I_{\text{phase}} - I_{\text{neutral}}|$ (residual leakage current):</b> difference between outgoing live current and returning neutral current sensed by the toroidal core.</li>
<li><b>$30\text{ mA}$ (human-safety trip threshold):</b> $0.03\text{ A}$ differential cutoff designed to trip before lethal cardiac fibrillation occurs.</li>
<li><b>$I^2 t$ (fuse thermal energy integral):</b> melting energy threshold determining how quickly a sacrificial fuse element vaporizes cleanly.</li>
</ul>`,
    learn: [
      'Electrical installations: LT switchgear, earthing, kWh billing, and battery backup',
      'How three-phase power grids and substations work',
      'How inductors and electromagnets work',
    ],
    categoryLabels: ['electrics', 'motors, grids & safety'],
    isOfficial: true,
  },
  {
    id: 'electrics-how-inverters-ups-work',
    title: 'How inverters, chargers, and battery backup (UPS) systems work',
    formula: 'C_{\\text{Ah}} = \\frac{P_{\\text{load}}\\, t_{\\text{hrs}}}{V_{\\text{DC}}\\, \\eta_{\\text{inv}}\\, \\text{DoD}},\\qquad V_{\\text{sine,rms}} = \\frac{m_a V_{\\text{DC}}}{\\sqrt{2}}',
    category: ['electrics', 'physics'],
    keywords: [
      'electrics',
      'how inverters work',
      'how ups works',
      'pwm inverter',
      'pure sine wave',
      'h bridge',
      'battery backup',
      'solar inverter',
    ],
    short:
      'Turning low-voltage battery DC back into 50/60 Hz household AC using H-bridge MOSFETs, high-frequency PWM pure-sine synthesis, CC-CV charging, and UPS failover topologies.',
    answer:
      'an inverter recreates 120 V or 230 V alternating current from a DC battery by toggling four MOSFET/IGBT switches in an H-bridge thousands of times per second using sinusoidal pulse-width modulation (SPWM), smoothing the pulses through an LC filter and step-up transformer into a clean sine wave, while a UPS pairs this with fast transfer switches and multi-stage battery chargers.',
    body: String.raw`<h2>1. flipping DC into AC: the H-bridge and SPWM</h2>
<p>Batteries output flat one-way DC ($12\text{ V}, 24\text{ V}, 48\text{ V}$, or $400\text{ V}$ in EVs), while home appliances and AC motors expect smoothly reversing $50/60\text{ Hz}$ sine waves. Four high-speed semiconductor switches (MOSFETs or IGBTs) arranged in an <b>H-bridge</b> alternate which diagonal pair connects the load across the DC rail, reversing polarity every half-cycle.</p>
<p>Instead of outputting a harsh square wave (which makes ceiling fans buzz and overheat), modern <b>pure sine wave inverters</b> switch at $20\text{–}50\text{ kHz}$ using <b>Sinusoidal Pulse-Width Modulation (SPWM)</b>: narrow pulses near zero crossings, wide pulses near wave peaks. Passing those crisp digital pulses through an inductor-capacitor ($LC$) low-pass filter leaves behind a pure, low-distortion sine wave.</p>

<h2>2. smart CC-CV battery charging</h2>
<p>When grid power returns, the bidirectional bridge or dedicated charger switches roles to refill the bank safely in stages:</p>
<ul>
<li><b>Bulk (Constant Current):</b> pushes steady rated charging current until cell voltage climbs safely.</li>
<li><b>Absorption (Constant Voltage):</b> holds fixed voltage cap while current tapers down naturally, avoiding gas evolution or lithium plating.</li>
<li><b>Float / trickle:</b> holds standby charge gently to offset self-discharge without cooking electrolyte.</li>
</ul>

<h2>3. standby vs online double-conversion UPS</h2>
<p>A home <b>offline/standby UPS</b> passes wall mains directly to your PC and flips to battery inverter in $4\text{–}10\text{ ms}$ during blackouts (masked by your PC power supply's reservoir capacitors). Critical server racks and hospital life-support use an <b>online double-conversion UPS</b>: incoming AC continuously rectifies to DC to charge the battery bank while the inverter runs nonstop from that DC bus—giving literally <b>0 ms</b> switchover time and complete immunity from brownouts or surges.</p>
<h2>bare components breakdown</h2>
<ul>
<li><b>$C_{\text{Ah}}$ (required battery bank capacity):</b> minimum amp-hour rating needed to sustain the backup load ($\text{Ah}$).</li>
<li><b>$P_{\text{load}}, t_{\text{hrs}}$ (load &amp; runtime):</b> total connected appliance wattage ($\text{W}$) multiplied by desired backup hours ($\text{h}$) giving required watt-hours.</li>
<li><b>$V_{\text{DC}}$ (battery bus voltage):</b> nominal DC pack voltage feeding the H-bridge ($12\text{ V}, 24\text{ V}, 48\text{ V}$, etc.).</li>
<li><b>$\eta_{\text{inv}}$ (inverter conversion efficiency):</b> fraction of DC power surviving switching and transformer losses (typically $0.85\text{–}0.95$).</li>
<li><b>$\text{DoD}$ (Depth of Discharge):</b> usable fraction of total battery charge allowed before cutoff ($\sim 0.5$ lead-acid, $0.8\text{–}0.9$ $\text{LiFePO}_4$).</li>
<li><b>$V_{\text{sine,rms}}, m_a$ (SPWM amplitude modulation index):</b> ratio $m_a \in (0,1]$ scaling synthesized RMS sine output voltage from the DC link voltage via $m_a V_{\text{DC}}/\sqrt{2}$.</li>
</ul>`,
    learn: [
      'How batteries, cells, and DC power supplies work',
      'How transistors (BJT and MOSFET) amplify and switch',
      'Electrical installations: LT switchgear, earthing, kWh billing, and battery backup',
    ],
    categoryLabels: ['electrics', 'motors, grids & safety'],
    isOfficial: true,
  },
];
