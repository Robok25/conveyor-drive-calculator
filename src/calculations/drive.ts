import type {ConveyorInput,DriveResults} from '../types';
const G=9.80665;
export function calculateDrive(x:ConveyorInput):DriveResults {
 const L=Math.max(0,x.length),theta=x.inclineDeg*Math.PI/180,v=Math.max(0,x.speedMMin)/60;
 const productMassKg=x.productLoadKgPerM*L;
 const beltMassKg=2*x.beltMassKgPerM*L;
 const movingMassKg=productMassKg+beltMassKg;
 const frictionForceN=x.frictionCoefficient*movingMassKg*G*Math.cos(theta);
 const gravityForceN=productMassKg*G*Math.sin(theta);
 const signedSteadyForceN=frictionForceN+gravityForceN;
 const drivingForceN=Math.max(0,signedSteadyForceN);
 const brakingForceN=Math.max(0,-signedSteadyForceN);
 const accelerationForceN=x.accelerationSeconds>0?movingMassKg*v/x.accelerationSeconds:0;
 const startDesignForceN=(drivingForceN+accelerationForceN)*x.startFactor;
 const radius=x.pulleyDiameterMm/2000;
 const pulleyRpmRequired=radius>0?v/(2*Math.PI*radius)*60:0;
 const chainRatio=x.driveSprocketTeeth>0?x.drivenSprocketTeeth/x.driveSprocketTeeth:0;
 const pulleyRatio=x.drivePulleyMm>0?x.drivenPulleyMm/x.drivePulleyMm:0;
 const actualTotalRatio=x.gearboxRatio*chainRatio*pulleyRatio;
 const gearboxOutputRpm=x.motorRpm/x.gearboxRatio;
 const finalPulleyRpm=actualTotalRatio>0?x.motorRpm/actualTotalRatio:0;
 const actualBeltSpeedMMin=finalPulleyRpm*Math.PI*(x.pulleyDiameterMm/1000);
 const requiredTotalRatio=pulleyRpmRequired>0?x.motorRpm/pulleyRpmRequired:0;
 const pulleyTorqueNm=startDesignForceN*radius;
 const steadyPowerKw=drivingForceN*v/1000;
 const motorPowerKw=x.efficiency>0?steadyPowerKw/x.efficiency:0;
 const selectedMotorPowerKw=motorPowerKw*x.serviceFactor;
 const motorTorqueNm=x.motorRpm>0?9550*selectedMotorPowerKw/x.motorRpm:0;
 const requiredOutputTorqueNm=x.efficiency>0?pulleyTorqueNm/x.efficiency:0;
 const speedErrorPercent=x.speedMMin>0?(actualBeltSpeedMMin-x.speedMMin)/x.speedMMin*100:0;
 return {productMassKg,beltMassKg,movingMassKg,frictionForceN,gravityForceN,signedSteadyForceN,drivingForceN,brakingForceN,accelerationForceN,startDesignForceN,pulleyRpmRequired,gearboxOutputRpm,finalPulleyRpm,actualBeltSpeedMMin,requiredTotalRatio,actualTotalRatio,chainRatio,pulleyRatio,pulleyTorqueNm,steadyPowerKw,motorPowerKw,selectedMotorPowerKw,motorTorqueNm,requiredOutputTorqueNm,speedErrorPercent};
}
export function validateInput(x:ConveyorInput):string[]{
 const errors:string[]=[];
 const positive: (keyof ConveyorInput)[]=['length','speedMMin','pulleyDiameterMm','efficiency','startFactor','serviceFactor','motorRpm','gearboxRatio','driveSprocketTeeth','drivenSprocketTeeth','drivePulleyMm','drivenPulleyMm'];
 for(const k of positive) if(!Number.isFinite(x[k])||Number(x[k])<=0) errors.push(`${String(k)} debe ser mayor que cero.`);
 if(x.productLoadKgPerM<0||x.beltMassKgPerM<0)errors.push('Las cargas lineales no pueden ser negativas.');
 if(x.frictionCoefficient<0)errors.push('El coeficiente de fricción no puede ser negativo.');
 if(x.accelerationSeconds<0)errors.push('El tiempo de aceleración no puede ser negativo.');
 if(x.efficiency>1)errors.push('La eficiencia debe expresarse entre 0 y 1.');
 if(x.inclineDeg<=-90||x.inclineDeg>=90)errors.push('La inclinación debe estar entre -90° y 90°.');
 return errors;
}