import type {ConveyorInput,DriveResults} from '../types';
const G=9.80665;
export function requiredAgmaClass(hoursPerDay:number,loadClass:ConveyorInput['agmaLoadClass']):'I'|'II'|'III'|'not-rated' {\n if(hoursPerDay<=3) return loadClass==='heavy'?'II':'I';\n if(hoursPerDay<=10) return loadClass==='uniform'?'I':loadClass==='moderate'?'II':'III';\n return loadClass==='uniform'?'II':loadClass==='moderate'?'III':'not-rated';\n}\nexport function calculateDrive(x:ConveyorInput):DriveResults {
 const L=Math.max(0,x.length),theta=x.inclineDeg*Math.PI/180,v=Math.max(0,x.speedMMin)/60;
 const productMassKg=x.productLoadTotalKg;
 const beltLinearMassKgPerM=x.beltSurfaceMassKgPerM2*x.widthM;
 const beltMassKg=2*beltLinearMassKgPerM*L,movingMassKg=productMassKg+beltMassKg;
 const frictionForceN=x.frictionCoefficient*movingMassKg*G*Math.cos(theta),gravityForceN=productMassKg*G*Math.sin(theta);
 const signedSteadyForceN=frictionForceN+gravityForceN,drivingForceN=Math.max(0,signedSteadyForceN),brakingForceN=Math.max(0,-signedSteadyForceN);
 const emptyMovingMassKg=beltMassKg;
 const emptyAccelerationForceN=x.accelerationSeconds>0?emptyMovingMassKg*v/x.accelerationSeconds:0;
 const loadedAccelerationForceN=x.accelerationSeconds>0?movingMassKg*v/x.accelerationSeconds:0;
 const emptyFrictionForceN=x.frictionCoefficient*emptyMovingMassKg*G*Math.cos(theta);
 const emptyStartForceN=emptyFrictionForceN+emptyAccelerationForceN;
 const loadedStartForceN=drivingForceN+loadedAccelerationForceN;
 const governingStartForceN=x.startLoadMode==='empty'?emptyStartForceN:x.startLoadMode==='loaded'?loadedStartForceN:Math.max(emptyStartForceN,loadedStartForceN);
 const accelerationForceN=x.startLoadMode==='empty'?emptyAccelerationForceN:x.startLoadMode==='loaded'?loadedAccelerationForceN:Math.max(emptyAccelerationForceN,loadedAccelerationForceN);
 const startDesignForceN=governingStartForceN;
 const radius=x.pulleyDiameterMm/2000,pulleyRpmRequired=radius>0?v/(2*Math.PI*radius)*60:0;
 const chainRatio=x.externalTransmissionType==='chain'&&x.driveSprocketTeeth>0?x.drivenSprocketTeeth/x.driveSprocketTeeth:1,pulleyRatio=x.externalTransmissionType==='belt'&&x.drivePulleyMm>0?x.drivenPulleyMm/x.drivePulleyMm:1;
 const actualTotalRatio=x.gearboxRatio*chainRatio*pulleyRatio,gearboxOutputRpm=x.motorRpm/x.gearboxRatio;
 const finalPulleyRpm=actualTotalRatio>0?x.motorRpm/actualTotalRatio:0,actualBeltSpeedMMin=finalPulleyRpm*Math.PI*(x.pulleyDiameterMm/1000);
 const requiredTotalRatio=pulleyRpmRequired>0?x.motorRpm/pulleyRpmRequired:0,pulleyTorqueNm=startDesignForceN*radius;
 const emptyStartTorqueNm=emptyStartForceN*radius,loadedStartTorqueNm=loadedStartForceN*radius,governingStartTorqueNm=governingStartForceN*radius;
 const steadyPulleyTorqueNm=drivingForceN*radius;
 const requiredAgmaClass=requiredAgmaClass(x.hoursPerDay,x.agmaLoadClass);
 const steadyPowerKw=drivingForceN*v/1000,motorPowerKw=x.efficiency>0?steadyPowerKw/x.efficiency:0,selectedMotorPowerKw=motorPowerKw*requiredServiceFactor;
 const selectionPowerKw=selectedMotorPowerKw;
 const motorTorqueNm=x.motorRpm>0?9550*x.motorRatedPowerKw/x.motorRpm:0,requiredOutputTorqueNm=steadyPulleyTorqueNm;
 const availablePulleyTorqueNm=motorTorqueNm*actualTotalRatio*x.efficiency;
 const torqueMarginPercent=requiredOutputTorqueNm>0?(availablePulleyTorqueNm/requiredOutputTorqueNm-1)*100:0;
 const speedErrorPercent=x.speedMMin>0?(actualBeltSpeedMMin-x.speedMMin)/x.speedMMin*100:0;
 return {productMassKg,beltMassKg,movingMassKg,frictionForceN,gravityForceN,signedSteadyForceN,drivingForceN,brakingForceN,accelerationForceN,startDesignForceN,emptyStartForceN,loadedStartForceN,governingStartForceN,emptyStartTorqueNm,loadedStartTorqueNm,governingStartTorqueNm,requiredAgmaClass,requiredGearboxTorqueNm,pulleyRpmRequired,gearboxOutputRpm,finalPulleyRpm,actualBeltSpeedMMin,requiredTotalRatio,actualTotalRatio,chainRatio,pulleyRatio,pulleyTorqueNm,steadyPulleyTorqueNm,steadyPowerKw,motorPowerKw,selectedMotorPowerKw,motorTorqueNm,requiredOutputTorqueNm,availablePulleyTorqueNm,torqueMarginPercent,speedErrorPercent};
}
export function validateInput(x:ConveyorInput):string[]{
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