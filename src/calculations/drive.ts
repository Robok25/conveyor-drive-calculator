import type {ConveyorInput,DriveResults} from '../types';
const G=9.80665;
const MOTOR_SIZES_KW=[0.06,0.09,0.12,0.18,0.25,0.37,0.55,0.75,1.1,1.5,2.2,3,4,5.5,7.5,11,15,18.5,22,30,37,45,55,75,90,110,132,160,200,250];
export function recommendedServiceFactor(hoursPerDay:number,loadClass:ConveyorInput['agmaLoadClass']):number {
 const row=hoursPerDay<=0.5?0:hoursPerDay<=3?1:hoursPerDay<=10?2:3;
 const table={uniform:[0.5,0.8,1.0,1.25],moderate:[0.8,1.0,1.25,1.5],heavy:[1.25,1.5,1.75,2.0]} as const;
 return table[loadClass][row];
}
export function calculateDrive(x:ConveyorInput):DriveResults {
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
 const requiredServiceFactor=recommendedServiceFactor(x.hoursPerDay,x.agmaLoadClass);
 const steadyPowerKw=drivingForceN*v/1000,motorPowerKw=x.efficiency>0?steadyPowerKw/x.efficiency:0,selectedMotorPowerKw=motorPowerKw*requiredServiceFactor;
 const selectionPowerKw=selectedMotorPowerKw;
 const recommendedMotorKw=MOTOR_SIZES_KW.find(k=>k>=selectedMotorPowerKw)??MOTOR_SIZES_KW[MOTOR_SIZES_KW.length-1];
 const motorTorqueNm=x.motorRpm>0?9550*recommendedMotorKw/x.motorRpm:0,requiredOutputTorqueNm=x.efficiency>0?pulleyTorqueNm/x.efficiency:0;
 const availablePulleyTorqueNm=motorTorqueNm*actualTotalRatio*x.efficiency;
 const torqueMarginPercent=requiredOutputTorqueNm>0?(availablePulleyTorqueNm/requiredOutputTorqueNm-1)*100:0;
 const speedErrorPercent=x.speedMMin>0?(actualBeltSpeedMMin-x.speedMMin)/x.speedMMin*100:0;
 return {productMassKg,beltMassKg,movingMassKg,frictionForceN,gravityForceN,signedSteadyForceN,drivingForceN,brakingForceN,accelerationForceN,startDesignForceN,emptyStartForceN,loadedStartForceN,governingStartForceN,emptyStartTorqueNm,loadedStartTorqueNm,governingStartTorqueNm,requiredServiceFactor,selectionPowerKw,pulleyRpmRequired,gearboxOutputRpm,finalPulleyRpm,actualBeltSpeedMMin,requiredTotalRatio,actualTotalRatio,chainRatio,pulleyRatio,pulleyTorqueNm,steadyPowerKw,motorPowerKw,selectedMotorPowerKw,recommendedMotorKw,motorTorqueNm,requiredOutputTorqueNm,availablePulleyTorqueNm,torqueMarginPercent,speedErrorPercent};
}
export function validateInput(x:ConveyorInput):string[]{
 const errors:string[]=[];
 const positive:(keyof ConveyorInput)[]=['length','widthM','speedMMin','pulleyDiameterMm','efficiency','motorRpm','gearboxRatio'];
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