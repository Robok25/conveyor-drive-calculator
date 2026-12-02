export type ConveyorInput = {
  length:number; widthM:number; productLoadTotalKg:number; beltSurfaceMassKgPerM2:number;
  speedMMin:number; inclineDeg:number; sprocketTeeth:number; beltPitchMm:number;
  frictionCoefficient:number; motorRpm:number; externalRatio:number;
  reducerEfficiency:number; mechanicalEfficiency:number; serviceFactor:number;
  motorRatedPowerKw:number; gearboxRatio:number;
};
export type DriveResults = {
  sprocketPitchDiameterM:number; beltSpeedMps:number; conveyorRpm:number; requiredGearboxOutputRpm:number;
  theoreticalGearRatio:number; suggestedCommercialRatio:number; actualGearboxOutputRpm:number; actualBeltSpeedMMin:number;
  beltAreaM2:number; beltMassKg:number; movingMassKg:number; frictionForceN:number; inclineForceN:number;
  totalTangentialForceN:number; conveyorTorqueNm:number; gearboxTorqueNm:number; totalEfficiency:number;
  motorPowerKw:number; motorPowerHp:number; designTorqueNm:number; designPowerHp:number;
  recommendedMotorHp:number; recommendedMotorKw:number; motorRatedTorqueNm:number;
  availableConveyorTorqueNm:number; torqueMarginPercent:number; speedErrorPercent:number;
};
export const DEFAULT_INPUT:ConveyorInput={
  length:1.9,widthM:0.3,productLoadTotalKg:30,beltSurfaceMassKgPerM2:1.1,
  speedMMin:30,inclineDeg:0,sprocketTeeth:12,beltPitchMm:27.2,
  frictionCoefficient:0.3,motorRpm:1750,externalRatio:1,
  reducerEfficiency:0.8,mechanicalEfficiency:0.9,serviceFactor:1.25,
  motorRatedPowerKw:1.5,gearboxRatio:50
};
