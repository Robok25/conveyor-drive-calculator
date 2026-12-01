import type {ConveyorInput,DriveResults} from '../types';
const g=9.80665;
export function calculateDrive(x:ConveyorInput):DriveResults {
 const L=Math.max(0,x.length), theta=x.inclineDeg*Math.PI/180, v=Math.max(0,x.speedMMin)/60;
 const productMassKg=x.productLoadKgPerM*L;
 const movingMassKg=productMassKg+2*x.beltMassKgPerM*L;
 const frictionForceN=x.frictionCoefficient*movingMassKg*g*Math.cos(theta);
 const gravityForceN=productMassKg*g*Math.sin(theta);
 const steadyForceN=Math.max(0,frictionForceN+gravityForceN);
 const accelerationForceN=movingMassKg*(x.accelerationSeconds>0?v/x.accelerationSeconds:0);
 const designForceN=(steadyForceN+accelerationForceN)*x.startFactor;
 const pulleyRpm=x.pulleyDiameterMm>0?v/(Math.PI*x.pulleyDiameterMm/1000)*60:0;
 const pulleyTorqueNm=designForceN*(x.pulleyDiameterMm/1000)/2;
 const mechanicalPowerKw=steadyForceN*v/1000;
 const motorPowerKw=x.efficiency>0?designForceN*v/(1000*x.efficiency):0;
 const selectedPowerKw=motorPowerKw*x.serviceFactor;
 const reductionRatio=pulleyRpm>0?x.motorRpm/pulleyRpm:0;
 const motorTorqueNm=x.motorRpm>0?9550*selectedPowerKw/x.motorRpm:0;
 return {productMassKg,movingMassKg,frictionForceN,gravityForceN,steadyForceN,accelerationForceN,designForceN,pulleyRpm,pulleyTorqueNm,mechanicalPowerKw,motorPowerKw,selectedPowerKw,reductionRatio,motorTorqueNm};
}