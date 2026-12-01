import type { ConveyorInput, DriveResults, RequiredAgmaClass } from '../types';
const G = 9.80665;

/** Sumitomo Hyponic catalog v13, gearmotor Method A AGMA classification table. */
export function getRequiredAgmaClass(hoursPerDay:number, loadClass:ConveyorInput['agmaLoadClass']):RequiredAgmaClass {
  if (hoursPerDay <= 3) return loadClass === 'heavy' ? 'II' : 'I';
  if (hoursPerDay <= 10) return loadClass === 'uniform' ? 'I' : loadClass === 'moderate' ? 'II' : 'III';
  return loadClass === 'uniform' ? 'II' : loadClass === 'moderate' ? 'III' : 'not-rated';
}

export function calculateDrive(x:ConveyorInput):DriveResults {
  const L=Math.max(0,x.length), theta=x.inclineDeg*Math.PI/180, v=Math.max(0,x.speedMMin)/60;
  const productMassKg=x.productLoadTotalKg;
  const beltLinearMassKgPerM=x.beltSurfaceMassKgPerM2*x.widthM;
  const beltMassKg=2*beltLinearMassKgPerM*L, movingMassKg=productMassKg+beltMassKg;
  const frictionForceN=x.frictionCoefficient*movingMassKg*G*Math.cos(theta);
  const gravityForceN=productMassKg*G*Math.sin(theta);
  const signedSteadyForceN=frictionForceN+gravityForceN;
  const drivingForceN=Math.max(0,signedSteadyForceN), brakingForceN=Math.max(0,-signedSteadyForceN);
  const emptyAccelerationForceN=x.accelerationSeconds>0?beltMassKg*v/x.accelerationSeconds:0;
  const loadedAccelerationForceN=x.accelerationSeconds>0?movingMassKg*v/x.accelerationSeconds:0;
  const emptyFrictionForceN=x.frictionCoefficient*beltMassKg*G*Math.cos(theta);
  const emptyStartForceN=emptyFrictionForceN+emptyAccelerationForceN;
  const loadedStartForceN=drivingForceN+loadedAccelerationForceN;
  const governingStartForceN=x.startLoadMode==='empty'?emptyStartForceN:x.startLoadMode==='loaded'?loadedStartForceN:Math.max(emptyStartForceN,loadedStartForceN);
  const accelerationForceN=x.startLoadMode==='empty'?emptyAccelerationForceN:x.startLoadMode==='loaded'?loadedAccelerationForceN:Math.max(emptyAccelerationForceN,loadedAccelerationForceN);
  const pulleyRadiusM=x.pulleyDiameterMm/2000;
  const pulleyRpmRequired=pulleyRadiusM>0?v/(2*Math.PI*pulleyRadiusM)*60:0;
  const chainRatio=x.externalTransmissionType==='chain'&&x.driveSprocketTeeth>0?x.drivenSprocketTeeth/x.driveSprocketTeeth:1;
  const pulleyRatio=x.externalTransmissionType==='belt'&&x.drivePulleyMm>0?x.drivenPulleyMm/x.drivePulleyMm:1;
  const externalRatio=chainRatio*pulleyRatio;
  const actualTotalRatio=x.gearboxRatio*externalRatio;
  const gearboxOutputRpm=x.motorRpm/x.gearboxRatio;
  const finalPulleyRpm=x.motorRpm/actualTotalRatio;
  const actualBeltSpeedMMin=finalPulleyRpm*Math.PI*(x.pulleyDiameterMm/1000);
  const requiredTotalRatio=pulleyRpmRequired>0?x.motorRpm/pulleyRpmRequired:0;
  const pulleyTorqueNm=governingStartForceN*pulleyRadiusM;
  const emptyStartTorqueNm=emptyStartForceN*pulleyRadiusM, loadedStartTorqueNm=loadedStartForceN*pulleyRadiusM;
  const governingStartTorqueNm=governingStartForceN*pulleyRadiusM;
  const steadyPulleyTorqueNm=drivingForceN*pulleyRadiusM;
  const steadyPowerKw=drivingForceN*v/1000;
  const motorPowerKw=x.efficiency>0?steadyPowerKw/x.efficiency:0;
  const selectedMotorPowerKw=motorPowerKw;
  const requiredAgmaClass=getRequiredAgmaClass(x.hoursPerDay,x.agmaLoadClass);
  const requiredGearboxTorqueNm=externalRatio>0&&x.efficiency>0?steadyPulleyTorqueNm/(externalRatio*x.efficiency):0;
  const motorTorqueNm=x.motorRpm>0?9550*x.motorRatedPowerKw/x.motorRpm:0;
  const requiredOutputTorqueNm=steadyPulleyTorqueNm;
  const availablePulleyTorqueNm=motorTorqueNm*actualTotalRatio*x.efficiency;
  const torqueMarginPercent=requiredOutputTorqueNm>0?(availablePulleyTorqueNm/requiredOutputTorqueNm-1)*100:0;
  const speedErrorPercent=x.speedMMin>0?(actualBeltSpeedMMin-x.speedMMin)/x.speedMMin*100:0;
  return {productMassKg,beltMassKg,movingMassKg,frictionForceN,gravityForceN,signedSteadyForceN,drivingForceN,brakingForceN,accelerationForceN,
    startDesignForceN:governingStartForceN,emptyStartForceN,loadedStartForceN,governingStartForceN,emptyStartTorqueNm,loadedStartTorqueNm,governingStartTorqueNm,
    requiredAgmaClass,requiredGearboxTorqueNm,pulleyRpmRequired,gearboxOutputRpm,finalPulleyRpm,actualBeltSpeedMMin,requiredTotalRatio,actualTotalRatio,
    chainRatio,pulleyRatio,pulleyTorqueNm,steadyPulleyTorqueNm,steadyPowerKw,motorPowerKw,selectedMotorPowerKw,motorTorqueNm,requiredOutputTorqueNm,
    availablePulleyTorqueNm,torqueMarginPercent,speedErrorPercent};
}

export function validateInput(x:ConveyorInput):string[] {
  const errors:string[]=[];
  const positive:(keyof ConveyorInput)[]=['length','widthM','speedMMin','pulleyDiameterMm','efficiency','motorRatedPowerKw','motorRpm','gearboxRatio'];
  if(x.externalTransmissionType==='chain')positive.push('driveSprocketTeeth','drivenSprocketTeeth');
  if(x.externalTransmissionType==='belt')positive.push('drivePulleyMm','drivenPulleyMm');
  for(const k of positive)if(!Number.isFinite(x[k])||Number(x[k])<=0)errors.push(`${String(k)} debe ser mayor que cero.`);
  if(x.productLoadTotalKg<0||x.beltSurfaceMassKgPerM2<0)errors.push('Las cargas no pueden ser negativas.');
  if(x.frictionCoefficient<0)errors.push('El coeficiente de fricción no puede ser negativo.');
  if(x.accelerationSeconds<=0)errors.push('El tiempo de aceleración debe ser mayor que cero.');
  if(x.startsPerHour<0)errors.push('Los arranques por hora no pueden ser negativos.');
  if(x.hoursPerDay<=0||x.hoursPerDay>24)errors.push('Las horas de operación deben estar entre 0 y 24.');
  if(x.efficiency>1)errors.push('La eficiencia debe expresarse entre 0 y 1.');
  if(x.inclineDeg<=-90||x.inclineDeg>=90)errors.push('La inclinación debe estar entre -90° y 90°.');
  return errors;
}
