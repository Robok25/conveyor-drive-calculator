import { HYPONIC_60HZ_CATALOG, type HyponicCandidate } from '../data/hyponicCatalog';
import type { ConveyorInput, DriveResults, RequiredAgmaClass } from '../types';

export type HyponicRecommendation = {
  candidate: HyponicCandidate;
  requiredOutputRpm: number;
  resultingBeltSpeedMMin: number;
  speedErrorPercent: number;
  torqueMarginPercent: number;
};

const classRank: Record<RequiredAgmaClass, number> = { I: 1, II: 2, III: 3, 'not-rated': 99 };

/** Matching against the catalog's 60 Hz, 4-pole, three-phase table currently transcribed. */
export function recommendHyponic(x: ConveyorInput, r: DriveResults): HyponicRecommendation[] {
  const externalRatio = r.chainRatio * r.pulleyRatio;
  if (!(externalRatio > 0) || !(r.pulleyRpmRequired > 0) || !(r.motorPowerKw > 0)) return [];
  const requiredOutputRpm = r.pulleyRpmRequired * externalRatio;
  const requiredClass = r.requiredAgmaClass;
  if (requiredClass === 'not-rated') return [];
  const requiredMotorPowerKw = r.motorPowerKw;
  const requiredTorqueNm = r.requiredGearboxTorqueNm;
  const candidates = HYPONIC_60HZ_CATALOG.filter(c =>
    c.motorPowerKw >= requiredMotorPowerKw &&
    classRank[c.agmaClass] >= classRank[requiredClass] &&
    c.outputTorqueNm >= requiredTorqueNm &&
    c.maxHz >= 60
  ).map(candidate => {
    const resultingBeltSpeedMMin = candidate.outputRpm / externalRatio * Math.PI * (x.pulleyDiameterMm / 1000);
    const speedErrorPercent = x.speedMMin > 0 ? (resultingBeltSpeedMMin - x.speedMMin) / x.speedMMin * 100 : 0;
    return {
      candidate, requiredOutputRpm, resultingBeltSpeedMMin, speedErrorPercent,
      torqueMarginPercent: requiredTorqueNm > 0 ? (candidate.outputTorqueNm / requiredTorqueNm - 1) * 100 : 0
    };
  });
  return candidates.sort((a,b) =>
    a.candidate.motorPowerKw - b.candidate.motorPowerKw ||
    Math.abs(a.speedErrorPercent) - Math.abs(b.speedErrorPercent) ||
    a.candidate.outputTorqueNm - b.candidate.outputTorqueNm
  ).slice(0,5);
}
