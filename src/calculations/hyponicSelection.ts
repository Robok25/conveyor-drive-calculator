import {HYPONIC_60HZ_CATALOG,type HyponicCandidate} from '../data/hyponicCatalog';
import type {ConveyorInput,DriveResults} from '../types';
export type HyponicRecommendation={candidate:HyponicCandidate;requiredOutputRpm:number;resultingBeltSpeedMMin:number;speedErrorPercent:number;torqueMarginPercent:number};
export function recommendHyponic(x:ConveyorInput,r:DriveResults):HyponicRecommendation[]{
 const requiredOutputRpm=r.requiredGearboxOutputRpm;
 if(!(requiredOutputRpm>0)||!(r.designTorqueNm>0)||!(r.recommendedMotorKw>0)||Math.abs(x.motorRpm-1750)/1750>0.02)return [];
 const candidates=HYPONIC_60HZ_CATALOG.filter(c=>
  c.motorPowerKw>=r.recommendedMotorKw &&
  c.outputTorqueNm>=r.designTorqueNm &&
  c.serviceFactor>=x.serviceFactor &&
  c.maxHz>=60
 ).map(candidate=>{
  const resultingBeltSpeedMMin=(candidate.outputRpm/x.externalRatio)*Math.PI*r.sprocketPitchDiameterM;
  const speedErrorPercent=(resultingBeltSpeedMMin-x.speedMMin)/x.speedMMin*100;
  return {candidate,requiredOutputRpm,resultingBeltSpeedMMin,speedErrorPercent,torqueMarginPercent:(candidate.outputTorqueNm/r.designTorqueNm-1)*100};
 });
 return candidates.filter(c=>Math.abs(c.speedErrorPercent)<=10).sort((a,b)=>
  Math.abs(a.speedErrorPercent)-Math.abs(b.speedErrorPercent)||
  a.candidate.motorPowerKw-b.candidate.motorPowerKw||
  a.candidate.outputTorqueNm-b.candidate.outputTorqueNm
 ).slice(0,5);
}
