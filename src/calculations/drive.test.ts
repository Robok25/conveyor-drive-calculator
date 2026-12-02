import {describe,it,expect} from 'vitest';
import {calculateDrive,validateInput} from './drive';
import {DEFAULT_INPUT} from '../types';
describe('modelo de banda modular basado en hoja de cálculo',()=>{
 it('uses the provided workbook defaults',()=>{expect(DEFAULT_INPUT.length).toBe(1.9);expect(DEFAULT_INPUT.widthM).toBe(0.3);expect(DEFAULT_INPUT.productLoadTotalKg).toBe(30);expect(DEFAULT_INPUT.sprocketTeeth).toBe(12);expect(DEFAULT_INPUT.beltPitchMm).toBe(27.2);});
 it('calculates pitch diameter from belt pitch and sprocket teeth',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.sprocketPitchDiameterM).toBeCloseTo(0.0272/(Math.sin(Math.PI/12)*1000),8);});
 it('calculates belt area and mass for both strands',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.beltAreaM2).toBeCloseTo(2*1.9*0.3);expect(r.beltMassKg).toBeCloseTo(2*1.9*0.3*1.1);});
 it('calculates required conveyor rpm and reduction ratio',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.conveyorRpm).toBeCloseTo(30/(Math.PI*r.sprocketPitchDiameterM));expect(r.theoreticalGearRatio).toBeCloseTo(1750/r.conveyorRpm);});
 it('uses mechanical efficiency in reducer output torque',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.gearboxTorqueNm).toBeCloseTo(r.conveyorTorqueNm/(DEFAULT_INPUT.externalRatio*DEFAULT_INPUT.mechanicalEfficiency));});
 it('applies both efficiencies to motor power',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.totalEfficiency).toBeCloseTo(0.8*0.9);expect(r.motorPowerKw).toBeCloseTo(r.totalTangentialForceN*(30/60)/1000/0.72);});
 it('applies the entered service factor to design torque and power',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.designTorqueNm).toBeCloseTo(r.gearboxTorqueNm*1.25);expect(r.designPowerHp).toBeCloseTo(r.motorPowerHp*1.25);});
 it('converts negative inclination into a negative gravity component',()=>{const r=calculateDrive({...DEFAULT_INPUT,inclineDeg:-10});expect(r.inclineForceN).toBeLessThan(0);});
 it('calculates the actual belt speed from a standard ratio',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.actualBeltSpeedMMin).toBeCloseTo((1750/r.suggestedCommercialRatio)*Math.PI*r.sprocketPitchDiameterM);});
 it('rejects efficiencies above 100 percent',()=>expect(validateInput({...DEFAULT_INPUT,reducerEfficiency:1.2}).length).toBeGreaterThan(0));
 it('rejects service factors below one',()=>expect(validateInput({...DEFAULT_INPUT,serviceFactor:0.9}).length).toBeGreaterThan(0));
});
