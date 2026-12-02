import {describe,it,expect} from 'vitest';
import {recommendHyponic} from './hyponicSelection';
import {calculateDrive} from './drive';
import {DEFAULT_INPUT} from '../types';
describe('selección preliminar de catálogo Hyponic',()=>{
 it('returns catalog candidates that meet workbook design torque, service factor and output speed',()=>{
  const r=calculateDrive(DEFAULT_INPUT);const list=recommendHyponic(DEFAULT_INPUT,r);
  expect(list.length).toBeGreaterThan(0);
  expect(list.every(q=>q.candidate.outputTorqueNm>=r.designTorqueNm)).toBe(true);
  expect(list.every(q=>q.candidate.serviceFactor>=DEFAULT_INPUT.serviceFactor)).toBe(true);
  expect(list.every(q=>Math.abs(q.speedErrorPercent)<=10)).toBe(true);
 });
 it('does not return false candidates when motor speed is outside the transcribed catalog input speed',()=>{
  const x={...DEFAULT_INPUT,motorRpm:1450};expect(recommendHyponic(x,calculateDrive(x))).toEqual([]);
 });
});
