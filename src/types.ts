export type ConveyorInput = {
  length:number; widthM:number; productLoadTotalKg:number; beltSurfaceMassKgPerM2:number;
  speedMMin:number; inclineDeg:number; sprocketTeeth:number; beltPitchMm:number;
  frictionCoefficient:number; motorRpm:number; externalRatio:number;
  reducerEfficiency:number; mechanicalEfficiency:number; serviceFactor:number;
  returnFriction:number; beltLengthOverrideM:number; accumulatedMassKg:number;
  productFriction:number; extraResistanceN:number; accelerationTimeS:number;
  rotatingEquivalentMassKg:number; startFrictionFactor:number;
  speedTolerancePercent:number; customRatio:number;
};
export const DEFAULT_INPUT:ConveyorInput={
  length:1.9,widthM:0.3,productLoadTotalKg:30,beltSurfaceMassKgPerM2:1.1,
  speedMMin:30,inclineDeg:0,sprocketTeeth:12,beltPitchMm:27.2,
  frictionCoefficient:0.3,motorRpm:1750,externalRatio:1,
  reducerEfficiency:0.8,mechanicalEfficiency:0.9,serviceFactor:1.25,
  returnFriction:0.3,beltLengthOverrideM:0,accumulatedMassKg:0,productFriction:0.3,
  extraResistanceN:0,accelerationTimeS:2,rotatingEquivalentMassKg:0,startFrictionFactor:1.2,
  speedTolerancePercent:5,customRatio:0,
};
export type Candidate = {ratio:number;outputRpm:number;speedMMin:number;speedErrorPercent:number;
  motorPowerKw:number;designPowerKw:number;startTorqueNm:number;requiredMotorHp:number;
  motorHp:number|null;availableOutputTorqueNm:number|null;designMarginPercent:number|null;speedOk:boolean;eligible:boolean;
  hzRequired:number;speedAt40MMin:number;vfdFeasible:boolean;theoretical:boolean};
export type DriveResults = {
  sprocketPitchDiameterM:number; advanceM:number; effectiveRadiusM:number;beltSpeedMps:number; conveyorRpm:number;
  requiredGearboxOutputRpm:number; theoreticalGearRatio:number;
  beltLengthM:number; beltAreaM2:number; beltMassKg:number; movingMassKg:number;
  upperFrictionN:number;returnFrictionN:number;accumulationForceN:number;frictionForceN:number;inclineForceN:number;
  totalTangentialForceN:number;startForceN:number;conveyorTorqueNm:number;gearboxTorqueNm:number;
  totalEfficiency:number;motorPowerKw:number|null;motorPowerHp:number|null;designTorqueNm:number|null;
  designPowerHp:number|null;startTorqueNm:number|null;regime:'motor'|'braking'|'neutral';
  loadPowerKw:number; candidates:Candidate[];selected:Candidate|null;nearest:Candidate|null;
};
export type CommercialInput = {
  source:string; motorKw:number|null; outputRpm:number|null; nominalTorqueNm:number|null;
  peakTorqueNm:number|null; manufacturerFactor:number|null; requiredManufacturerFactor:number|null;
  thermalOutputKw:number|null; radialRequiredN:number|null; radialAllowedN:number|null;
  axialRequiredN:number|null; axialAllowedN:number|null;
};
export const EMPTY_COMMERCIAL:CommercialInput={source:'',motorKw:null,outputRpm:null,nominalTorqueNm:null,
  peakTorqueNm:null,manufacturerFactor:null,requiredManufacturerFactor:null,thermalOutputKw:null,
  radialRequiredN:null,radialAllowedN:null,axialRequiredN:null,axialAllowedN:null};
export type Check={label:string;required:number|null;available:number|null;unit:string;status:'pass'|'fail'|'unknown';note?:string};
export type Verification={checks:Check[];status:'fail'|'partial'|'pass'};
