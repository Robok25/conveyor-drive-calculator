import {describe,it,expect} from 'vitest';
import {calculateDrive,validateInput,recommendedServiceFactor} from './drive';
import {DEFAULT_INPUT} from '../types';
describe('drive model',()=>{
 it('calculates a positive drive estimate for normal operation',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.selectedMotorPowerKw).toBeGreaterThan(0);expect(r.requiredTotalRatio).toBeGreaterThan(0);});
 it('reports zero gravity component on level conveyors',()=>expect(calculateDrive(DEFAULT_INPUT).gravityForceN).toBeCloseTo(0));
 it('detects downhill braking force when gravity exceeds friction',()=>{const r=calculateDrive({...DEFAULT_INPUT,inclineDeg:-20,frictionCoefficient:0.01});expect(r.brakingForceN).toBeGreaterThan(0);});
 it('uses direct shaft connection without an external ratio',()=>{const r=calculateDrive({...DEFAULT_INPUT,externalTransmissionType:'direct'});expect(r.chainRatio).toBe(1);expect(r.pulleyRatio).toBe(1);expect(r.actualTotalRatio).toBeCloseTo(DEFAULT_INPUT.gearboxRatio);});
 it('calculates chain and sprocket ratio only when selected',()=>{const r=calculateDrive({...DEFAULT_INPUT,externalTransmissionType:'chain',driveSprocketTeeth:15,drivenSprocketTeeth:30,drivePulleyMm:100,drivenPulleyMm:200});expect(r.chainRatio).toBe(2);expect(r.pulleyRatio).toBe(1);expect(r.actualTotalRatio).toBeCloseTo(100);});
 it('calculates belt and pulley ratio only when selected',()=>{const r=calculateDrive({...DEFAULT_INPUT,externalTransmissionType:'belt',driveSprocketTeeth:15,drivenSprocketTeeth:30,drivePulleyMm:100,drivenPulleyMm:200});expect(r.chainRatio).toBe(1);expect(r.pulleyRatio).toBe(2);expect(r.actualTotalRatio).toBeCloseTo(100);});
 it('selects a standard motor rating not below the calculated power',()=>{const r=calculateDrive(DEFAULT_INPUT);expect(r.recommendedMotorKw).toBeGreaterThanOrEqual(r.selectedMotorPowerKw);});
 it('uses total uniformly distributed product load without requiring kg/m input',()=>{const r=calculateDrive({...DEFAULT_INPUT,length:10,productLoadTotalKg:500});expect(r.productMassKg).toBeCloseTo(500);});
 it('converts belt areal mass to linear mass using belt width and both belt strands',()=>{const r=calculateDrive({...DEFAULT_INPUT,length:10,widthM:0.5,beltSurfaceMassKgPerM2:8});expect(r.beltMassKg).toBeCloseTo(80);});
 it('calculates empty start without product resistance',()=>{const r=calculateDrive({...DEFAULT_INPUT,startLoadMode:'empty'});const emptyFriction=DEFAULT_INPUT.frictionCoefficient*r.beltMassKg*9.80665;expect(r.emptyStartForceN).toBeGreaterThan(emptyFriction);expect(r.loadedStartForceN).toBeGreaterThan(r.emptyStartForceN);expect(r.governingStartForceN).toBeCloseTo(r.emptyStartForceN);});
 it('uses the more demanding condition when both start modes are possible',()=>{const r=calculateDrive({...DEFAULT_INPUT,startLoadMode:'both'});expect(r.governingStartForceN).toBe(Math.max(r.emptyStartForceN,r.loadedStartForceN));});
 it('uses Sumitomo recommended service factors by hours and AGMA load class',()=>{expect(recommendedServiceFactor(8,'uniform')).toBe(1);expect(recommendedServiceFactor(8,'moderate')).toBe(1.25);expect(recommendedServiceFactor(8,'heavy')).toBe(1.75);expect(recommendedServiceFactor(24,'moderate')).toBe(1.5);});
 it('does not accept invalid operating hours',()=>expect(validateInput({...DEFAULT_INPUT,hoursPerDay:25}).length).toBeGreaterThan(0));
 it('validates impossible efficiency',()=>expect(validateInput({...DEFAULT_INPUT,efficiency:1.2}).length).toBeGreaterThan(0));
});