export interface DescriptiveStats {
  count: number;
  mean: number;
  median: number;
  mode: number[];
  min: number;
  max: number;
  range: number;
  stdDev: number;
  variance: number;
  q1: number;
  q3: number;
  iqr: number;
  skewness: number;
}

export interface CorrelationResult {
  column1: string;
  column2: string;
  value: number;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  predictions: { x: number; y: number }[];
}

export interface AnomalyResult {
  index: number;
  value: number;
  zScore: number;
  isAnomaly: boolean;
}
