import { sampleCorrelation } from "simple-statistics";
import type { CorrelationResult } from "@/types/statistics";

export function computeCorrelationMatrix(
  data: Record<string, unknown>[],
  numericColumns: string[],
): CorrelationResult[] {
  const results: CorrelationResult[] = [];

  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i; j < numericColumns.length; j++) {
      const col1 = numericColumns[i];
      const col2 = numericColumns[j];

      const pairs = data
        .map((row) => [Number(row[col1]), Number(row[col2])] as [number, number])
        .filter(([a, b]) => !isNaN(a) && !isNaN(b));

      if (pairs.length < 3) {
        results.push({ column1: col1, column2: col2, value: 0 });
        continue;
      }

      const xs = pairs.map((p) => p[0]);
      const ys = pairs.map((p) => p[1]);

      const value = i === j ? 1 : sampleCorrelation(xs, ys);
      results.push({ column1: col1, column2: col2, value });

      if (i !== j) {
        results.push({ column1: col2, column2: col1, value });
      }
    }
  }

  return results;
}
