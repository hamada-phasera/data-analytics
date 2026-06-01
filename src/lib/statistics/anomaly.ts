import { mean, standardDeviation } from "simple-statistics";
import type { AnomalyResult } from "@/types/statistics";

export function detectAnomaliesZScore(
  values: number[],
  threshold: number = 2.5,
): AnomalyResult[] {
  const clean = values.filter((v) => !isNaN(v));
  if (clean.length < 3) return [];

  const m = mean(clean);
  const sd = standardDeviation(clean);
  if (sd === 0) return [];

  return values.map((value, index) => {
    const zScore = (value - m) / sd;
    return {
      index,
      value,
      zScore,
      isAnomaly: Math.abs(zScore) > threshold,
    };
  });
}

export function detectAnomaliesIQR(
  values: number[],
  multiplier: number = 1.5,
): AnomalyResult[] {
  const sorted = [...values].filter((v) => !isNaN(v)).sort((a, b) => a - b);
  if (sorted.length < 4) return [];

  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lower = q1 - multiplier * iqr;
  const upper = q3 + multiplier * iqr;

  const m = mean(sorted);
  const sd = standardDeviation(sorted);

  return values.map((value, index) => {
    const zScore = sd !== 0 ? (value - m) / sd : 0;
    return {
      index,
      value,
      zScore,
      isAnomaly: value < lower || value > upper,
    };
  });
}
