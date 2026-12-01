export type ExternalTransmissionType = 'direct' | 'chain' | 'belt';
export type StartLoadMode = 'empty' | 'loaded' | 'both';
export type AgmaLoadClass = 'uniform' | 'moderate' | 'heavy';
export type RequiredAgmaClass = 'I' | 'II' | 'III' | 'not-rated';
export type ConveyorInput = {
  externalTransmissionType: ExternalTransmissionType; startLoadMode: StartLoadMode;
  startsPerHour: number; agmaLoadClass: AgmaLoadClass; hoursPerDay: number;
  length: number; widthM: number; inclineDeg: number; productLoadTotalKg: number;
  beltSurfaceMassKgPerM2: number; speedMMin: number; frictionCoefficient: number;
  accelerationSeconds: number; pulleyDiameterMm: number; efficiency: number;
  motorRatedPowerKw: number; motorRpm: number; gearboxRatio: number;
  driveSprocketTeeth: number; drivenSprocketTeeth: number; drivePulleyMm: number; drivenPulleyMm: number;
};
export type DriveResults = {
  productMassKg:number; beltMassKg:number; movingMassKg:number; frictionForceN:number;
  gravityForceN:number; signedSteadyForceN:number; drivingForceN:number; brakingForceN:number;
  accelerationForceN:number; startDesignForceN:number; emptyStartForceN:number; loadedStartForceN:number; governingStartForceN:number;
  emptyStartTorqueNm:number; loadedStartTorqueNm:number; governingStartTorqueNm:number;
  requiredAgmaClass:RequiredAgmaClass; requiredGearboxTorqueNm:number; pulleyRpmRequired:number;
  gearboxOutputRpm:number; finalPulleyRpm:number; actualBeltSpeedMMin:number; requiredTotalRatio:number; actualTotalRatio:number;
  chainRatio:number; pulleyRatio:number; pulleyTorqueNm:number; steadyPulleyTorqueNm:number; steadyPowerKw:number;
  motorPowerKw:number; selectedMotorPowerKw:number; motorTorqueNm:number; requiredOutputTorqueNm:number;
  availablePulleyTorqueNm:number; torqueMarginPercent:number; speedErrorPercent:number;
};
export const DEFAULT_INPUT:ConveyorInput = {
  externalTransmissionType:'direct', startLoadMode:'both', startsPerHour:6, agmaLoadClass:'moderate', hoursPerDay:8,
  length:5, widthM:0.6, inclineDeg:0, productLoadTotalKg:100, beltSurfaceMassKgPerM2:6.67,
  speedMMin:10, frictionCoefficient:0.04, accelerationSeconds:2, pulleyDiameterMm:200, efficiency:0.85,
  motorRatedPowerKw:1.5, motorRpm:1750, gearboxRatio:50, driveSprocketTeeth:15, drivenSprocketTeeth:15,
  drivePulleyMm:100, drivenPulleyMm:100
};
