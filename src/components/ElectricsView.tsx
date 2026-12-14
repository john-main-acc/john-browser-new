import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BatteryCharging,
  Cpu,
  Gauge,
  Pause,
  Play,
  RotateCw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { subjectInfo } from '../../shared/knowledge';
import type { PageRecord } from '../../shared/types';
import { useLanguage } from '../utils/i18n';
import { LatexMath, LatexText } from './Latex';

type ElectricsModule = 'dc' | 'ac' | 'transformer' | 'machines' | 'installations';

interface ElectricsViewProps {
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}

const MODULE_LIST: {
  id: ElectricsModule;
  code: string;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'dc',
    code: '01',
    label: 'dc circuits & magnetics',
    subtitle: 'kcl/kvl networks, thévenin max power transfer, and coupled inductance',
  },
  {
    id: 'ac',
    code: '02',
    label: 'ac & 3-phase systems',
    subtitle: 'rlc phasors, resonance sweep, power triangle, and star/delta grids',
  },
  {
    id: 'transformer',
    code: '03',
    label: 'transformers',
    subtitle: '4.44 f n Φm emf law, core/copper losses, and load efficiency curves',
  },
  {
    id: 'machines',
    code: '04',
    label: 'electrical machines',
    subtitle: 'dc motors & generators alongside 3-phase rotating magnetic field induction',
  },
  {
    id: 'installations',
    code: '05',
    label: 'installations & safety',
    subtitle: 'lt switchgear (sfu/mcb/mccb/elcb), earthing, kwh bills, and ah backup',
  },
];

function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '—';
  return Math.abs(n) >= 10000 || (Math.abs(n) > 0 && Math.abs(n) < 0.001)
    ? n.toExponential(2)
    : Number(n.toFixed(digits)).toString();
}

export function ElectricsView({ pages, onNavigate }: ElectricsViewProps) {
  const { t } = useLanguage();
  const [activeMod, setActiveMod] = useState<ElectricsModule>('dc');
  const [articleFilter, setArticleFilter] = useState('');

  const electricsArticles = useMemo(
    () => pages.filter((a) => a.category.includes('electrics') && !a.id.startsWith('element-')),
    [pages]
  );
  const normalizedFilter = articleFilter.trim().toLowerCase();
  const visibleArticles = useMemo(
    () =>
      normalizedFilter
        ? electricsArticles.filter((a) =>
            `${a.title} ${a.short} ${a.keywords.join(' ')} ${(a.categoryLabels || []).join(' ')}`
              .toLowerCase()
              .includes(normalizedFilter)
          )
        : electricsArticles,
    [electricsArticles, normalizedFilter]
  );
  const electricsSections = subjectInfo.electrics?.sections ?? [];

  // =========================================================================
  // MODULE 1: DC CIRCUITS & ELECTROMAGNETISM
  // =========================================================================
  const [dcMode, setDcMode] = useState<'divider' | 'thevenin' | 'coupled'>('divider');
  const [vs, setVs] = useState(24);
  const [r1, setR1] = useState(12);
  const [r2, setR2] = useState(18);
  const [rLoad, setRLoad] = useState(15);

  const [coilL1, setCoilL1] = useState(120); // mH
  const [coilL2, setCoilL2] = useState(80); // mH
  const [couplingK, setCouplingK] = useState(0.75);
  const [diDt, setDiDt] = useState(40); // A/s
  const [coilI1, setCoilI1] = useState(3.5); // A

  const dcSim = useMemo(() => {
    const parallelR = (r2 * rLoad) / Math.max(0.001, r2 + rLoad);
    const reqTotal = r1 + parallelR;
    const iSource = vs / reqTotal;
    const vNode = vs - iSource * r1;
    const iR2 = vNode / Math.max(0.001, r2);
    const iLoad = vNode / Math.max(0.001, rLoad);
    const pLoad = iLoad * iLoad * rLoad;
    const pSource = vs * iSource;
    const efficiency = pSource > 0 ? (pLoad / pSource) * 100 : 0;

    // Thevenin equivalent seen by R_L
    const vTh = vs * (r2 / Math.max(0.001, r1 + r2));
    const rTh = (r1 * r2) / Math.max(0.001, r1 + r2);
    const iThLoad = vTh / (rTh + rLoad);
    const pThLoad = iThLoad * iThLoad * rLoad;
    const pThMax = (vTh * vTh) / Math.max(0.001, 4 * rTh);

    // Coupled coils
    const l1H = coilL1 / 1000;
    const l2H = coilL2 / 1000;
    const mutualM = couplingK * Math.sqrt(l1H * l2H);
    const emfInduced = mutualM * diDt;
    const magEnergy = 0.5 * l1H * coilI1 * coilI1;

    return {
      reqTotal,
      iSource,
      vNode,
      iR2,
      iLoad,
      pLoad,
      pSource,
      efficiency,
      vTh,
      rTh,
      pThLoad,
      pThMax,
      mutualM,
      emfInduced,
      magEnergy,
    };
  }, [vs, r1, r2, rLoad, coilL1, coilL2, couplingK, diDt, coilI1]);

  // =========================================================================
  // MODULE 2: AC CIRCUITS & 3-PHASE SYSTEMS
  // =========================================================================
  const [acMode, setAcMode] = useState<'single' | 'three-phase'>('single');
  const [acVrms, setAcVrms] = useState(230);
  const [acFreq, setAcFreq] = useState(50);
  const [acR, setAcR] = useState(30);
  const [acL, setAcL] = useState(140); // mH
  const [acC, setAcC] = useState(65); // uF

  const [threePhaseConn, setThreePhaseConn] = useState<'star' | 'delta'>('star');
  const [tpLineV, setTpLineV] = useState(400);
  const [tpPhaseZ, setTpPhaseZ] = useState(25);
  const [tpAngleDeg, setTpAngleDeg] = useState(28);

  const acSim = useMemo(() => {
    const omega = 2 * Math.PI * acFreq;
    const lH = acL / 1000;
    const cF = acC * 1e-6;
    const xl = omega * lH;
    const xc = 1 / Math.max(1e-9, omega * cF);
    const xNet = xl - xc;
    const zMag = Math.hypot(acR, xNet);
    const phiRad = Math.atan2(xNet, acR);
    const phiDeg = (phiRad * 180) / Math.PI;
    const iRms = acVrms / Math.max(0.01, zMag);
    const vr = iRms * acR;
    const vl = iRms * xl;
    const vc = iRms * xc;
    const pf = Math.cos(phiRad);
    const sVA = acVrms * iRms;
    const pW = sVA * pf;
    const qVar = sVA * Math.sin(phiRad);
    const f0 = 1 / (2 * Math.PI * Math.sqrt(Math.max(1e-12, lH * cF)));
    const qFactor = (1 / Math.max(0.01, acR)) * Math.sqrt(lH / Math.max(1e-12, cF));

    // Three phase
    const sqrt3 = Math.sqrt(3);
    const vPhase = threePhaseConn === 'star' ? tpLineV / sqrt3 : tpLineV;
    const iPhase = vPhase / Math.max(0.1, tpPhaseZ);
    const iLine = threePhaseConn === 'star' ? iPhase : sqrt3 * iPhase;
    const tpRad = (tpAngleDeg * Math.PI) / 180;
    const tpPf = Math.cos(tpRad);
    const tpS = sqrt3 * tpLineV * iLine;
    const tpP = tpS * tpPf;
    const tpQ = tpS * Math.sin(tpRad);

    return {
      xl,
      xc,
      xNet,
      zMag,
      phiDeg,
      phiRad,
      iRms,
      vr,
      vl,
      vc,
      pf,
      sVA,
      pW,
      qVar,
      f0,
      qFactor,
      vPhase,
      iPhase,
      iLine,
      tpPf,
      tpS,
      tpP,
      tpQ,
    };
  }, [acVrms, acFreq, acR, acL, acC, threePhaseConn, tpLineV, tpPhaseZ, tpAngleDeg]);

  // =========================================================================
  // MODULE 3: SINGLE-PHASE TRANSFORMERS
  // =========================================================================
  const [txV1, setTxV1] = useState(240);
  const [txFreq, setTxFreq] = useState(50);
  const [txN1, setTxN1] = useState(480);
  const [txN2, setTxN2] = useState(120);
  const [txKva, setTxKva] = useState(10);
  const [txLoadX, setTxLoadX] = useState(0.75);
  const [txPf, setTxPf] = useState(0.85);
  const [txCoreLoss, setTxCoreLoss] = useState(140);
  const [txCopperFl, setTxCopperFl] = useState(260);

  const txSim = useMemo(() => {
    const phiMaxMwb = (txV1 / Math.max(1, 4.44 * txFreq * txN1)) * 1000;
    const turnsRatio = txN1 / Math.max(1, txN2);
    const v2 = txV1 * (txN2 / Math.max(1, txN1));
    const sRatedVA = txKva * 1000;
    const pOutW = txLoadX * sRatedVA * txPf;
    const pCuNow = txLoadX * txLoadX * txCopperFl;
    const totalLoss = txCoreLoss + pCuNow;
    const eta = pOutW > 0 ? (pOutW / (pOutW + totalLoss)) * 100 : 0;
    const xOpt = Math.sqrt(txCoreLoss / Math.max(1, txCopperFl));
    const pOutOpt = xOpt * sRatedVA * txPf;
    const etaMax = (pOutOpt / (pOutOpt + 2 * txCoreLoss)) * 100;
    const i1Full = sRatedVA / Math.max(1, txV1);
    const i2Full = sRatedVA / Math.max(0.1, v2);

    return {
      phiMaxMwb,
      turnsRatio,
      v2,
      pOutW,
      pCuNow,
      totalLoss,
      eta,
      xOpt,
      etaMax,
      i1Full,
      i2Full,
    };
  }, [txV1, txFreq, txN1, txN2, txKva, txLoadX, txPf, txCoreLoss, txCopperFl]);

  // =========================================================================
  // MODULE 4: ELECTRICAL MACHINES (DC & 3-PHASE INDUCTION)
  // =========================================================================
  const [machMode, setMachMode] = useState<'dc' | 'induction'>('induction');
  const [dcMachineRole, setDcMachineRole] = useState<'motor' | 'generator'>('motor');
  const [dcVt, setDcVt] = useState(220);
  const [dcRa, setDcRa] = useState(0.45);
  const [dcFluxPct, setDcFluxPct] = useState(100);
  const [dcIa, setDcIa] = useState(22);

  const [indFreq, setIndFreq] = useState(50);
  const [indPoles, setIndPoles] = useState<2 | 4 | 6 | 8>(4);
  const [indSlipPct, setIndSlipPct] = useState(4);
  const [rmfRunning, setRmfRunning] = useState(true);
  const [rmfAngle, setRmfAngle] = useState(0);
  const [rotorAngle, setRotorAngle] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeMod !== 'machines' || machMode !== 'induction' || !rmfRunning) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const syncVisDegPerSec = (120 * indFreq) / indPoles * 0.14;
      const s = indSlipPct / 100;
      setRmfAngle((a) => (a + syncVisDegPerSec * dt) % 360);
      setRotorAngle((a) => (a + syncVisDegPerSec * (1 - s) * dt) % 360);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [activeMod, machMode, rmfRunning, indFreq, indPoles, indSlipPct]);

  const machSim = useMemo(() => {
    // DC machine
    const kPhi = (dcFluxPct / 100) * 1.15; // V*s/rad equivalent constant
    const emf = dcMachineRole === 'motor' ? Math.max(0, dcVt - dcIa * dcRa) : dcVt + dcIa * dcRa;
    const omegaMech = emf / Math.max(0.1, kPhi);
    const rpmDc = (omegaMech * 60) / (2 * Math.PI);
    const torqueDc = kPhi * dcIa;
    const pElec = dcVt * dcIa;
    const pMech = emf * dcIa;
    const effDc =
      dcMachineRole === 'motor'
        ? pElec > 0
          ? (pMech / pElec) * 100
          : 0
        : pMech > 0
          ? (pElec / pMech) * 100
          : 0;

    // 3-phase induction motor
    const ns = (120 * indFreq) / indPoles;
    const s = indSlipPct / 100;
    const nr = ns * (1 - s);
    const fr = s * indFreq;
    // Normalized Kloss-like torque curve for T_max=1 at s_max=0.18
    const sMax = 0.18;
    const relTorque = (2 * (s / sMax)) / (1 + (s / sMax) * (s / sMax)) || 0;

    return {
      emf,
      rpmDc,
      torqueDc,
      pElec,
      pMech,
      effDc,
      ns,
      nr,
      fr,
      relTorque,
      sMax,
    };
  }, [dcMachineRole, dcVt, dcRa, dcFluxPct, dcIa, indFreq, indPoles, indSlipPct]);

  // =========================================================================
  // MODULE 5: ELECTRICAL INSTALLATIONS, SWITCHGEAR & ENERGY
  // =========================================================================
  const [breakerType, setBreakerType] = useState<'SFU' | 'MCB' | 'MCCB' | 'ELCB'>('MCB');
  const [gridVolt, setGridVolt] = useState(230);
  const [breakerRatingA, setBreakerRatingA] = useState(16);
  const [earthLeakMa, setEarthLeakMa] = useState(4);
  const [earthOhms, setEarthOhms] = useState(2.2);
  const [tariff, setTariff] = useState(0.16);
  const [battVolt, setBattVolt] = useState<12 | 24 | 48>(24);
  const [backupHrs, setBackupHrs] = useState(4);
  const [loads, setLoads] = useState([
    { id: 'lights', name: 'led lighting bank', watts: 90, hrs: 6, on: true },
    { id: 'desk', name: 'workstation & router', watts: 260, hrs: 8, on: true },
    { id: 'ac', name: 'inverter split ac', watts: 1450, hrs: 5, on: true },
    { id: 'kettle', name: 'induction cooker', watts: 2100, hrs: 1.5, on: false },
    { id: 'heater', name: 'storage water heater', watts: 2000, hrs: 1, on: false },
  ]);

  const toggleLoad = (id: string) => {
    setLoads((prev) => prev.map((l) => (l.id === id ? { ...l, on: !l.on } : l)));
  };

  const instSim = useMemo(() => {
    const activeWatts = loads.reduce((sum, l) => (l.on ? sum + l.watts : sum), 0);
    const lineCurrent = activeWatts / Math.max(1, gridVolt * 0.92);
    const touchVoltage = (earthLeakMa / 1000) * earthOhms;
    const overCurrentTripped = lineCurrent > breakerRatingA;
    const earthFaultTripped = breakerType === 'ELCB' && earthLeakMa >= 30;
    const tripped = overCurrentTripped || earthFaultTripped;
    const dailyKwh = loads.reduce((sum, l) => (l.on ? sum + (l.watts * l.hrs) / 1000 : sum), 0);
    const monthlyKwh = dailyKwh * 30;
    const monthlyBill = monthlyKwh * tariff;
    const batteryAh = (activeWatts * backupHrs) / (battVolt * 0.88 * 0.8);

    return {
      activeWatts,
      lineCurrent,
      touchVoltage,
      overCurrentTripped,
      earthFaultTripped,
      tripped,
      dailyKwh,
      monthlyKwh,
      monthlyBill,
      batteryAh,
    };
  }, [loads, gridVolt, breakerRatingA, breakerType, earthLeakMa, earthOhms, tariff, backupHrs, battVolt]);

  const currentMeta = MODULE_LIST.find((m) => m.id === activeMod)!;

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <Zap size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('electrics.eyebrow')}</p>
            <h1 className="page-title">{t('electrics.title')}</h1>
            <p className="page-subtitle">
              {t('electrics.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Module Switcher Deck */}
      <div className="electrics-mod-strip" role="tablist" aria-label="electrical engineering modules">
        {MODULE_LIST.map((mod) => (
          <button
            key={mod.id}
            type="button"
            role="tab"
            aria-selected={activeMod === mod.id}
            className={`electrics-mod-tab ${activeMod === mod.id ? 'is-active' : ''}`}
            onClick={() => setActiveMod(mod.id)}
          >
            <span className="electrics-mod-code">{mod.code}</span>
            <span className="electrics-mod-name">{mod.label}</span>
          </button>
        ))}
      </div>

      {/* Dark Workbench Telemetry Header */}
      <div className="electrics-banner">
        <div>
          <span className="electrics-banner-kicker">module {currentMeta.code}</span>
          <h2>{currentMeta.label}</h2>
          <p>{currentMeta.subtitle}</p>
        </div>
        <div className="electrics-banner-actions">
          {activeMod === 'dc' && (
            <>
              <button
                type="button"
                className="electrics-ref-btn"
                onClick={() =>
                  onNavigate('article', 'How voltage, current, and resistance work (the complete circuit)', 'electrics-how-circuits-work')
                }
              >
                <span>how circuits work</span>
                <ArrowUpRight size={15} />
              </button>
              <button
                type="button"
                className="electrics-ref-btn"
                onClick={() =>
                  onNavigate('article', 'Fundamental circuit laws: Ohm, KVL, KCL, and power', 'ee-circuits-ohms-kirchhoff')
                }
              >
                <span>ohm &amp; kirchhoff notes</span>
                <ArrowUpRight size={15} />
              </button>
              <button
                type="button"
                className="electrics-ref-btn"
                onClick={() =>
                  onNavigate('article', "Faraday's law of induction and Lenz's law", 'faradays-law-induction')
                }
              >
                <span>faraday &amp; lenz notes</span>
                <ArrowUpRight size={15} />
              </button>
            </>
          )}
          {activeMod === 'ac' && (
            <>
              <button
                type="button"
                className="electrics-ref-btn"
                onClick={() =>
                  onNavigate('article', 'Reactive components, impedance, and RLC resonance', 'ee-capacitors-inductors-rlc')
                }
              >
                <span>rlc impedance notes</span>
                <ArrowUpRight size={15} />
              </button>
              <button
                type="button"
                className="electrics-ref-btn"
                onClick={() =>
                  onNavigate('article', 'AC three-phase power, transformers, and transmission lines', 'ee-three-phase-transformers')
                }
              >
                <span>3-phase grid notes</span>
                <ArrowUpRight size={15} />
              </button>
            </>
          )}
          {activeMod === 'transformer' && (
            <button
              type="button"
              className="electrics-ref-btn"
              onClick={() =>
                onNavigate(
                  'article',
                  'Single-phase transformers: EMF equation, losses, and efficiency',
                  'ee-transformers-emf-losses'
                )
              }
            >
              <span>transformer notes</span>
              <ArrowUpRight size={15} />
            </button>
          )}
          {activeMod === 'machines' && (
            <button
              type="button"
              className="electrics-ref-btn"
              onClick={() =>
                onNavigate(
                  'article',
                  'Electrical machines: DC generators, DC motors, and 3-phase induction RMF',
                  'ee-machines-dc-induction'
                )
              }
            >
              <span>dc &amp; induction notes</span>
              <ArrowUpRight size={15} />
            </button>
          )}
          {activeMod === 'installations' && (
            <button
              type="button"
              className="electrics-ref-btn"
              onClick={() =>
                onNavigate(
                  'article',
                  'Electrical installations: LT switchgear, earthing, kWh billing, and battery backup',
                  'ee-installations-switchgear-earthing'
                )
              }
            >
              <span>switchgear &amp; earthing notes</span>
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULE 1: DC CIRCUITS & ELECTROMAGNETISM                            */}
      {/* =================================================================== */}
      {activeMod === 'dc' && (
        <div className="electrics-grid">
          <div className="panel electrics-controls">
            <div className="tools-row" style={{ marginTop: 0, marginBottom: 14 }}>
              {(
                [
                  ['divider', 'kcl / kvl bridge'],
                  ['thevenin', 'thévenin & max power'],
                  ['coupled', 'faraday coupled coils'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`secondary-button ${dcMode === id ? 'active-lime' : ''}`}
                  onClick={() => setDcMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {dcMode !== 'coupled' ? (
              <div className="electrics-slider-stack">
                <label className="electrics-slider-row">
                  <span>
                    source voltage <b>Vs</b>
                  </span>
                  <strong className="mono-num">{vs} V</strong>
                  <input type="range" min={5} max={60} step={1} value={vs} onChange={(e) => setVs(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    series resistor <b>R1</b>
                  </span>
                  <strong className="mono-num">{r1} Ω</strong>
                  <input type="range" min={1} max={60} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    shunt resistor <b>R2</b>
                  </span>
                  <strong className="mono-num">{r2} Ω</strong>
                  <input type="range" min={2} max={80} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    load resistor <b>RL</b>
                  </span>
                  <strong className="mono-num">{rLoad} Ω</strong>
                  <input
                    type="range"
                    min={1}
                    max={60}
                    step={0.5}
                    value={rLoad}
                    onChange={(e) => setRLoad(Number(e.target.value))}
                  />
                </label>
                {dcMode === 'thevenin' && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setRLoad(Number(dcSim.rTh.toFixed(1)))}
                  >
                    match RL = Rth ({fmt(dcSim.rTh, 2)} Ω) for max power
                  </button>
                )}
              </div>
            ) : (
              <div className="electrics-slider-stack">
                <label className="electrics-slider-row">
                  <span>
                    primary inductance <b>L1</b>
                  </span>
                  <strong className="mono-num">{coilL1} mH</strong>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={5}
                    value={coilL1}
                    onChange={(e) => setCoilL1(Number(e.target.value))}
                  />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    secondary inductance <b>L2</b>
                  </span>
                  <strong className="mono-num">{coilL2} mH</strong>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={5}
                    value={coilL2}
                    onChange={(e) => setCoilL2(Number(e.target.value))}
                  />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    coupling factor <b>k</b>
                  </span>
                  <strong className="mono-num">{couplingK.toFixed(2)}</strong>
                  <input
                    type="range"
                    min={0.05}
                    max={0.99}
                    step={0.01}
                    value={couplingK}
                    onChange={(e) => setCouplingK(Number(e.target.value))}
                  />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    current slew <b>dI1/dt</b>
                  </span>
                  <strong className="mono-num">{diDt} A/s</strong>
                  <input type="range" min={5} max={150} step={1} value={diDt} onChange={(e) => setDiDt(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>
                    coil current <b>I1</b>
                  </span>
                  <strong className="mono-num">{coilI1} A</strong>
                  <input
                    type="range"
                    min={0.5}
                    max={12}
                    step={0.5}
                    value={coilI1}
                    onChange={(e) => setCoilI1(Number(e.target.value))}
                  />
                </label>
              </div>
            )}

            <div className="calc-latex-card" style={{ marginTop: 16 }}>
              <span className="field-label">governing equations</span>
              {dcMode === 'divider' && (
                <LatexMath tex="V_A = V_s - I_s R_1,\qquad I_s = I_{R2} + I_L,\qquad R_{\text{eq}} = R_1 + \frac{R_2 R_L}{R_2 + R_L}" displayMode />
              )}
              {dcMode === 'thevenin' && (
                <LatexMath tex="V_{\text{th}} = V_s\frac{R_2}{R_1+R_2},\qquad R_{\text{th}} = R_1 \parallel R_2,\qquad P_{\max} = \frac{V_{\text{th}}^2}{4R_{\text{th}}}" displayMode />
              )}
              {dcMode === 'coupled' && (
                <LatexMath tex="M = k\sqrt{L_1 L_2},\qquad |e_2| = M\left|\frac{dI_1}{dt}\right|,\qquad W_1 = \frac{1}{2}L_1 I_1^2" displayMode />
              )}
            </div>
          </div>

          <div className="panel electrics-stage">
            <div className="electrics-readout-grid">
              {dcMode !== 'coupled' ? (
                <>
                  <div className="electrics-stat">
                    <span>node voltage Va</span>
                    <strong className="mono-num">{fmt(dcSim.vNode, 2)} V</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>source / load current</span>
                    <strong className="mono-num">
                      {fmt(dcSim.iSource, 2)} / {fmt(dcSim.iLoad, 2)} A
                    </strong>
                  </div>
                  <div className="electrics-stat">
                    <span>thévenin (Vth, Rth)</span>
                    <strong className="mono-num">
                      {fmt(dcSim.vTh, 2)} V · {fmt(dcSim.rTh, 2)} Ω
                    </strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>load power PL</span>
                    <strong className="mono-num">{fmt(dcSim.pLoad, 2)} W</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="electrics-stat">
                    <span>mutual inductance M</span>
                    <strong className="mono-num">{fmt(dcSim.mutualM * 1000, 2)} mH</strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>induced emf |e2|</span>
                    <strong className="mono-num">{fmt(dcSim.emfInduced, 3)} V</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>stored energy W1</span>
                    <strong className="mono-num">{fmt(dcSim.magEnergy, 3)} J</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>flux linkage ratio</span>
                    <strong className="mono-num">{Math.round(couplingK * 100)}%</strong>
                  </div>
                </>
              )}
            </div>

            <div className="electrics-canvas-box">
              {dcMode === 'divider' && (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="series-parallel dc circuit schematic">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  {/* Outer loop */}
                  <polyline points="80,180 80,55 440,55 440,180 80,180" fill="none" stroke="#859a6a" strokeWidth="2.4" />
                  {/* R2 vertical branch */}
                  <line x1="275" y1="55" x2="275" y2="180" stroke="#859a6a" strokeWidth="2.4" />
                  {/* Source circle */}
                  <circle cx="80" cy="118" r="24" fill="#273125" stroke="#c6ff35" strokeWidth="2.5" />
                  <text x="80" y="114" textAnchor="middle" fill="#f1f6e7" fontSize="11" fontWeight="700">+{vs}V</text>
                  <text x="80" y="129" textAnchor="middle" fill="#b4c49f" fontSize="10">DC</text>
                  {/* R1 */}
                  <rect x="145" y="42" width="70" height="26" rx="5" fill="#2c372a" stroke="#b6dc64" strokeWidth="2" />
                  <text x="180" y="59" textAnchor="middle" fill="#edf4df" fontSize="12" fontWeight="700">R1 {r1}Ω</text>
                  {/* R2 */}
                  <rect x="242" y="96" width="66" height="44" rx="5" fill="#2c372a" stroke="#98b772" strokeWidth="2" />
                  <text x="275" y="115" textAnchor="middle" fill="#edf4df" fontSize="11" fontWeight="700">R2</text>
                  <text x="275" y="130" textAnchor="middle" fill="#c6ff35" fontSize="11">{r2}Ω</text>
                  {/* RL */}
                  <rect x="407" y="96" width="66" height="44" rx="5" fill="#2f3f26" stroke="#c6ff35" strokeWidth="2.2" />
                  <text x="440" y="115" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">RL</text>
                  <text x="440" y="130" textAnchor="middle" fill="#c6ff35" fontSize="11">{rLoad}Ω</text>
                  {/* Node A badge */}
                  <circle cx="275" cy="55" r="5" fill="#c6ff35" />
                  <text x="275" y="38" textAnchor="middle" fill="#c6ff35" fontSize="12" fontWeight="700">
                    Node A = {fmt(dcSim.vNode, 2)} V
                  </text>
                  {/* Currents */}
                  <text x="180" y="88" textAnchor="middle" fill="#cfe2ae" fontSize="11">Is = {fmt(dcSim.iSource, 2)} A →</text>
                  <text x="338" y="122" textAnchor="middle" fill="#9fb585" fontSize="11">I2 = {fmt(dcSim.iR2, 2)} A</text>
                  <text x="394" y="160" textAnchor="end" fill="#c6ff35" fontSize="11">IL = {fmt(dcSim.iLoad, 2)} A ↓</text>
                </svg>
              )}

              {dcMode === 'thevenin' && (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="maximum power transfer curve">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  <line x1="56" y1="190" x2="490" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                  <line x1="56" y1="26" x2="56" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="#c6ff35"
                    strokeWidth="3"
                    points={Array.from({ length: 60 }, (_, idx) => {
                      const rl = 0.5 + idx;
                      const p = Math.pow(dcSim.vTh / (dcSim.rTh + rl), 2) * rl;
                      const x = 56 + (rl / 60) * 425;
                      const y = 188 - (p / Math.max(0.01, dcSim.pThMax)) * 145;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    }).join(' ')}
                  />
                  {/* Optimal RL = Rth marker */}
                  {(() => {
                    const optX = 56 + (Math.min(60, dcSim.rTh) / 60) * 425;
                    const curX = 56 + (Math.min(60, rLoad) / 60) * 425;
                    const curY = 188 - (dcSim.pThLoad / Math.max(0.01, dcSim.pThMax)) * 145;
                    return (
                      <>
                        <line x1={optX} y1="38" x2={optX} y2="190" stroke="#859d65" strokeDasharray="4 4" strokeWidth="1.5" />
                        <text x={optX} y="30" textAnchor="middle" fill="#a9c08d" fontSize="11">
                          Rth={fmt(dcSim.rTh, 1)}Ω (Pmax={fmt(dcSim.pThMax, 1)}W)
                        </text>
                        <circle cx={curX} cy={curY} r="6" fill="#c6ff35" stroke="#1e241d" strokeWidth="2" />
                        <text x={Math.min(440, Math.max(100, curX))} y={Math.max(54, curY - 11)} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                          RL={rLoad}Ω → {fmt(dcSim.pThLoad, 2)}W
                        </text>
                      </>
                    );
                  })()}
                  <text x="275" y="214" textAnchor="middle" fill="#a7b892" fontSize="11">
                    Load resistance RL (0 → 60 Ω)
                  </text>
                </svg>
              )}

              {dcMode === 'coupled' && (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="coupled inductors diagram">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  <rect x="195" y="35" width="130" height="160" rx="10" fill="none" stroke="#6f835a" strokeWidth="10" />
                  <rect x="195" y="35" width="130" height="160" rx="10" fill="none" stroke="#c6ff35" strokeOpacity={couplingK * 0.65} strokeWidth="3" strokeDasharray="8 6" />
                  {/* Coil 1 */}
                  {[62, 84, 106, 128, 150].map((y) => (
                    <ellipse key={`c1-${y}`} cx="195" cy={y} rx="22" ry="8" fill="none" stroke="#e4efd3" strokeWidth="2.5" />
                  ))}
                  {/* Coil 2 */}
                  {[62, 84, 106, 128, 150].map((y) => (
                    <ellipse key={`c2-${y}`} cx="325" cy={y} rx="22" ry="8" fill="none" stroke="#c6ff35" strokeWidth="2.5" />
                  ))}
                  <text x="108" y="102" textAnchor="middle" fill="#edf4df" fontSize="12" fontWeight="700">Primary L1</text>
                  <text x="108" y="122" textAnchor="middle" fill="#a7b892" fontSize="11">{coilL1} mH · {coilI1} A</text>
                  <text x="415" y="102" textAnchor="middle" fill="#c6ff35" fontSize="12" fontWeight="700">Secondary L2</text>
                  <text x="415" y="122" textAnchor="middle" fill="#edf4df" fontSize="11">{coilL2} mH</text>
                  <text x="260" y="120" textAnchor="middle" fill="#c6ff35" fontSize="12" fontWeight="700">
                    k = {couplingK.toFixed(2)}
                  </text>
                  <text x="260" y="214" textAnchor="middle" fill="#cfe2ae" fontSize="11">
                    Lenz EMF |e2| = {fmt(dcSim.emfInduced, 3)} V opposing dI1/dt
                  </text>
                </svg>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODULE 2: AC CIRCUITS & 3-PHASE SYSTEMS                             */}
      {/* =================================================================== */}
      {activeMod === 'ac' && (
        <div className="electrics-grid">
          <div className="panel electrics-controls">
            <div className="tools-row" style={{ marginTop: 0, marginBottom: 14 }}>
              <button
                type="button"
                className={`secondary-button ${acMode === 'single' ? 'active-lime' : ''}`}
                onClick={() => setAcMode('single')}
              >
                1-phase series rlc
              </button>
              <button
                type="button"
                className={`secondary-button ${acMode === 'three-phase' ? 'active-lime' : ''}`}
                onClick={() => setAcMode('three-phase')}
              >
                3-phase star / delta
              </button>
            </div>

            {acMode === 'single' ? (
              <div className="electrics-slider-stack">
                <label className="electrics-slider-row">
                  <span>supply <b>Vrms</b></span>
                  <strong className="mono-num">{acVrms} V</strong>
                  <input type="range" min={12} max={400} step={1} value={acVrms} onChange={(e) => setAcVrms(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>frequency <b>f</b></span>
                  <strong className="mono-num">{acFreq} Hz</strong>
                  <input type="range" min={10} max={250} step={1} value={acFreq} onChange={(e) => setAcFreq(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>resistance <b>R</b></span>
                  <strong className="mono-num">{acR} Ω</strong>
                  <input type="range" min={5} max={120} step={1} value={acR} onChange={(e) => setAcR(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>inductance <b>L</b></span>
                  <strong className="mono-num">{acL} mH</strong>
                  <input type="range" min={10} max={400} step={5} value={acL} onChange={(e) => setAcL(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>capacitance <b>C</b></span>
                  <strong className="mono-num">{acC} μF</strong>
                  <input type="range" min={5} max={220} step={1} value={acC} onChange={(e) => setAcC(Number(e.target.value))} />
                </label>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setAcFreq(Math.min(250, Math.max(10, Math.round(acSim.f0))))}
                >
                  tune f to resonance f0 ({fmt(acSim.f0, 1)} Hz)
                </button>
              </div>
            ) : (
              <div className="electrics-slider-stack">
                <div className="tools-row" style={{ marginTop: 0, marginBottom: 4 }}>
                  <button
                    type="button"
                    className={`secondary-button ${threePhaseConn === 'star' ? 'active-lime' : ''}`}
                    onClick={() => setThreePhaseConn('star')}
                  >
                    star (Y)
                  </button>
                  <button
                    type="button"
                    className={`secondary-button ${threePhaseConn === 'delta' ? 'active-lime' : ''}`}
                    onClick={() => setThreePhaseConn('delta')}
                  >
                    delta (Δ)
                  </button>
                </div>
                <label className="electrics-slider-row">
                  <span>line voltage <b>VL</b></span>
                  <strong className="mono-num">{tpLineV} V</strong>
                  <input type="range" min={208} max={480} step={2} value={tpLineV} onChange={(e) => setTpLineV(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>phase impedance <b>|Zph|</b></span>
                  <strong className="mono-num">{tpPhaseZ} Ω</strong>
                  <input type="range" min={5} max={100} step={1} value={tpPhaseZ} onChange={(e) => setTpPhaseZ(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>phase angle <b>φ</b></span>
                  <strong className="mono-num">{tpAngleDeg}°</strong>
                  <input type="range" min={-60} max={60} step={1} value={tpAngleDeg} onChange={(e) => setTpAngleDeg(Number(e.target.value))} />
                </label>
              </div>
            )}

            <div className="calc-latex-card" style={{ marginTop: 16 }}>
              <span className="field-label">phasor &amp; power formulas</span>
              {acMode === 'single' ? (
                <LatexMath tex="Z = R + j(X_L - X_C),\qquad f_0 = \frac{1}{2\pi\sqrt{LC}},\qquad P = V I\cos\varphi" displayMode />
              ) : (
                <LatexMath
                  tex={
                    threePhaseConn === 'star'
                      ? 'V_{ph} = \\frac{V_L}{\\sqrt{3}},\\; I_L = I_{ph},\\; P_{3\\phi} = \\sqrt{3}\\,V_L I_L\\cos\\varphi'
                      : 'V_{ph} = V_L,\\; I_L = \\sqrt{3}\\,I_{ph},\\; P_{3\\phi} = \\sqrt{3}\\,V_L I_L\\cos\\varphi'
                  }
                  displayMode
                />
              )}
            </div>
          </div>

          <div className="panel electrics-stage">
            <div className="electrics-readout-grid">
              {acMode === 'single' ? (
                <>
                  <div className="electrics-stat">
                    <span>impedance |Z| / φ</span>
                    <strong className="mono-num">
                      {fmt(acSim.zMag, 1)} Ω ∠ {fmt(acSim.phiDeg, 1)}°
                    </strong>
                  </div>
                  <div className="electrics-stat">
                    <span>reactances XL / XC</span>
                    <strong className="mono-num">
                      {fmt(acSim.xl, 1)} / {fmt(acSim.xc, 1)} Ω
                    </strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>rms current &amp; real P</span>
                    <strong className="mono-num">
                      {fmt(acSim.iRms, 2)} A · {fmt(acSim.pW, 0)} W
                    </strong>
                  </div>
                  <div className="electrics-stat">
                    <span>power factor &amp; f0</span>
                    <strong className="mono-num">
                      {fmt(acSim.pf, 3)} {acSim.phiDeg >= 0 ? 'lag' : 'lead'} · {fmt(acSim.f0, 1)} Hz
                    </strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="electrics-stat">
                    <span>phase voltage Vph</span>
                    <strong className="mono-num">{fmt(acSim.vPhase, 1)} V</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>line / phase current</span>
                    <strong className="mono-num">
                      {fmt(acSim.iLine, 2)} / {fmt(acSim.iPhase, 2)} A
                    </strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>3-phase real power P</span>
                    <strong className="mono-num">{fmt(acSim.tpP / 1000, 2)} kW</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>apparent S / cos φ</span>
                    <strong className="mono-num">
                      {fmt(acSim.tpS / 1000, 2)} kVA · {fmt(acSim.tpPf, 3)}
                    </strong>
                  </div>
                </>
              )}
            </div>

            <div className="electrics-canvas-box">
              {acMode === 'single' ? (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="ac phasor and power triangle">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  {/* Left: Phasor circle */}
                  <circle cx="135" cy="115" r="78" fill="#252c24" stroke="#475540" strokeWidth="1.5" />
                  <line x1="48" y1="115" x2="222" y2="115" stroke="#53634b" strokeWidth="1" />
                  <line x1="135" y1="28" x2="135" y2="202" stroke="#53634b" strokeWidth="1" />
                  {(() => {
                    const maxV = Math.max(acVrms, acSim.vl, acSim.vc, acSim.vr, 1);
                    const scale = 68 / maxV;
                    const vx = 135 + acSim.vr * scale;
                    const vy = 115 - (acSim.vl - acSim.vc) * scale;
                    const vrX = 135 + acSim.vr * scale;
                    const vlY = 115 - acSim.vl * scale;
                    const vcY = 115 + acSim.vc * scale;
                    return (
                      <>
                        <line x1="135" y1="115" x2={vrX} y2="115" stroke="#a6c48a" strokeWidth="2.4" />
                        <line x1="135" y1="115" x2="135" y2={vlY} stroke="#7ed0f2" strokeWidth="2.2" />
                        <line x1="135" y1="115" x2="135" y2={vcY} stroke="#f3b25d" strokeWidth="2.2" />
                        <line x1="135" y1="115" x2={vx} y2={vy} stroke="#c6ff35" strokeWidth="3" />
                        <circle cx={vx} cy={vy} r="4.5" fill="#c6ff35" />
                        <text x="135" y="216" textAnchor="middle" fill="#a7b892" fontSize="11">
                          Phasors: Vs={acVrms}V · φ={fmt(acSim.phiDeg, 1)}°
                        </text>
                      </>
                    );
                  })()}
                  {/* Right: Frequency Resonance Sweep */}
                  <line x1="270" y1="185" x2="495" y2="185" stroke="#6f805c" strokeWidth="1.5" />
                  <line x1="270" y1="35" x2="270" y2="185" stroke="#6f805c" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="#c6ff35"
                    strokeWidth="2.5"
                    points={Array.from({ length: 60 }, (_, idx) => {
                      const f = 10 + idx * 4;
                      const w = 2 * Math.PI * f;
                      const xl = w * (acL / 1000);
                      const xc = 1 / Math.max(1e-9, w * acC * 1e-6);
                      const cur = acVrms / Math.hypot(acR, xl - xc);
                      const iMax = acVrms / Math.max(0.1, acR);
                      const x = 270 + ((f - 10) / 240) * 220;
                      const y = 183 - Math.min(1, cur / iMax) * 135;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    }).join(' ')}
                  />
                  {(() => {
                    const fx = 270 + ((Math.min(250, Math.max(10, acFreq)) - 10) / 240) * 220;
                    return <line x1={fx} y1="35" x2={fx} y2="185" stroke="#edf4df" strokeDasharray="3 3" strokeWidth="1.5" />;
                  })()}
                  <text x="382" y="216" textAnchor="middle" fill="#a7b892" fontSize="11">
                    Resonance I(f): f0 = {fmt(acSim.f0, 1)} Hz · Q = {fmt(acSim.qFactor, 2)}
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="three phase topology and power triangle">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  {threePhaseConn === 'star' ? (
                    <>
                      <line x1="135" y1="118" x2="135" y2="42" stroke="#f38b7c" strokeWidth="3" />
                      <line x1="135" y1="118" x2="72" y2="162" stroke="#f2d464" strokeWidth="3" />
                      <line x1="135" y1="118" x2="198" y2="162" stroke="#7dc7ec" strokeWidth="3" />
                      <circle cx="135" cy="118" r="6" fill="#c6ff35" />
                      <text x="135" y="138" textAnchor="middle" fill="#c6ff35" fontSize="11" fontWeight="700">N</text>
                      <text x="135" y="34" textAnchor="middle" fill="#f38b7c" fontSize="11">R</text>
                      <text x="60" y="170" textAnchor="middle" fill="#f2d464" fontSize="11">Y</text>
                      <text x="210" y="170" textAnchor="middle" fill="#7dc7ec" fontSize="11">B</text>
                    </>
                  ) : (
                    <>
                      <polygon points="135,44 68,166 202,166" fill="none" stroke="#c6ff35" strokeWidth="3" />
                      <text x="135" y="36" textAnchor="middle" fill="#f38b7c" fontSize="11">R</text>
                      <text x="58" y="174" textAnchor="middle" fill="#f2d464" fontSize="11">Y</text>
                      <text x="214" y="174" textAnchor="middle" fill="#7dc7ec" fontSize="11">B</text>
                    </>
                  )}
                  <text x="135" y="210" textAnchor="middle" fill="#a7b892" fontSize="11">
                    {threePhaseConn === 'star' ? 'Star (Y): VL = √3·Vph' : 'Delta (Δ): IL = √3·Iph'}
                  </text>
                  {/* Power Triangle */}
                  {(() => {
                    const pNorm = Math.max(20, (acSim.tpP / Math.max(1, acSim.tpS)) * 160);
                    const qSigned = -(acSim.tpQ / Math.max(1, acSim.tpS)) * 110;
                    const x0 = 285;
                    const y0 = 155;
                    const x1 = x0 + pNorm;
                    const y1 = y0 + qSigned;
                    return (
                      <>
                        <polygon points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`} fill="rgba(198,255,53,0.14)" stroke="#c6ff35" strokeWidth="2.5" />
                        <text x={(x0 + x1) / 2} y={y0 + 18} textAnchor="middle" fill="#edf4df" fontSize="11">
                          P = {fmt(acSim.tpP / 1000, 2)} kW
                        </text>
                        <text x={x1 + 8} y={(y0 + y1) / 2} fill="#7dc7ec" fontSize="11">
                          Q = {fmt(acSim.tpQ / 1000, 2)} kVAR
                        </text>
                        <text x="382" y="210" textAnchor="middle" fill="#a7b892" fontSize="11">
                          Power triangle · S = {fmt(acSim.tpS / 1000, 2)} kVA
                        </text>
                      </>
                    );
                  })()}
                </svg>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODULE 3: SINGLE-PHASE TRANSFORMERS                                 */}
      {/* =================================================================== */}
      {activeMod === 'transformer' && (
        <div className="electrics-grid">
          <div className="panel electrics-controls">
            <div className="electrics-slider-stack">
              <label className="electrics-slider-row">
                <span>primary <b>V1</b></span>
                <strong className="mono-num">{txV1} V</strong>
                <input type="range" min={110} max={600} step={10} value={txV1} onChange={(e) => setTxV1(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>frequency <b>f</b></span>
                <strong className="mono-num">{txFreq} Hz</strong>
                <input type="range" min={25} max={120} step={5} value={txFreq} onChange={(e) => setTxFreq(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>primary turns <b>N1</b></span>
                <strong className="mono-num">{txN1}</strong>
                <input type="range" min={100} max={1000} step={20} value={txN1} onChange={(e) => setTxN1(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>secondary turns <b>N2</b></span>
                <strong className="mono-num">{txN2}</strong>
                <input type="range" min={40} max={1000} step={20} value={txN2} onChange={(e) => setTxN2(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>rated kVA / load <b>x</b></span>
                <strong className="mono-num">
                  {txKva} kVA · {Math.round(txLoadX * 100)}%
                </strong>
                <input type="range" min={0.1} max={1.25} step={0.05} value={txLoadX} onChange={(e) => setTxLoadX(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>rated rating <b>S</b></span>
                <strong className="mono-num">{txKva} kVA</strong>
                <input type="range" min={2} max={50} step={1} value={txKva} onChange={(e) => setTxKva(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>power factor <b>cos φ</b></span>
                <strong className="mono-num">{txPf.toFixed(2)}</strong>
                <input type="range" min={0.5} max={1} step={0.05} value={txPf} onChange={(e) => setTxPf(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>core / copper fl losses</span>
                <strong className="mono-num">
                  {txCoreLoss}W / {txCopperFl}W
                </strong>
                <input type="range" min={40} max={600} step={10} value={txCoreLoss} onChange={(e) => setTxCoreLoss(Number(e.target.value))} />
              </label>
              <label className="electrics-slider-row">
                <span>full-load copper <b>Pcu,fl</b></span>
                <strong className="mono-num">{txCopperFl} W</strong>
                <input type="range" min={50} max={800} step={10} value={txCopperFl} onChange={(e) => setTxCopperFl(Number(e.target.value))} />
              </label>
            </div>

            <div className="calc-latex-card" style={{ marginTop: 14 }}>
              <span className="field-label">emf &amp; peak efficiency condition</span>
              <LatexMath tex="E_1 = 4.44\,f\,N_1\,\Phi_m,\qquad x_{\eta,\max} = \sqrt{\frac{P_i}{P_{cu,\text{fl}}}}" displayMode />
            </div>
          </div>

          <div className="panel electrics-stage">
            <div className="electrics-readout-grid">
              <div className="electrics-stat">
                <span>secondary V2 (N1:N2)</span>
                <strong className="mono-num">
                  {fmt(txSim.v2, 1)} V ({fmt(txSim.turnsRatio, 2)}:1)
                </strong>
              </div>
              <div className="electrics-stat">
                <span>peak core flux Φm</span>
                <strong className="mono-num">{fmt(txSim.phiMaxMwb, 2)} mWb</strong>
              </div>
              <div className="electrics-stat is-accent">
                <span>efficiency η(x)</span>
                <strong className="mono-num">{fmt(txSim.eta, 2)}%</strong>
              </div>
              <div className="electrics-stat">
                <span>max η at x = {fmt(txSim.xOpt * 100, 0)}%</span>
                <strong className="mono-num">{fmt(txSim.etaMax, 2)}%</strong>
              </div>
            </div>

            <div className="electrics-canvas-box">
              <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="transformer efficiency curve">
                <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                <line x1="56" y1="190" x2="492" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                <line x1="56" y1="26" x2="56" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                <polyline
                  fill="none"
                  stroke="#c6ff35"
                  strokeWidth="3"
                  points={Array.from({ length: 50 }, (_, idx) => {
                    const xFrac = 0.04 + (idx / 49) * 1.21;
                    const pOut = xFrac * txKva * 1000 * txPf;
                    const etaVal = (pOut / (pOut + txCoreLoss + xFrac * xFrac * txCopperFl)) * 100;
                    const px = 56 + (xFrac / 1.25) * 432;
                    const py = 188 - Math.max(0, (etaVal - 60) / 40) * 150;
                    return `${px.toFixed(1)},${Math.min(188, Math.max(28, py)).toFixed(1)}`;
                  }).join(' ')}
                />
                {(() => {
                  const optX = 56 + (Math.min(1.25, txSim.xOpt) / 1.25) * 432;
                  const curX = 56 + (txLoadX / 1.25) * 432;
                  const curY = 188 - Math.max(0, (txSim.eta - 60) / 40) * 150;
                  return (
                    <>
                      <line x1={optX} y1="36" x2={optX} y2="190" stroke="#859d65" strokeDasharray="4 4" strokeWidth="1.5" />
                      <text x={optX} y="24" textAnchor="middle" fill="#a9c08d" fontSize="11">
                        Peak η at x={fmt(txSim.xOpt, 2)} (Pi = Pcu)
                      </text>
                      <circle cx={curX} cy={Math.min(188, Math.max(28, curY))} r="6" fill="#c6ff35" stroke="#1e241d" strokeWidth="2" />
                      <text x={Math.min(440, Math.max(115, curX))} y={Math.max(46, Math.min(176, curY) - 10)} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                        {fmt(txSim.eta, 2)}% @ {Math.round(txLoadX * 100)}%
                      </text>
                    </>
                  );
                })()}
                <text x="275" y="214" textAnchor="middle" fill="#a7b892" fontSize="11">
                  Load fraction x (0% → 125%) · Copper loss now {fmt(txSim.pCuNow, 0)} W vs Core {txCoreLoss} W
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODULE 4: ELECTRICAL MACHINES (DC & 3-PHASE INDUCTION)              */}
      {/* =================================================================== */}
      {activeMod === 'machines' && (
        <div className="electrics-grid">
          <div className="panel electrics-controls">
            <div className="tools-row" style={{ marginTop: 0, marginBottom: 14 }}>
              <button
                type="button"
                className={`secondary-button ${machMode === 'induction' ? 'active-lime' : ''}`}
                onClick={() => setMachMode('induction')}
              >
                <RotateCw size={14} style={{ marginRight: 5 }} />
                3-phase induction rmf
              </button>
              <button
                type="button"
                className={`secondary-button ${machMode === 'dc' ? 'active-lime' : ''}`}
                onClick={() => setMachMode('dc')}
              >
                <Gauge size={14} style={{ marginRight: 5 }} />
                dc motor / generator
              </button>
            </div>

            {machMode === 'induction' ? (
              <div className="electrics-slider-stack">
                <div className="tools-row" style={{ marginTop: 0, marginBottom: 4 }}>
                  {([2, 4, 6, 8] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`secondary-button ${indPoles === p ? 'active-lime' : ''}`}
                      onClick={() => setIndPoles(p)}
                    >
                      {p} poles
                    </button>
                  ))}
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setRmfRunning((r) => !r)}
                  >
                    {rmfRunning ? <Pause size={14} /> : <Play size={14} />}
                    <span style={{ marginLeft: 5 }}>{rmfRunning ? 'pause rmf' : 'run rmf'}</span>
                  </button>
                </div>
                <label className="electrics-slider-row">
                  <span>supply frequency <b>f</b></span>
                  <strong className="mono-num">{indFreq} Hz</strong>
                  <input type="range" min={20} max={100} step={5} value={indFreq} onChange={(e) => setIndFreq(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>rotor slip <b>s</b></span>
                  <strong className="mono-num">{indSlipPct}%</strong>
                  <input type="range" min={0.5} max={50} step={0.5} value={indSlipPct} onChange={(e) => setIndSlipPct(Number(e.target.value))} />
                </label>
              </div>
            ) : (
              <div className="electrics-slider-stack">
                <div className="tools-row" style={{ marginTop: 0, marginBottom: 4 }}>
                  <button
                    type="button"
                    className={`secondary-button ${dcMachineRole === 'motor' ? 'active-lime' : ''}`}
                    onClick={() => setDcMachineRole('motor')}
                  >
                    dc motor (Eb)
                  </button>
                  <button
                    type="button"
                    className={`secondary-button ${dcMachineRole === 'generator' ? 'active-lime' : ''}`}
                    onClick={() => setDcMachineRole('generator')}
                  >
                    dc generator (Eg)
                  </button>
                </div>
                <label className="electrics-slider-row">
                  <span>terminal voltage <b>V</b></span>
                  <strong className="mono-num">{dcVt} V</strong>
                  <input type="range" min={48} max={440} step={4} value={dcVt} onChange={(e) => setDcVt(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>armature current <b>Ia</b></span>
                  <strong className="mono-num">{dcIa} A</strong>
                  <input type="range" min={2} max={80} step={1} value={dcIa} onChange={(e) => setDcIa(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>armature res <b>Ra</b></span>
                  <strong className="mono-num">{dcRa.toFixed(2)} Ω</strong>
                  <input type="range" min={0.1} max={2.0} step={0.05} value={dcRa} onChange={(e) => setDcRa(Number(e.target.value))} />
                </label>
                <label className="electrics-slider-row">
                  <span>field flux <b>Φ / Φ0</b></span>
                  <strong className="mono-num">{dcFluxPct}%</strong>
                  <input type="range" min={50} max={120} step={5} value={dcFluxPct} onChange={(e) => setDcFluxPct(Number(e.target.value))} />
                </label>
              </div>
            )}

            <div className="calc-latex-card" style={{ marginTop: 14 }}>
              <span className="field-label">machine equations</span>
              {machMode === 'induction' ? (
                <LatexMath tex="N_s = \frac{120f}{P},\qquad N_r = (1-s)N_s,\qquad f_r = s\,f" displayMode />
              ) : (
                <LatexMath
                  tex={
                    dcMachineRole === 'motor'
                      ? 'E_b = V - I_a R_a,\\qquad N \\propto \\frac{V - I_a R_a}{\\Phi},\\qquad T_a \\propto \\Phi I_a'
                      : 'E_g = V + I_a R_a,\\qquad E_g = \\frac{\\Phi Z N P}{60 A}'
                  }
                  displayMode
                />
              )}
            </div>
          </div>

          <div className="panel electrics-stage">
            <div className="electrics-readout-grid">
              {machMode === 'induction' ? (
                <>
                  <div className="electrics-stat">
                    <span>synchronous speed Ns</span>
                    <strong className="mono-num">{fmt(machSim.ns, 0)} rpm</strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>rotor shaft speed Nr</span>
                    <strong className="mono-num">{fmt(machSim.nr, 0)} rpm</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>rotor slip frequency fr</span>
                    <strong className="mono-num">{fmt(machSim.fr, 2)} Hz</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>relative torque T/Tmax</span>
                    <strong className="mono-num">{fmt(machSim.relTorque * 100, 1)}%</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="electrics-stat">
                    <span>{dcMachineRole === 'motor' ? 'back emf Eb' : 'generated Eg'}</span>
                    <strong className="mono-num">{fmt(machSim.emf, 1)} V</strong>
                  </div>
                  <div className="electrics-stat is-accent">
                    <span>shaft speed N</span>
                    <strong className="mono-num">{fmt(machSim.rpmDc, 0)} rpm</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>armature torque Ta</span>
                    <strong className="mono-num">{fmt(machSim.torqueDc, 1)} N·m</strong>
                  </div>
                  <div className="electrics-stat">
                    <span>armature efficiency</span>
                    <strong className="mono-num">{fmt(machSim.effDc, 1)}%</strong>
                  </div>
                </>
              )}
            </div>

            <div className="electrics-canvas-box">
              {machMode === 'induction' ? (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="rotating magnetic field stator diagram">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  {/* Stator ring */}
                  <circle cx="140" cy="115" r="82" fill="#252c24" stroke="#6f835a" strokeWidth="6" />
                  <circle cx="140" cy="115" r="46" fill="#1b201a" stroke="#4f6045" strokeWidth="2" />
                  {/* 3-phase coils at 0, 120, 240 deg */}
                  {[
                    { deg: -90, lbl: 'R', col: '#f38b7c' },
                    { deg: 30, lbl: 'Y', col: '#f2d464' },
                    { deg: 150, lbl: 'B', col: '#7dc7ec' },
                  ].map((c) => {
                    const rad = (c.deg * Math.PI) / 180;
                    const cx = 140 + Math.cos(rad) * 74;
                    const cy = 115 + Math.sin(rad) * 74;
                    return (
                      <g key={c.lbl}>
                        <circle cx={cx} cy={cy} r="11" fill="#1e241d" stroke={c.col} strokeWidth="2.4" />
                        <text x={cx} y={cy + 4} textAnchor="middle" fill={c.col} fontSize="10" fontWeight="700">{c.lbl}</text>
                      </g>
                    );
                  })}
                  {/* Rotating Stator RMF vector */}
                  {(() => {
                    const rRad = ((rmfAngle - 90) * Math.PI) / 180;
                    const x2 = 140 + Math.cos(rRad) * 58;
                    const y2 = 115 + Math.sin(rRad) * 58;
                    const rotRad = ((rotorAngle - 90) * Math.PI) / 180;
                    const rx2 = 140 + Math.cos(rotRad) * 38;
                    const ry2 = 115 + Math.sin(rotRad) * 38;
                    return (
                      <>
                        <line x1="140" y1="115" x2={x2} y2={y2} stroke="#c6ff35" strokeWidth="3.5" strokeLinecap="round" />
                        <circle cx={x2} cy={y2} r="4.5" fill="#c6ff35" />
                        <line x1="140" y1="115" x2={rx2} y2={ry2} stroke="#82d2f4" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="140" cy="115" r="5" fill="#edf4df" />
                      </>
                    );
                  })()}
                  <text x="140" y="216" textAnchor="middle" fill="#a7b892" fontSize="11">
                    Lime: RMF ({fmt(machSim.ns, 0)} rpm) · Cyan: Rotor ({fmt(machSim.nr, 0)} rpm)
                  </text>

                  {/* Right: Torque-Slip Curve */}
                  <line x1="275" y1="185" x2="495" y2="185" stroke="#6f805c" strokeWidth="1.5" />
                  <line x1="275" y1="35" x2="275" y2="185" stroke="#6f805c" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="#c6ff35"
                    strokeWidth="2.5"
                    points={Array.from({ length: 50 }, (_, idx) => {
                      const s = 0.005 + (idx / 49) * 0.495;
                      const t = (2 * (s / machSim.sMax)) / (1 + Math.pow(s / machSim.sMax, 2));
                      const px = 275 + (s / 0.5) * 218;
                      const py = 183 - t * 138;
                      return `${px.toFixed(1)},${py.toFixed(1)}`;
                    }).join(' ')}
                  />
                  {(() => {
                    const cx = 275 + (indSlipPct / 50) * 218;
                    const cy = 183 - machSim.relTorque * 138;
                    return <circle cx={cx} cy={cy} r="5.5" fill="#c6ff35" stroke="#1e241d" strokeWidth="2" />;
                  })()}
                  <text x="385" y="216" textAnchor="middle" fill="#a7b892" fontSize="11">
                    Torque vs slip s (0.5% → 50%)
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="dc machine torque speed characteristic">
                  <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                  <line x1="64" y1="190" x2="490" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                  <line x1="64" y1="30" x2="64" y2="190" stroke="#6f805c" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="#c6ff35"
                    strokeWidth="3"
                    points={Array.from({ length: 25 }, (_, idx) => {
                      const ia = idx * 4;
                      const kPhi = (dcFluxPct / 100) * 1.15;
                      const emf = dcMachineRole === 'motor' ? Math.max(0, dcVt - ia * dcRa) : dcVt + ia * dcRa;
                      const rpm = ((emf / kPhi) * 60) / (2 * Math.PI);
                      const px = 64 + (ia / 96) * 415;
                      const py = 188 - Math.min(1, rpm / 4200) * 148;
                      return `${px.toFixed(1)},${py.toFixed(1)}`;
                    }).join(' ')}
                  />
                  {(() => {
                    const cx = 64 + (Math.min(96, dcIa) / 96) * 415;
                    const cy = 188 - Math.min(1, machSim.rpmDc / 4200) * 148;
                    return (
                      <>
                        <circle cx={cx} cy={cy} r="6" fill="#c6ff35" stroke="#1e241d" strokeWidth="2" />
                        <text x={Math.min(430, Math.max(125, cx))} y={Math.max(44, cy - 12)} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                          {fmt(machSim.rpmDc, 0)} rpm @ {dcIa} A
                        </text>
                      </>
                    );
                  })()}
                  <text x="275" y="214" textAnchor="middle" fill="#a7b892" fontSize="11">
                    DC Armature Current Ia (A) vs Shaft Speed (rpm)
                  </text>
                </svg>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODULE 5: ELECTRICAL INSTALLATIONS, SWITCHGEAR & ENERGY             */}
      {/* =================================================================== */}
      {activeMod === 'installations' && (
        <div className="electrics-grid">
          <div className="panel electrics-controls">
            <h3 style={{ marginBottom: 10 }}>
              <ShieldAlert size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              lt switchgear &amp; branch loads
            </h3>
            <div className="tools-row" style={{ marginTop: 0, marginBottom: 12 }}>
              {(['SFU', 'MCB', 'MCCB', 'ELCB'] as const).map((sw) => (
                <button
                  key={sw}
                  type="button"
                  className={`secondary-button ${breakerType === sw ? 'active-lime' : ''}`}
                  onClick={() => setBreakerType(sw)}
                >
                  {sw}
                </button>
              ))}
            </div>

            <div className="electrics-load-list">
              {loads.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`electrics-load-item ${l.on ? 'is-on' : ''}`}
                  onClick={() => toggleLoad(l.id)}
                >
                  <span>{l.name}</span>
                  <strong className="mono-num">
                    {l.watts} W · {l.hrs}h/day
                  </strong>
                </button>
              ))}
            </div>

            <div className="electrics-slider-stack" style={{ marginTop: 14 }}>
              <label className="electrics-slider-row">
                <span>breaker trip rating</span>
                <strong className="mono-num">{breakerRatingA} A</strong>
                <input
                  type="range"
                  min={6}
                  max={40}
                  step={2}
                  value={breakerRatingA}
                  onChange={(e) => setBreakerRatingA(Number(e.target.value))}
                />
              </label>
              <label className="electrics-slider-row">
                <span>earth leakage fault <b>ΔI</b></span>
                <strong className="mono-num">{earthLeakMa} mA</strong>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={2}
                  value={earthLeakMa}
                  onChange={(e) => setEarthLeakMa(Number(e.target.value))}
                />
              </label>
              <label className="electrics-slider-row">
                <span>earth pit resistance <b>Re</b></span>
                <strong className="mono-num">{earthOhms.toFixed(1)} Ω</strong>
                <input
                  type="range"
                  min={0.5}
                  max={15}
                  step={0.5}
                  value={earthOhms}
                  onChange={(e) => setEarthOhms(Number(e.target.value))}
                />
              </label>
              <label className="electrics-slider-row">
                <span>supply / tariff rate</span>
                <strong className="mono-num">
                  {gridVolt}V · ${tariff.toFixed(2)}/kWh
                </strong>
                <input
                  type="range"
                  min={0.08}
                  max={0.45}
                  step={0.02}
                  value={tariff}
                  onChange={(e) => setTariff(Number(e.target.value))}
                />
              </label>
              <label className="electrics-slider-row">
                <span>inverter backup target</span>
                <strong className="mono-num">
                  {backupHrs}h @ {battVolt}V DC
                </strong>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={backupHrs}
                  onChange={(e) => setBackupHrs(Number(e.target.value))}
                />
              </label>
            </div>

            <div className="tools-row" style={{ marginTop: 10 }}>
              {([12, 24, 48] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`secondary-button ${battVolt === v ? 'active-lime' : ''}`}
                  onClick={() => setBattVolt(v)}
                >
                  {v}V bank
                </button>
              ))}
              <button
                type="button"
                className="secondary-button"
                onClick={() => setGridVolt((v) => (v === 230 ? 120 : 230))}
              >
                grid: {gridVolt}V
              </button>
            </div>
          </div>

          <div className="panel electrics-stage">
            <div className="electrics-readout-grid">
              <div className={`electrics-stat ${instSim.tripped ? 'is-fault' : 'is-accent'}`}>
                <span>{breakerType} protection status</span>
                <strong className="mono-num">
                  {instSim.earthFaultTripped
                    ? 'tripped (earth leakage ≥ 30 mA)'
                    : instSim.overCurrentTripped
                      ? `tripped (>${breakerRatingA} A overload)`
                      : `closed · ${fmt(instSim.lineCurrent, 2)} A`}
                </strong>
              </div>
              <div className="electrics-stat">
                <span>connected load</span>
                <strong className="mono-num">{instSim.activeWatts} W</strong>
              </div>
              <div className="electrics-stat">
                <span>daily / monthly kWh</span>
                <strong className="mono-num">
                  {fmt(instSim.dailyKwh, 2)} / {fmt(instSim.monthlyKwh, 1)} kWh (${fmt(instSim.monthlyBill, 2)}/mo)
                </strong>
              </div>
              <div className="electrics-stat">
                <span>
                  <BatteryCharging size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  battery sizing ({battVolt}V)
                </span>
                <strong className="mono-num">{fmt(instSim.batteryAh, 0)} Ah</strong>
              </div>
            </div>

            <div className="electrics-canvas-box">
              <svg viewBox="0 0 520 230" className="electrics-svg" aria-label="lt distribution board and earthing schematic">
                <rect x="0" y="0" width="520" height="230" rx="14" fill="#1e241d" />
                {/* Phase & Neutral Buses */}
                <line x1="45" y1="68" x2="210" y2="68" stroke="#f38b7c" strokeWidth="4" />
                <line x1="255" y1="68" x2="465" y2="68" stroke={instSim.tripped ? '#616d58' : '#f38b7c'} strokeWidth="4" />
                <line x1="45" y1="126" x2="465" y2="126" stroke="#7dc7ec" strokeWidth="3.5" />
                {/* Breaker box */}
                <rect
                  x="195"
                  y="44"
                  width="74"
                  height="52"
                  rx="8"
                  fill="#293226"
                  stroke={instSim.tripped ? '#ff6a5b' : '#c6ff35'}
                  strokeWidth="2.5"
                />
                <text x="232" y="67" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">{breakerType}</text>
                <text x="232" y="83" textAnchor="middle" fill={instSim.tripped ? '#ff7d70' : '#c6ff35'} fontSize="10" fontWeight="700">
                  {instSim.tripped ? 'OPEN / TRIP' : `${breakerRatingA}A ON`}
                </text>
                {/* Load appliance chassis */}
                <rect x="365" y="48" width="95" height="96" rx="10" fill="#273125" stroke="#859a6a" strokeWidth="2.2" />
                <text x="412" y="88" textAnchor="middle" fill="#edf4df" fontSize="12" fontWeight="700">
                  {instSim.activeWatts} W
                </text>
                <text x="412" y="106" textAnchor="middle" fill="#a7b892" fontSize="11">
                  {fmt(instSim.lineCurrent, 2)} A RMS
                </text>
                {/* Earth wire + Soil Pit */}
                <polyline points="412,144 412,184 235,184" fill="none" stroke="#c6ff35" strokeDasharray={earthLeakMa > 0 ? '6 4' : 'none'} strokeWidth="3" />
                <line x1="205" y1="184" x2="235" y2="184" stroke="#c6ff35" strokeWidth="3" />
                <line x1="210" y1="191" x2="230" y2="191" stroke="#c6ff35" strokeWidth="2.5" />
                <line x1="215" y1="198" x2="225" y2="198" stroke="#c6ff35" strokeWidth="2" />
                <text x="320" y="176" textAnchor="middle" fill={earthLeakMa >= 30 ? '#ff897d' : '#c6ff35'} fontSize="11">
                  Earth path ({earthOhms.toFixed(1)}Ω) · Touch V = {fmt(instSim.touchVoltage, 2)} V
                </text>
                <text x="112" y="56" textAnchor="middle" fill="#f38b7c" fontSize="11">Phase ({gridVolt}V)</text>
                <text x="112" y="144" textAnchor="middle" fill="#7dc7ec" fontSize="11">Neutral</text>
              </svg>
            </div>
          </div>
        </div>
      )}

      <div className="electrics-footer-strip">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Cpu size={15} />
          <Activity size={15} />
          all 5 basic electrical engineering syllabus modules interactive · formulas synced with library reference articles
        </span>
      </div>

      {electricsSections.length > 0 && (
        <div className="content-grid" style={{ marginTop: 24 }}>
          {electricsSections.map(([topic, desc]) => {
            const topicLower = topic.toLowerCase();
            const exactCount = electricsArticles.filter((a) =>
              (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === topicLower)
            ).length;
            return (
              <div key={topic} className="topic-card">
                <h3>{topic}</h3>
                <p>{desc}</p>
                <button
                  type="button"
                  className="topic-link"
                  onClick={() => onNavigate('section', topic, `electrics::${topic}`)}
                >
                  {exactCount > 0 ? t('subject.exploreSubset', { count: exactCount }) : t('subject.exploreSection')}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {electricsArticles.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>
            {t('electrics.articlesTitle', { count: visibleArticles.length })}
          </h3>
          <div className="inline-search" style={{ marginBottom: 14 }}>
            <input
              value={articleFilter}
              onChange={(e) => setArticleFilter(e.target.value)}
              placeholder={t('electrics.filterPlaceholder')}
              aria-label={t('electrics.filterPlaceholder')}
            />
          </div>
          <div className="article-list">
            {visibleArticles.map((a) => (
              <button
                key={a.id}
                type="button"
                className="article-card"
                onClick={() => onNavigate('article', a.title, a.id)}
              >
                <div className="card-meta">
                  {(a.categoryLabels?.length ? a.categoryLabels : a.category).join(' · ')}
                </div>
                <h3>{a.title}</h3>
                <p><LatexText text={a.short} /></p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
