// @vitest-environment jsdom
import {act} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
import App from './App';
import {DEFAULT_INPUT} from './types';
let root:Root,host:HTMLDivElement;
async function mount(){await act(async()=>root.render(<App/>));}
async function click(text:string){
 const b=[...host.querySelectorAll<HTMLButtonElement>('button')].find(v=>v.textContent?.includes(text));
 if(!b)throw Error('Falta botón: '+text);
 await act(async()=>b.click());
}
async function input(id:string,value:string){
 const el=host.querySelector<HTMLInputElement>('#'+id);
 if(!el)throw Error('Falta entrada: '+id);
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
}
async function select(label:string,value:string){
 const el=host.querySelector<HTMLSelectElement>('select[aria-label="'+label+'"]');
 if(!el)throw Error('Falta selector '+label);
 await act(async()=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));});
}
async function manualCase(){
 await select('Fabricante','manual');
 for(const [key,value] of Object.entries({length:'1.9',widthM:'0.3',productLoadTotalKg:'30',speedMMin:'30',beltSurfaceMassKgPerM2:'1.1',beltPitchMm:'27.2',sprocketTeeth:'12'}))await input(key,value);
}
beforeEach(()=>{(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;localStorage.clear();host=document.createElement('div');document.body.append(host);root=createRoot(host);vi.spyOn(window,'confirm').mockReturnValue(true);});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.restoreAllMocks();});
describe('flujo completo de expediente',()=>{
 it('arranca con los campos obligatorios vacíos, sin cálculo de ejemplo',async()=>{
  await mount();for(const key of ['length','widthM','productLoadTotalKg','speedMMin','beltSurfaceMassKgPerM2','beltPitchMm','sprocketTeeth'])expect(host.querySelector<HTMLInputElement>('#'+key)?.value).toBe('');
  expect(host.textContent).toContain('Información del proyecto');expect(host.textContent).toContain('Expediente de equipos');expect(host.textContent).toContain('Completa los datos para visualizar');
 });
 it('calcula con entrada manual y muestra propuesta, comparador y variador',async()=>{
  await mount();await manualCase();expect(host.textContent).toContain('Propuesta de motorreductor');expect(host.textContent).toContain('Seleccionar');
  expect(host.textContent).toContain('HP');expect(host.textContent).toContain('Frecuencia');
  await click('Calcular y revisar');expect(host.textContent).toContain('Resultados recalculados');
 });
 it('guarda el motorreductor elegido y produce PDF profesional',async()=>{
  const printed={opener:null,document:{open:vi.fn(),write:vi.fn(),close:vi.fn()}};
  vi.spyOn(window,'open').mockReturnValue(printed as unknown as Window);
  await mount();await manualCase();
  const variants=host.querySelectorAll<HTMLButtonElement>('.comparison-choice');expect(variants.length).toBeGreaterThanOrEqual(1);
  const powers=host.querySelector<HTMLSelectElement>('select[aria-label="Potencia del motor"]')!;
  const ratios=host.querySelector<HTMLSelectElement>('select[aria-label="Relación del reductor"]')!;
  expect(powers).not.toBeNull();expect(ratios).not.toBeNull();
  const minHp=Number(powers.options[0].value);const chosenHp=Number(powers.options[1].value);
  await select('Potencia del motor',String(chosenHp));
  expect(Number(powers.value)).toBe(chosenHp);expect(chosenHp).toBeGreaterThan(minHp);
  await click('Agregar equipo al expediente');
  const saved=JSON.parse(localStorage.getItem('cdc-project-v2')!);
  expect(saved.saved).toHaveLength(1);
  expect(saved.saved[0].selectedRatio).toBeGreaterThan(0);
  expect(saved.saved[0].results.selected.ratio).toBe(saved.saved[0].selectedRatio);
  expect(saved.saved[0].results.selected.motorHp).toBe(chosenHp);
  await act(async()=>{root.unmount();root=createRoot(host);root.render(<App/>);});
  expect(host.textContent).toContain('EQ-01');
  await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Editar EQ-01"]')!.click());
  expect(Number(host.querySelector<HTMLSelectElement>('select[aria-label="Potencia del motor"]')?.value)).toBe(chosenHp);
  await click('PDF');
  expect(printed.document.write).toHaveBeenCalled();
  const report=printed.document.write.mock.calls[0][0] as string;
  expect(report).toContain('MOTORREDUCTOR ELEGIDO PARA PEDIMENTO');
  expect(report).toContain('Operación con variador de frecuencia');
  expect(report).toContain('EQ-01');
  expect(report).not.toContain('Velocidad de banda a 40 Hz');
  expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
 });
 it('permite editar y duplicar un equipo y conserva dos propuestas',async()=>{
  await mount();await manualCase();await click('Agregar equipo al expediente');
  await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Editar EQ-01"]')!.click());
  await click('Actualizar equipo');expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
  await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Duplicar EQ-01"]')!.click());
  await click('Agregar equipo al expediente');
  expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved.map((v:any)=>v.tag)).toEqual(['EQ-01','EQ-01-COPIA']);
 });
 it('nuevo proyecto requiere confirmación y borra los equipos y las entradas',async()=>{
  await mount();await manualCase();await click('Agregar equipo al expediente');
  await click('Nuevo proyecto / Restablecer todo');
  expect(window.confirm).toHaveBeenCalled();expect(host.querySelector<HTMLInputElement>('#length')?.value).toBe('');
  expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(0);
 });
 it('cancelar restablecimiento conserva el proyecto',async()=>{
  await mount();await manualCase();await click('Agregar equipo al expediente');vi.mocked(window.confirm).mockReturnValue(false);
  await click('Nuevo proyecto / Restablecer todo');expect(JSON.parse(localStorage.getItem('cdc-project-v2')!).saved).toHaveLength(1);
 });
 it('catalogo Intralox carga serie, modelo, material y sprocket, y bloquea ancho fijo',async()=>{
  await mount();await select('Fabricante','intralox');await select('Serie','1000');await select('Modelo','s1000mw');
  expect(host.textContent).toContain('paso de');const selectMaterial=host.querySelector<HTMLSelectElement>('select[aria-label="Material"]')!;
  const m=[...selectMaterial.options].find(x=>x.value.startsWith('Acetal 37 mm'));expect(m).toBeDefined();
  await select('Material',m!.value);
  expect(host.querySelector<HTMLInputElement>('#widthM')?.disabled).toBe(true);
  expect(host.querySelector<HTMLInputElement>('#beltSurfaceMassKgPerM2')).toBeNull();
  expect(host.querySelector<HTMLInputElement>('#widthM')?.value).toBe('0.037');
 });
 it('recupera expediente previo, pero inicia una captura nueva vacía',async()=>{
  localStorage.setItem('cdc-calculations-v1',JSON.stringify([{tag:'LEGACY',input:DEFAULT_INPUT}]));
  await mount();expect(host.textContent).toContain('LEGACY');expect(host.querySelector<HTMLInputElement>('#length')?.value).toBe('');
  expect(localStorage.getItem('cdc-calculations-v1')).not.toBeNull();
 });
 it('no sobrescribe un expediente ilegible',async()=>{
  localStorage.setItem('cdc-project-v2','invalid');await mount();expect(host.textContent).toContain('No se pudo leer');expect(localStorage.getItem('cdc-project-v2')).toBe('invalid');
 });
 it('permite elegir potencia y relación independientes dentro de límites válidos',async()=>{
  await mount();await manualCase();await input('speedMMin','20');
  const power=host.querySelector<HTMLSelectElement>('select[aria-label="Potencia del motor"]')!;
  const ratio=host.querySelector<HTMLSelectElement>('select[aria-label="Relación del reductor"]')!;
  expect(ratio.options.length).toBeGreaterThan(1);
  const hp=Number(power.options[1].value);
  const newRatio=Number(ratio.options[0].value);
  await select('Potencia del motor',String(hp));
  await select('Relación del reductor',String(newRatio));
  expect(Number(ratio.value)).toBe(newRatio);
  expect(host.textContent).toContain('Frecuencia para objetivo');
  await click('Agregar equipo al expediente');
  const result=JSON.parse(localStorage.getItem('cdc-project-v2')!).saved[0];
  expect(result.results.selected.ratio).toBe(newRatio);
  expect(result.results.selected.motorHp).toBeGreaterThanOrEqual(Number(power.options[0]?.value||0));
  expect(result.results.selected.hzRequired).toBeLessThanOrEqual(60);
 });

});