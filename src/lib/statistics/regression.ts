import { linearRegression, linearRegressionLine, rSquared } from "simple-statistics";
import type { RegressionResult } from "@/types/statistics";

export function computeLinearRegression(
  xValues: number[],
  yValues: number[],
): RegressionResult {
  const pairs: [number, number][] = [];
  for (let i = 0; i < xValues.length; i++) {
    if (!isNaN(xValues[i]) && !isNaN(yValues[i])) {
      pairs.push([xValues[i], yValues[i]]);
    }
  }

  if (pairs.length < 2) {
    return { slope: 0, intercept: 0, rSquared: 0, predictions: [] };
  }

  const reg = linearRegression(pairs);
  const line = linearRegressionLine(reg);
  const r2 = rSquared(pairs, line);

  const predictions = pairs.map(([x]) => ({
    x,
    y: line(x),
  }));

  return {
    slope: reg.m,
    intercept: reg.b,
    rSquared: r2,
    predictions,
  };
}
