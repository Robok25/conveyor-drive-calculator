import { describe, it, expect } from 'vitest';
import { recommendHyponic } from './hyponicSelection';
import { calculateDrive } from './drive';
import { DEFAULT_INPUT } from '../types';

describe('Hyponic catalog matching', () => {
  it('returns only catalog entries meeting motor power, AGMA class, torque and speed requirements', () => {
    const input = { ...DEFAULT_INPUT, length: 5, widthM: 0.6, productLoadTotalKg: 100, frictionCoefficient: 0.04, speedMMin: 27.5, pulleyDiameterMm: 200, efficiency: 0.85, hoursPerDay: 8, agmaLoadClass: 'moderate' as const };
    const results = recommendHyponic(input, calculateDrive(input));
    expect(results.length).toBeGreaterThan(0);
    expect(results.every(x => x.candidate.motorPowerKw >= calculateDrive(input).motorPowerKw)).toBe(true);
    expect(results.every(x => ['II','III'].includes(x.candidate.agmaClass))).toBe(true);
    expect(results.every(x => x.candidate.outputTorqueNm >= calculateDrive(input).requiredGearboxTorqueNm)).toBe(true);
  });
  it('does not return a false recommendation for unsupported heavy 24-hour duty', () => {
    const input = { ...DEFAULT_INPUT, hoursPerDay: 24, agmaLoadClass: 'heavy' as const };
    expect(recommendHyponic(input, calculateDrive(input))).toEqual([]);
  });
});
