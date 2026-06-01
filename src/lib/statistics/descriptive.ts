import {
  mean,
  median,
  mode,
  min,
  max,
  standardDeviation,
  variance,
  quantile,
  sampleSkewness,
  interquartileRange,
} from "simple-statistics";
import type { DescriptiveStats } from "@/types/statistics";

export function computeDescriptiveStats(values: number[]): DescriptiveStats {
  const clean = values.filter((v) => v != null && !isNaN(v));
  if (clean.length === 0) {
    return {
      count: 0,
      mean: 0,
      median: 0,
      mode: [],
      min: 0,
      max: 0,
      range: 0,
      stdDev: 0,
      variance: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      skewness: 0,
    };
  }

  const sorted = [...clean].sort((a, b) => a - b);
  const m = mode(sorted);

  return {
    count: clean.length,
    mean: mean(clean),
    median: median(sorted),
    mode: Array.isArray(m) ? m : [m],
    min: min(sorted),
    max: max(sorted),
    range: max(sorted) - min(sorted),
    stdDev: clean.length > 1 ? standardDeviation(clean) : 0,
    variance: clean.length > 1 ? variance(clean) : 0,
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
    iqr: interquartileRange(sorted),
    skewness: clean.length > 2 ? sampleSkewness(clean) : 0,
  };
}
