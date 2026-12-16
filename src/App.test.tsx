// @vitest-environment jsdom
import {act} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
import App from './App';
import {DEFAULT_INPUT} from './types';
let root:Root,host:HTMLDivElement;
const click=async (text:string)=>{const b=[...host.querySelectorAll('button')].find(v=>v.textContent?.trim()===text);if(!b)throw new Error('Missing button '+text);await act(async()=>b.click());};
const mount=async()=>{await act(async()=>root.render(<App/>));};
const enterManualData=async()=>{await act(async()=>{for(const [id,value] of Object.entries({length:'1.9',widthM:'0.3',productLoadTotalKg:'30',speedMMin:'30',inclineDeg:'0',motorRpm:'1750',beltSurfaceMassKgPerM2:'1.1',beltPitchMm:'27.2',sprocketTeeth:'12'})){const input=host.querySelector<HTMLInputElement>('#'+id)!;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}});};
beforeEach(()=>{(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;localStorage.clear();host=document.createElement('div');document.body.append(host);root=createRoot(host);vi.spyOn(window,'confirm').mockReturnValue(true);});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.restoreAllMocks();});
describe('expediente y seguridad de la interfaz',()=>{
 it('carga cálculo, guarda, abre impresión y conserva expediente',async()=>{
  const printWindow={opener:null,document:{open:vi.fn(),write:vi.fn(),close:vi.fn()}};
  vi.spyOn(window,'open').mockReturnValue(printWindow as unknown as Window);
  await mount();await enterManualData();expect(host.textContent).toContain('PROPUESTA CON VARIADOR');expect(host.textContent).toContain('Motorreductor propuesto');expect(host.textContent).toContain('Potencia nominal del motor');expect(host.textContent).toContain('Salida del reductor a 60 Hz');await click('Guardar cálculo');expect(host.textContent).toContain('TAG-01');
  await click('PDF');expect(printWindow.document.write).toHaveBeenCalled();expect(host.textContent).toContain('TAG-01');
  expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
 });
 it('conserva cálculo si la ventana PDF se bloquea',async()=>{
  vi.spyOn(window,'open').mockReturnValue(null);await mount();await enterManualData();await click('Guardar cálculo');await click('PDF');expect(host.textContent).toContain('bloqueó la ventana');expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
 });
 it('permite editar y duplicar sin perder el original',async()=>{
  await mount();await enterManualData();await click('Guardar cálculo');
  await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Editar TAG-01"]')!.click());await click('Actualizar cálculo');expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
  await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Duplicar TAG-01"]')!.click());await click('Guardar cálculo');
  const items=JSON.parse(localStorage.getItem('cdc-project-v2')!).saved;expect(items.map((i:any)=>i.tag)).toEqual(['TAG-01','TAG-01-COPIA']);
 });
 it('migra datos anteriores, recalcula y conserva almacenamiento v1',async()=>{
  const original=JSON.stringify([{tag:'LEGACY',input:DEFAULT_INPUT,results:{recommendedMotorHp:.25}}]);localStorage.setItem('cdc-calculations-v1',original);
  await mount();expect(host.textContent).toContain('LEGACY');expect(host.textContent).toContain('migrados');expect(localStorage.getItem('cdc-calculations-v1')).toBe(original);expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved[0].version).toBe('2.1');
 });
 it('no sobrescribe almacenamiento ilegible',async()=>{localStorage.setItem('cdc-project-v2','invalid');await mount();expect(host.textContent).toContain('No se sobrescribirá');expect(localStorage.getItem('cdc-project-v2')).toBe('invalid');});
 it('relación comercial incompatible y datos ausentes tienen estado explícito',async()=>{
  localStorage.setItem('cdc-project-v2',JSON.stringify({x:{...DEFAULT_INPUT,speedMMin:1},saved:[],verify:true}));await mount();expect(host.textContent).toContain('Propuesta para variador de frecuencia');expect(host.textContent).toContain('NO EVALUABLE');
 });
});
