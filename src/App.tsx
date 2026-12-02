import {useEffect,useMemo,useState} from 'react';
import {Calculator,Download,RotateCcw,Info,Gauge,Zap,Settings2,CircleHelp} from 'lucide-react';
import {calculateDrive,validateInput} from './calculations/drive';
import {exportExcel} from './export/exportExcel';
import {DEFAULT_INPUT,type ConveyorInput} from './types';

type Field={key:keyof ConveyorInput;label:string;unit:string;step:string;help?:string};
const fmt=(n:number,d=2)=>Number.isFinite(n)?n.toLocaleString('es-MX',{maximumFractionDigits:d}):'—';
const fields:Field[]=[
 {key:'length',label:'Largo entre centros',unit:'m',step:'0.01'},
 {key:'widthM',label:'Ancho útil de banda',unit:'m',step:'0.001'},
 {key:'productLoadTotalKg',label:'Peso máximo de producto encima',unit:'kg',step:'0.1'},
 {key:'beltSurfaceMassKgPerM2',label:'Peso unitario de banda modular',unit:'kg/m²',step:'0.01',help:'Usa el dato de catálogo del fabricante de la banda.'},
 {key:'speedMMin',label:'Velocidad lineal deseada',unit:'m/min',step:'0.1'},
 {key:'inclineDeg',label:'Ángulo de inclinación',unit:'°',step:'0.1',help:'Positivo = elevación; negativo = descenso.'},
 {key:'sprocketTeeth',label:'Número de dientes del sprocket motriz',unit:'dientes',step:'1'},
 {key:'beltPitchMm',label:'Paso de banda / sprocket',unit:'mm',step:'0.01'},
 {key:'frictionCoefficient',label:'Coeficiente de fricción banda / guía',unit:'—',step:'0.01',help:'Referencia del archivo: POM/UHMW seco 0.25–0.30; PP/UHMW 0.30–0.35; húmedo 0.12–0.20.'},
 {key:'motorRpm',label:'Velocidad nominal del motor',unit:'rpm',step:'1'},
 {key:'externalRatio',label:'Relación externa por cadena / sprockets',unit:':1',step:'0.01',help:'1.00 si el reductor acopla directo. Con cadena: Z conducido / Z conductor.'},
 {key:'reducerEfficiency',label:'Eficiencia del reductor',unit:'0–1',step:'0.01',help:'Usa la eficiencia dinámica indicada por el fabricante para la relación seleccionada.'},
 {key:'mechanicalEfficiency',label:'Eficiencia mecánica de transmisión / chumaceras',unit:'0–1',step:'0.01'},
 {key:'serviceFactor',label:'Factor de servicio requerido',unit:'FS',step:'0.05',help:'Toma como referencia la tabla de régimen de operación, carga y arranques/paros frecuentes de tu archivo.'}
];
function readSaved():ConveyorInput{try{const raw=localStorage.getItem('cdc-modular-belt-v1');if(!raw)return DEFAULT_INPUT;return {...DEFAULT_INPUT,...JSON.parse(raw)};}catch{return DEFAULT_INPUT;}}
export default function App(){
 const [x,setX]=useState<ConveyorInput>(readSaved);const [showDetails,setShowDetails]=useState(true);const [exporting,setExporting]=useState(false);
 useEffect(()=>{try{localStorage.setItem('cdc-modular-belt-v1',JSON.stringify(x));}catch{}},[x]);
 const r=useMemo(()=>calculateDrive(x),[x]);const errors=useMemo(()=>validateInput(x),[x]);
 const update=(key:keyof ConveyorInput,value:string)=>setX(p=>({...p,[key]:Number(value)}));
 async function doExport(){setExporting(true);try{await exportExcel(x,r);}finally{setExporting(false);}}
 const resultRows=[['Diámetro de paso del sprocket',r.sprocketPitchDiameterM*1000,'mm'],['RPM requeridas en flecha del conveyor',r.conveyorRpm,'rpm'],['RPM requeridas a la salida del reductor',r.requiredGearboxOutputRpm,'rpm'],['Relación teórica del reductor',r.theoreticalGearRatio,':1'],['Relación comercial estándar sugerida',r.suggestedCommercialRatio,':1'],['Velocidad real estimada de banda',r.actualBeltSpeedMMin,'m/min'],['Área total de banda (ida + retorno)',r.beltAreaM2,'m²'],['Masa total de banda',r.beltMassKg,'kg'],['Masa total en movimiento',r.movingMassKg,'kg'],['Fuerza por fricción',r.frictionForceN,'N'],['Fuerza por inclinación',r.inclineForceN,'N'],['Fuerza tangencial total',r.totalTangentialForceN,'N'],['Torque requerido en flecha conveyor',r.conveyorTorqueNm,'N·m'],['Torque requerido salida reductor',r.gearboxTorqueNm,'N·m'],['Eficiencia total',r.totalEfficiency,'—'],['Potencia mínima motor',r.motorPowerKw,'kW'],['Potencia mínima motor',r.motorPowerHp,'HP'],['Torque de diseño con FS',r.designTorqueNm,'N·m'],['Potencia de diseño con FS',r.designPowerHp,'HP']] as const;
 return <main className="app">
  <header className="topbar"><div className="brand"><div className="brandmark"><Calculator size={21}/></div><div><span className="overline">ENGINEERING TOOL · MODULAR BELT</span><h1>Conveyor Drive</h1></div></div><div className="topactions"><button title="Restablecer datos" onClick={()=>setX(DEFAULT_INPUT)}><RotateCcw size={17}/>Restablecer</button><button className="exportbutton" disabled={!!errors.length||exporting} onClick={doExport}><Download size={16}/>{exporting?'Exportando':'Exportar Excel'}</button></div></header>
  <section className="intro"><div><span className="kicker">DIMENSIONAMIENTO BASADO EN TU HOJA DE CÁLCULO</span><h2>Motorreductor para banda modular.</h2><p>Captura las condiciones del conveyor y obtén la especificación preliminar de motor y reductor.</p></div><div className="introicon"><Gauge size={34}/></div></section>
  <div className="workspace">
   <section className="inputcard"><div className="cardtitle"><div><span className="kicker">DATOS DE ENTRADA</span><h3>Datos del conveyor y accionamiento</h3><p>Los resultados se actualizan automáticamente.</p></div><span className="stepcount">14 PARÁMETROS</span></div>
    <div className="fieldgrid">{fields.map(f=>{const value=Number(x[f.key]);const step=Number(f.step);const min=f.key==='inclineDeg'?-89.9:0;const decimals=(f.step.split('.')[1]||'').length;const changeBy=(direction:number)=>setX(p=>({...p,[f.key]:Number(Math.max(min,Number((Number(p[f.key])+direction*step).toFixed(decimals))).toFixed(decimals))}));return <label className="field" key={f.key}><span>{f.label}</span><div className="control"><input type="number" min={min} step={f.step} value={x[f.key]} onChange={e=>update(f.key,e.target.value)}/><em>{f.unit}</em><div className="stepper"><button type="button" aria-label={`Disminuir ${f.label}`} onClick={()=>changeBy(-1)} disabled={value<=min}>−</button><button type="button" aria-label={`Aumentar ${f.label}`} onClick={()=>changeBy(1)}>+</button></div></div>{f.help&&<small>{f.help}</small>}</label>})}</div>
    <div className="conversion"><div className="conversionicon"><Info size={16}/></div><div><b>Datos de la banda</b><p>Área ida + retorno: <strong>{fmt(2*x.length*x.widthM)} m²</strong> · Masa lineal: <strong>{fmt(x.beltSurfaceMassKgPerM2*x.widthM)} kg/m</strong></p><p>El diámetro de paso se obtiene automáticamente a partir del paso de banda y el número de dientes.</p></div></div>
    {errors.length>0&&<div className="errorbox">{errors.map(e=><p key={e}>{e}</p>)}</div>}
   </section>
   <section className="resultcard"><div className="resulthead"><div><span className="kicker">RESULTADOS AUTOMÁTICOS</span><h3>Dimensionamiento requerido</h3></div><span className="livepill"><i/> ACTUALIZADO</span></div>
    <div className="powerbox"><div className="powerlabel"><Zap size={16}/> Potencia mínima requerida en motor</div><div className="powervalue">{fmt(r.motorPowerKw)} <small>kW</small></div><div className="powerhp">{fmt(r.motorPowerHp)} HP teóricos · con FS: {fmt(r.designPowerHp)} HP · motor recomendado: {fmt(r.recommendedMotorHp)} HP</div></div>
    <div className="resultgrid">
     <article className="highlight"><span>Torque de diseño en salida de reductor</span><b>{fmt(r.designTorqueNm)} <small>N·m</small></b></article>
     <article><span>Potencia de diseño con FS</span><b>{fmt(r.designPowerHp)} <small>HP</small></b></article>
     <article><span>Relación teórica requerida</span><b>{fmt(r.theoreticalGearRatio)} <small>:1</small></b></article>
     <article><span>Relación comercial más cercana</span><b>{fmt(r.suggestedCommercialRatio)} <small>:1</small></b></article>
     <article><span>RPM requeridas en salida reductor</span><b>{fmt(r.requiredGearboxOutputRpm)} <small>rpm</small></b></article>
     <article><span>Velocidad real con relación sugerida</span><b>{fmt(r.actualBeltSpeedMMin)} <small>m/min</small></b></article>
    </div>
    <button className="detailtoggle" onClick={()=>setShowDetails(!showDetails)}><span><Settings2 size={16}/>{showDetails?'Ocultar':'Ver'} desglose técnico</span><span>{showDetails?'−':'+'}</span></button>
    {showDetails&&<div className="details">{resultRows.map(([name,value,unit])=><div key={name}><span>{name}</span><b>{fmt(value)} {unit}</b></div>)}</div>}
    <div className="recommendation"><div className="recommendationhead"><div><span className="kicker">SELECCIÓN COMERCIAL</span><h4>Recomendación preliminar</h4></div><span className="recommendationtag">Cualquier fabricante</span></div><div className="recommendationgrid"><article className="recommendationitem"><span className="recicon"><Zap size={17}/></span><div><small>Motor recomendado</small><b>{fmt(r.recommendedMotorHp)} HP</b><em>{fmt(r.recommendedMotorKw,3)} kW · motor de referencia {fmt(x.motorRpm,0)} rpm</em></div></article><article className="recommendationitem"><span className="recicon"><Settings2 size={17}/></span><div><small>Reductor recomendado</small><b>Relación {fmt(r.suggestedCommercialRatio)}:1</b><em>Relación teórica: {fmt(r.theoreticalGearRatio)}:1</em></div></article><article className="recommendationitem"><span className="recicon"><Gauge size={17}/></span><div><small>Velocidad de salida requerida</small><b>{fmt(r.requiredGearboxOutputRpm)} rpm</b><em>Velocidad estimada de banda: {fmt(r.actualBeltSpeedMMin)} m/min</em></div></article><article className="recommendationitem"><span className="recicon"><Settings2 size={17}/></span><div><small>Torque mínimo del reductor</small><b>{fmt(r.designTorqueNm)} N·m</b><em>Torque calculado antes del FS: {fmt(r.gearboxTorqueNm)} N·m</em></div></article></div><div className="recommendationnote"><Info size={17}/><p>Busca un conjunto comercial que iguale o supere la potencia y el torque de diseño, y que entregue las RPM requeridas. Confirma el factor de servicio, capacidad térmica, posición de montaje, tipo de flecha, cargas radiales/axiales y condiciones de arranque en la ficha del fabricante.</p></div></div>
   </section>
  </div>
  <section className="bottomrow"><div className="tip"><CircleHelp size={18}/><div><b>Criterios del modelo</b><p>Se conserva el método de cálculo de tu Excel: dos ramales de banda, carga de producto total, fricción global, elevación de producto, eficiencia separada de reductor y transmisión, y factor de servicio aplicado a potencia y torque.</p></div></div><details className="scope"><summary>Notas y límites de ingeniería</summary><p>Modelo de predimensionamiento de conveyor de banda modular. No incluye inercias rotacionales, tensión inicial, resistencias localizadas, acumulación, cargas radiales/axiales, rating térmico, freno ni validación estructural. La eficiencia y el coeficiente de fricción deben confirmarse con fabricante y condiciones reales. Para bajadas debe revisarse el posible accionamiento regenerativo/frenado.</p><a href="./docs/formulas.md" target="_blank" rel="noreferrer">Modelo matemático</a><span> · </span><a href="./docs/references.md" target="_blank" rel="noreferrer">Referencias</a></details></section>
  <footer>CONVEYOR DRIVE CALCULATOR <span>·</span> Los datos se guardan localmente en este dispositivo</footer>
 </main>;
}
