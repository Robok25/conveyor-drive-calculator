import { useEffect, useMemo, useState } from 'react';
import { Calculator, Download, Info, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { calculateDrive, validateInput } from './calculations/drive';
import { exportExcel } from './export/exportExcel';
import { DEFAULT_INPUT, type ConveyorInput } from './types';

type Mode = 'sizing' | 'verification';
type Field = { key: keyof ConveyorInput; label: string; unit: string; step: string; group: string; help?: string };
const fields: Field[] = [
  { key: 'length', label: 'Longitudinal del transportador', unit: 'm', step: '0.1', group: 'Transportador' },
  { key: 'inclineDeg', label: 'Inclinación (+ subida / − bajada)', unit: '°', step: '0.1', group: 'Transportador' },
  { key: 'productLoadKgPerM', label: 'Carga lineal de producto', unit: 'kg/m', step: '0.1', group: 'Transportador' },
  { key: 'beltMassKgPerM', label: 'Masa lineal de banda', unit: 'kg/m', step: '0.1', group: 'Transportador', help: 'Dato de catálogo o estimación inicial.' },
  { key: 'speedMMin', label: 'Velocidad objetivo de banda', unit: 'm/min', step: '0.1', group: 'Transportador' },
  { key: 'pulleyDiameterMm', label: 'Diámetro de polea motriz', unit: 'mm', step: '1', group: 'Transportador' },
  { key: 'frictionCoefficient', label: 'Coeficiente global de fricción', unit: '—', step: '0.001', group: 'Condiciones de operación', help: 'Estimación inicial; debe validarse para el tipo de banda, guías y rodillos.' },
  { key: 'accelerationSeconds', label: 'Tiempo de aceleración deseado', unit: 's', step: '0.1', group: 'Condiciones de operación' },
  { key: 'startFactor', label: 'Factor adicional de arranque', unit: '—', step: '0.05', group: 'Condiciones de operación' },
  { key: 'serviceFactor', label: 'Factor de servicio', unit: '—', step: '0.05', group: 'Condiciones de operación' },
  { key: 'efficiency', label: 'Eficiencia global estimada', unit: '0–1', step: '0.01', group: 'Condiciones de operación', help: 'Usa una estimación conservadora; reemplázala por datos del fabricante al seleccionar el equipo.' },
  { key: 'motorRpm', label: 'RPM nominales del motor candidato', unit: 'rpm', step: '1', group: 'Motorreductor candidato' },
  { key: 'gearboxRatio', label: 'Relación del reductor candidato', unit: ':1', step: '0.1', group: 'Motorreductor candidato' },
  { key: 'driveSprocketTeeth', label: 'Dientes del piñón conductor', unit: 'dientes', step: '1', group: 'Transmisión externa' },
  { key: 'drivenSprocketTeeth', label: 'Dientes del piñón conducido', unit: 'dientes', step: '1', group: 'Transmisión externa' },
  { key: 'drivePulleyMm', label: 'Diámetro de polea conductora externa', unit: 'mm', step: '1', group: 'Transmisión externa' },
  { key: 'drivenPulleyMm', label: 'Diámetro de polea conducida externa', unit: 'mm', step: '1', group: 'Transmisión externa' },
];
const fmt = (n: number, d = 2) => Number.isFinite(n) ? n.toLocaleString('es-MX', { maximumFractionDigits: d }) : '—';
function readSaved(): ConveyorInput {
  try { const s = localStorage.getItem('cdc-input-v2'); return s ? { ...DEFAULT_INPUT, ...JSON.parse(s) } : DEFAULT_INPUT; }
  catch { return DEFAULT_INPUT; }
}
export default function App() {
  const [x, setX] = useState<ConveyorInput>(readSaved);
  const [mode, setMode] = useState<Mode>('sizing');
  const [tab, setTab] = useState('Transportador');
  const [exporting, setExporting] = useState(false);
  useEffect(() => { try { localStorage.setItem('cdc-input-v2', JSON.stringify(x)); } catch {} }, [x]);
  const errors = useMemo(() => validateInput(x), [x]);
  const r = useMemo(() => calculateDrive(x), [x]);
  const update = (k: keyof ConveyorInput, v: string) => setX(p => ({ ...p, [k]: Number(v) }));
  const groups = mode === 'sizing'
    ? ['Transportador', 'Condiciones de operación']
    : ['Motorreductor candidato', 'Transmisión externa'];
  const metrics = [
    ['Potencia continua estimada', r.motorPowerKw, 'kW'],
    ['Potencia preliminar con factor de servicio', r.selectedMotorPowerKw, 'kW'],
    ['Torque de arranque estimado en polea', r.pulleyTorqueNm, 'N·m'],
    ['RPM requeridas en polea', r.pulleyRpmRequired, 'rpm'],
    ['Relación total de reducción requerida', r.requiredTotalRatio, ':1'],
    ...(mode === 'verification' ? [
      ['Relación total configurada', r.actualTotalRatio, ':1'],
      ['Torque disponible estimado en polea', r.availablePulleyTorqueNm, 'N·m'],
      ['Margen de torque estimado', r.torqueMarginPercent, '%'],
      ['Velocidad real estimada', r.actualBeltSpeedMMin, 'm/min'],
      ['Desviación de velocidad', r.speedErrorPercent, '%'],
    ] : []),
  ] as const;
  const speedOk = Math.abs(r.speedErrorPercent) <= 5;
  async function doExport() { setExporting(true); try { await exportExcel(x, r); } finally { setExporting(false); } }
  return <main className="shell">
    <header><div className="brand"><div className="logo"><Calculator /></div><div><p className="eyebrow">HERRAMIENTA DE INGENIERÍA</p><h1>Conveyor Drive Calculator</h1><p className="sub">Predimensionamiento de motorización y transmisión</p></div></div>
      <div className="actions"><button className="secondary" onClick={() => { setX(DEFAULT_INPUT); setMode('sizing'); setTab('Transportador'); }}><RotateCcw size={16} /> Restablecer</button><button className="export" disabled={!!errors.length || exporting} onClick={doExport}><Download size={17} /> {exporting ? 'Preparando…' : 'Exportar Excel'}</button></div>
    </header>
    <section className="notice"><Info size={18} /><span>Herramienta de predimensionamiento. Distingue los datos de diseño de las estimaciones; confirma los parámetros y capacidades con documentación del fabricante antes de liberar el equipo.</span></section>
    <div className="modebar"><button className={mode === 'sizing' ? 'mode active' : 'mode'} onClick={() => { setMode('sizing'); setTab('Transportador'); }}>1. Predimensionar sin motor</button><button className={mode === 'verification' ? 'mode active' : 'mode'} onClick={() => { setMode('verification'); setTab('Motorreductor candidato'); }}>2. Verificar motorreductor candidato</button></div>
    <div className="layout"><section className="panel"><div className="panelhead"><div><h2>{mode === 'sizing' ? 'Datos del conveyor' : 'Datos del equipo candidato'}</h2><p>{mode === 'sizing' ? 'No necesitas conocer todavía la marca ni el modelo del motor.' : 'Captura aquí los datos de placa y catálogo del motorreductor que deseas comprobar.'}</p></div></div>
      <nav className="tabs">{groups.map(g => <button className={tab === g ? 'active' : ''} key={g} onClick={() => setTab(g)}>{g}</button>)}</nav>
      <div className="fields">{fields.filter(f => f.group === tab).map(f => <label className="field" key={f.key}><span>{f.label}</span><div className="inputwrap"><input type="number" min={f.key === 'inclineDeg' ? '-89.9' : '0'} step={f.step} value={x[f.key]} onChange={e => update(f.key, e.target.value)} /><small>{f.unit}</small></div>{f.help && <small className="fieldhelp">{f.help}</small>}</label>)}</div>
      {mode === 'sizing' && tab === 'Condiciones de operación' && <p className="hint">Los coeficientes y eficiencias son supuestos de predimensionamiento. Si aún no tienes datos, conserva los valores iniciales solo para una primera aproximación y documenta que son estimados.</p>}
      {mode === 'verification' && tab === 'Transmisión externa' && <p className="hint">Si no existe una etapa externa, deja conductor y conducido con la misma relación 1:1. En esta modalidad se compara la velocidad y el torque estimados contra la configuración capturada.</p>}
      {!!errors.length && <div className="errors"><AlertTriangle size={17} /><div><b>Revisa los datos:</b>{errors.map(e => <p key={e}>{e}</p>)}</div></div>}
    </section>
    <section className="results"><div className="panelhead"><div><h2>{mode === 'sizing' ? 'Requerimientos calculados' : 'Verificación del candidato'}</h2><p>Resultados actualizados automáticamente</p></div><span className="live"><i /> EN VIVO</span></div>
      <div className="heroresult"><span>{mode === 'sizing' ? 'Potencia preliminar de selección' : 'Potencia requerida con factor de servicio'}</span><strong>{fmt(r.selectedMotorPowerKw)} <small>kW</small></strong><p>{fmt(r.selectedMotorPowerKw * 1.341, 2)} HP · valor calculado, no es todavía un motor seleccionado</p></div>
      <div className="metricgrid">{metrics.map(([name, value, unit]) => <article key={name}><span>{name}</span><b>{fmt(value)} {unit}</b></article>)}</div>
      {mode === 'verification' && <div className={speedOk ? 'status good' : 'status warn'}>{speedOk ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}<span>{speedOk ? 'La velocidad calculada está dentro de ±5% de la solicitada.' : 'La transmisión configurada no coincide con la velocidad objetivo (tolerancia ±5%). Revisa las relaciones y diámetros.'}</span></div>}
      <div className="breakdown"><h3>Desglose de fuerzas y masas estimadas</h3>{[['Masa de producto', r.productMassKg, 'kg'], ['Masa de banda (ida y retorno)', r.beltMassKg, 'kg'], ['Masa móvil estimada', r.movingMassKg, 'kg'], ['Fuerza de fricción', r.frictionForceN, 'N'], ['Componente gravitacional', r.gravityForceN, 'N'], ['Fuerza estacionaria firmada', r.signedSteadyForceN, 'N'], ['Fuerza de aceleración', r.accelerationForceN, 'N'], ['Fuerza de diseño de arranque', r.startDesignForceN, 'N'], ['Fuerza de frenado gravitacional estimada', r.brakingForceN, 'N']].map(([n, v, u]) => <div className="line" key={String(n)}><span>{n}</span><b>{fmt(Number(v))} {u}</b></div>)}</div>
      {mode === 'sizing' && <p className="hint">La relación requerida usa 1,750 rpm como velocidad de referencia convencional para estimar la reducción. No significa que ese motor esté seleccionado. Al elegir un motor real, cambia a “Verificar motorreductor candidato”.</p>}
    </section></div>
    <section className="limitations"><h3>Alcance y limitaciones</h3><p>El modelo usa una masa lineal uniforme de producto distribuida en toda la longitud y una aproximación global de fricción. No calcula tensiones de banda/cadena, ramal tenso y flojo, inercias rotacionales, resistencias localizadas, raspadores, curvas, acumulación, cargas de ejes y rodamientos ni capacidad térmica del reductor. En transportadores descendentes debe evaluarse el frenado o la regeneración por separado. Los resultados no son una aprobación estructural ni una liberación de fabricación.</p><a href="./docs/formulas.md" target="_blank" rel="noreferrer">Consultar modelo matemático</a><span> · </span><a href="./docs/references.md" target="_blank" rel="noreferrer">Bibliografía técnica</a></section>
    <footer>Conveyor Drive Calculator · v0.3.0 · Los datos se almacenan localmente en este dispositivo</footer>
  </main>;
}
