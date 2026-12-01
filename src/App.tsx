import { useEffect, useMemo, useState } from 'react';
import { Calculator, Download, RotateCcw, ArrowRight, ArrowLeft, Info, Settings2, Gauge, Zap, CircleHelp, CheckCircle2 } from 'lucide-react';
import { calculateDrive, validateInput } from './calculations/drive';
import { recommendHyponic } from './calculations/hyponicSelection';
import { exportExcel } from './export/exportExcel';
import { DEFAULT_INPUT, type ConveyorInput } from './types';

type Mode='sizing'|'verification';
type Field={key:keyof ConveyorInput;label:string;unit:string;step:string;help?:string};
const fmt=(n:number,d=2)=>Number.isFinite(n)?n.toLocaleString('es-MX',{maximumFractionDigits:d}):'—';
const mainFields:Field[]=[
 {key:'length',label:'Longitud del transportador',unit:'m',step:'0.1'},
 {key:'widthM',label:'Ancho de banda',unit:'m',step:'0.01',help:'Ancho total de la banda.'},
 {key:'speedMMin',label:'Velocidad de banda',unit:'m/min',step:'0.1'},
 {key:'productLoadTotalKg',label:'Carga máxima total de producto',unit:'kg',step:'1',help:'Peso máximo de producto que estará simultáneamente sobre el transportador, distribuido uniformemente en toda su longitud.'},
 {key:'beltSurfaceMassKgPerM2',label:'Masa superficial de banda',unit:'kg/m²',step:'0.01',help:'Captura el valor tal como aparece en la ficha técnica del proveedor.'},
 {key:'pulleyDiameterMm',label:'Diámetro de polea motriz',unit:'mm',step:'1'},
 {key:'inclineDeg',label:'Inclinación',unit:'°',step:'0.1',help:'Positiva para subida y negativa para bajada.'}
];
const operationFields:Field[]=[
 {key:'frictionCoefficient',label:'Coeficiente global de fricción',unit:'—',step:'0.001',help:'Estimación inicial; validar según guías, rodillos y tipo de banda.'},
 {key:'accelerationSeconds',label:'Tiempo de aceleración',unit:'s',step:'0.1'},
 {key:'startsPerHour',label:'Arranques por hora',unit:'arranques/h',step:'1'},
 {key:'hoursPerDay',label:'Horas de operación al día',unit:'h/día',step:'0.5'},

 {key:'efficiency',label:'Eficiencia global',unit:'0–1',step:'0.01',help:'Estimación preliminar hasta disponer de datos del fabricante.'}
];
const candidateFields:Field[]=[
 {key:'motorRatedPowerKw',label:'Potencia nominal del motor',unit:'kW',step:'0.01'},
 {key:'motorRpm',label:'RPM nominales del motor',unit:'rpm',step:'1'},
 {key:'gearboxRatio',label:'Relación del reductor',unit:':1',step:'0.1'},
 {key:'driveSprocketTeeth',label:'Dientes del piñón conductor',unit:'dientes',step:'1'},
 {key:'drivenSprocketTeeth',label:'Dientes del piñón conducido',unit:'dientes',step:'1'},
 {key:'drivePulleyMm',label:'Diámetro polea conductora',unit:'mm',step:'1'},
 {key:'drivenPulleyMm',label:'Diámetro polea conducida',unit:'mm',step:'1'}
];
function readSaved():ConveyorInput{
 try{const raw=localStorage.getItem('cdc-input-v3')||localStorage.getItem('cdc-input-v2');if(!raw)return DEFAULT_INPUT;
 const old=JSON.parse(raw);if(old.productLoadKgPerM!==undefined&&old.productLoadTotalKg===undefined){old.productLoadTotalKg=Number(old.productLoadKgPerM)*(Number(old.length)||DEFAULT_INPUT.length);delete old.productLoadKgPerM;}if(old.beltMassKgPerM!==undefined&&old.beltSurfaceMassKgPerM2===undefined){const width=old.widthM||0.6;old.beltSurfaceMassKgPerM2=Number(old.beltMassKgPerM)/width;}
 return {...DEFAULT_INPUT,...old};}catch{return DEFAULT_INPUT;}
}
export default function App(){
 const [x,setX]=useState<ConveyorInput>(readSaved);const [mode,setMode]=useState<Mode>('sizing');const [step,setStep]=useState(0);const [showDetails,setShowDetails]=useState(false);const [exporting,setExporting]=useState(false);
 useEffect(()=>{try{localStorage.setItem('cdc-input-v3',JSON.stringify(x));}catch{}},[x]);
 const errors=useMemo(()=>validateInput(x),[x]);const r=useMemo(()=>calculateDrive(x),[x]);const hyponic=useMemo(()=>recommendHyponic(x,r),[x,r]);
 const update=(k:keyof ConveyorInput,v:string)=>setX(p=>({...p,[k]:Number(v)}));
 const visibleFields=mode==='verification'?candidateFields.filter(f=>x.externalTransmissionType==='chain'?['motorRpm','gearboxRatio','driveSprocketTeeth','drivenSprocketTeeth'].includes(f.key):x.externalTransmissionType==='belt'?['motorRpm','gearboxRatio','drivePulleyMm','drivenPulleyMm'].includes(f.key):['motorRpm','gearboxRatio'].includes(f.key)):step===0?mainFields:operationFields;
 const massLinear=x.beltSurfaceMassKgPerM2*x.widthM;
 const metrics=[['Potencia mecánica estimada',r.motorPowerKw,'kW'],['Clase AGMA requerida',r.requiredAgmaClass,'—'],['Torque requerido a la salida Hyponic',r.requiredGearboxTorqueNm,'N·m'],['Torque de arranque gobernante',r.governingStartTorqueNm,'N·m'],['Torque continuo en polea',r.steadyPulleyTorqueNm,'N·m'],['RPM requeridas en polea',r.pulleyRpmRequired,'rpm'],['Relación total requerida',r.requiredTotalRatio,':1']] as const;
 const detailRows=[['Masa de producto',r.productMassKg,'kg'],['Masa de banda (ida + retorno)',r.beltMassKg,'kg'],['Masa móvil total',r.movingMassKg,'kg'],['Fuerza de fricción',r.frictionForceN,'N'],['Componente gravitacional',r.gravityForceN,'N'],['Fuerza estacionaria',r.signedSteadyForceN,'N'],['Fuerza de aceleración',r.accelerationForceN,'N'],['Fuerza de arranque gobernante',r.governingStartForceN,'N'],['Fuerza de arranque en vacío',r.emptyStartForceN,'N'],['Fuerza de arranque con carga',r.loadedStartForceN,'N']] as const;
 async function doExport(){setExporting(true);try{await exportExcel(x,r);}finally{setExporting(false);}}
 return <main className="app">
  <header className="topbar"><div className="brand"><div className="brandmark"><Calculator size={21}/></div><div><span className="overline">ENGINEERING TOOL</span><h1>Conveyor Drive</h1></div></div><div className="topactions"><button className="iconbutton" title="Restablecer" onClick={()=>{setX(DEFAULT_INPUT);setMode('sizing');setStep(0);}}><RotateCcw size={17}/></button><button className="exportbutton" disabled={!!errors.length||exporting} onClick={doExport}><Download size={16}/><span>{exporting?'Exportando':'Excel'}</span></button></div></header>
  <section className="intro"><div><span className="kicker">DISEÑO DE ACCIONAMIENTO</span><h2>Dimensiona con claridad.</h2><p>Obtén los requerimientos del conveyor antes de elegir un motor.</p></div><div className="introicon"><Gauge size={34}/></div></section>
  <div className="modepick"><button className={mode==='sizing'?'selected':''} onClick={()=>{setMode('sizing');setStep(0);}}><span className="modeicon"><Calculator size={17}/></span><span><b>Predimensionar</b><small>Aún no tengo motor</small></span></button><button className={mode==='verification'?'selected':''} onClick={()=>setMode('verification')}><span className="modeicon"><CheckCircle2 size={17}/></span><span><b>Verificar equipo</b><small>Ya tengo un candidato</small></span></button></div>
  <div className="workspace"><section className="inputcard">
   <div className="cardtitle"><div><span className="kicker">{mode==='sizing'?'DATOS DE DISEÑO':'DATOS DE CATÁLOGO'}</span><h3>{mode==='sizing'?'Predimensionar conveyor':'Verificar motorreductor'}</h3><p>{mode==='sizing'?'Completa los datos principales del transportador.':'Captura los datos del motorreductor que deseas comprobar.'}</p></div><span className="stepcount">{mode==='sizing'?(step===0?'1 / 2':'2 / 2'):'2A'}</span></div>
   {mode==='sizing'&&<div className="progress"><i className={step===0?'on':'done'}></i><i className={step===1?'on':''}></i></div>}
   {mode==='verification'&&<div className="field"><span>Fabricante / familia de reductor</span><div className="control"><input value="Sumitomo Hyponic" readOnly/><em>fijo</em></div><small>La selección de catálogo se limitará a motorreductores Hyponic.</small></div>}<label className="field"><span>Configuración de transmisión</span><div className="control"><select value={x.externalTransmissionType} onChange={e=>setX(p=>({...p,externalTransmissionType:e.target.value as ConveyorInput['externalTransmissionType']}))}><option value="direct">Directa a la flecha</option><option value="chain">Cadena y sprockets</option><option value="belt">Banda y poleas</option></select></div><small>Se calcula una sola etapa externa opcional además del reductor Hyponic.</small></label><div className="fieldgrid">{visibleFields.map(f=><label className="field" key={f.key}><span>{f.label}</span><div className="control"><input type="number" min={f.key==='inclineDeg'?'-89.9':'0'} step={f.step} value={x[f.key]} onChange={e=>update(f.key,e.target.value)}/><em>{f.unit}</em></div>{f.help&&<small>{f.help}</small>}</label>)}</div>
   {mode==='sizing'&&step===0&&<div className="conversion"><div className="conversionicon"><Info size={16}/></div><div><b>Conversión automática de cargas</b><p>Producto: {fmt(x.productLoadTotalKg)} kg ÷ {fmt(x.length)} m = <strong>{fmt(x.length>0?x.productLoadTotalKg/x.length:0)} kg/m</strong></p><p>Banda: {fmt(x.beltSurfaceMassKgPerM2)} kg/m² × {fmt(x.widthM,3)} m = <strong>{fmt(massLinear)} kg/m</strong></p></div></div>}
   {mode==='sizing'&&step===1&&<label className="field"><span>Clasificación de carga AGMA</span><div className="control"><select value={x.agmaLoadClass} onChange={e=>setX(p=>({...p,agmaLoadClass:e.target.value as ConveyorInput['agmaLoadClass']}))}><option value="uniform">Uniforme (U / clase I)</option><option value="moderate">Choque moderado (M / clase II)</option><option value="heavy">Choque fuerte (H / clase III)</option></select></div><small>Selecciona según el comportamiento real de la carga y la aplicación.</small></label>}
   {mode==='sizing'&&step===1&&<label className="field"><span>Condición de arranque</span><div className="control"><select value={x.startLoadMode} onChange={e=>setX(p=>({...p,startLoadMode:e.target.value as ConveyorInput['startLoadMode']}))}><option value="empty">Arranca en vacío</option><option value="loaded">Arranca con carga máxima</option><option value="both">Puede arrancar vacío o con carga</option></select></div><small>Se calculan por separado las dos condiciones y se utiliza la más exigente para el predimensionamiento.</small></label>}
   {mode==='sizing'&&step===1&&<div className="estimateinfo"><Info size={16}/><span>Estos valores son estimaciones iniciales. Sustitúyelos por datos de ingeniería o del fabricante cuando estén disponibles.</span></div>}
   {mode==='verification'&&<div className="estimateinfo"><Info size={16}/><span>La etapa externa se modela según la configuración seleccionada. Para transmisión directa, la relación externa es 1:1.</span></div>}
   {errors.length>0&&<div className="errorbox">{errors.map(e=><p key={e}>{e}</p>)}</div>}
   <div className="formfooter">{mode==='sizing'?<>{step===1&&<button className="backbutton" onClick={()=>setStep(0)}><ArrowLeft size={16}/> Atrás</button>}<button className="nextbutton" onClick={()=>setStep(step===0?1:0)}>{step===0?'Condiciones de operación':'Volver a datos principales'} <ArrowRight size={16}/></button></>:<button className="backbutton" onClick={()=>setMode('sizing')}><ArrowLeft size={16}/> Volver al predimensionamiento</button>}</div>
  </section>
  <section className="resultcard"><div className="resulthead"><div><span className="kicker">RESULTADO PRELIMINAR</span><h3>{mode==='sizing'?'Requerimientos del accionamiento':'Evaluación del candidato'}</h3></div><span className="livepill"><i/> ACTUALIZADO</span></div>
   <div className="powerbox"><div className="powerlabel"><Zap size={16}/> Potencia mecánica requerida</div><div className="powervalue">{fmt(r.motorPowerKw)} <small>kW</small></div><div className="powerhp">{fmt(r.motorPowerKw*1.341)} HP calculados · potencia comercial a seleccionar</div></div>
   <div className="resultgrid">{metrics.map(([label,value,unit],i)=><article className={i===1?'highlight':''} key={label}><span>{label}</span><b>{typeof value==='number'?fmt(value):value} <small>{unit}</small></b></article>)}</div>
   {mode==='verification'&&<div className="verification"><div><span>Velocidad real estimada</span><b>{fmt(r.actualBeltSpeedMMin)} m/min</b></div><div><span>Torque disponible estimado</span><b>{fmt(r.availablePulleyTorqueNm)} N·m</b></div><div><span>Margen de torque continuo</span><b>{fmt(r.torqueMarginPercent)} %</b></div><div><span>Error de velocidad</span><b>{fmt(r.speedErrorPercent)} %</b></div></div>}
   <button className="detailtoggle" onClick={()=>setShowDetails(!showDetails)}><span><Settings2 size={16}/> {showDetails?'Ocultar':'Ver'} desglose técnico</span><span>{showDetails?'−':'+'}</span></button>
   {showDetails&&<div className="details">{detailRows.map(([name,value,unit])=><div key={name}><span>{name}</span><b>{fmt(value)} {unit}</b></div>)}</div>}
   {mode==='sizing'&&<div className="catalogresults"><h4>Coincidencias comerciales Sumitomo Hyponic</h4>{hyponic.length===0?<p>No hay coincidencias en la porción de catálogo integrada. La base actual solo contiene la tabla trifásica 60 Hz de 2 HP / 1.5 kW; no selecciones un equipo por extrapolación. Se debe integrar el resto de potencias o consultar el catálogo completo.</p>:<>{hyponic.map((item,i)=><article className="catalogcandidate" key={item.candidate.frameSize+'-'+item.candidate.ratio+'-'+item.candidate.agmaClass}><div><b>{i+1}. Hyponic · {item.candidate.motorPowerHp} HP</b><small>Frame {item.candidate.frameSize} · relación {item.candidate.ratio}:1 · página {item.candidate.catalogPage}</small></div><div className="catalogspecs"><span>{fmt(item.candidate.outputRpm)} rpm salida</span><span>{fmt(item.candidate.outputTorqueNm)} N·m</span><span>SF {fmt(item.candidate.serviceFactor,2)} · AGMA {item.candidate.agmaClass}</span><span>OHL {fmt(item.candidate.overhungLoadN)} N</span><span>Máx. {fmt(item.candidate.maxHz,0)} Hz</span><span>{fmt(item.speedErrorPercent)}% velocidad</span></div></article>)}<p className="reference">Coincidencias preliminares de catálogo 60 Hz / 4 polos. La tabla integrada no cubre todas las potencias; verificar montaje, flecha, cargas radiales/axiales, tensión, opciones y disponibilidad con Sumitomo.</p></>}</div>}
  </section></div>
  <section className="bottomrow"><div className="tip"><CircleHelp size={18}/><div><b>¿Qué datos son estimados?</b><p>La fricción y eficiencia requieren validación. El torque de arranque considera aceleración lineal; no incluye inercias rotacionales ni el par-velocidad del motor. Los arranques/h se muestran como dato operativo, pero el método térmico Sumitomo para arranques frecuentes aún no está implementado.</p></div></div><details className="scope"><summary>Alcance y limitaciones del cálculo</summary><p>Modelo simplificado: no calcula tensiones de banda/cadena, inercias rotacionales, resistencias localizadas, raspadores, curvas, acumulación, cargas de ejes y rodamientos ni capacidad térmica del reductor. En transportadores descendentes debe evaluarse el frenado o la regeneración por separado. No utilizar como aprobación estructural ni liberación de fabricación.</p><a href="./docs/formulas.md" target="_blank" rel="noreferrer">Modelo matemático</a><span> · </span><a href="./docs/references.md" target="_blank" rel="noreferrer">Bibliografía técnica</a></details></section>
  <footer>CONVEYOR DRIVE CALCULATOR <span>·</span> Los datos se guardan localmente en este dispositivo</footer>
 </main>;
}