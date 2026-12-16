import {describe,it,expect} from 'vitest';
import {unzipSync,strFromU8} from 'fflate';
import {makeWorkbook,type SavedCalculation} from './exportPdf';
import {calculateDrive,MODEL_VERSION} from '../calculations/drive';
import {DEFAULT_INPUT,EMPTY_COMMERCIAL} from '../types';
describe('Excel OOXML',()=>{it('genera tres hojas con números y texto literal, sin fórmulas',async()=>{const item:SavedCalculation={id:'1',tag:'=1+1',input:DEFAULT_INPUT,results:calculateDrive(DEFAULT_INPUT),version:MODEL_VERSION,createdAt:'2026-01-01',source:'A & B',commercial:EMPTY_COMMERCIAL,verification:null,duty:''};const bytes=await makeWorkbook({projectName:'Proyecto'},[item]);const files=unzipSync(bytes);expect(Object.keys(files)).toHaveLength(7);const sheet=strFromU8(files['xl/worksheets/sheet1.xml']);expect(sheet).toContain('=1+1');expect(sheet).toContain('A &amp; B');expect(sheet).not.toContain('<f>');expect(sheet).toContain('<v>1.9</v>');});});
