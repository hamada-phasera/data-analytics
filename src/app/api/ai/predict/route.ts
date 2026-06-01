import { NextRequest, NextResponse } from "next/server";
import { computeLinearRegression } from "@/lib/statistics/regression";

export async function POST(req: NextRequest) {
  try {
    const { xColumn, yColumn, xValues, yValues } = await req.json();

    const xs = xValues.map((v: unknown) => Number(v)).filter((v: number) => !isNaN(v));
    const ys = yValues.map((v: unknown) => Number(v)).filter((v: number) => !isNaN(v));

    const result = computeLinearRegression(xs, ys);

    return NextResponse.json({
      type: "prediction",
      text: `${xColumn} → ${yColumn} の線形回帰分析: R² = ${result.rSquared.toFixed(4)}, 傾き = ${result.slope.toFixed(4)}`,
      predictions: result.predictions.map((p) => ({
        x: p.x,
        predicted: p.y,
        lower: p.y - Math.abs(p.y * 0.1),
        upper: p.y + Math.abs(p.y * 0.1),
      })),
    });
  } catch {
    return NextResponse.json({
      type: "prediction",
      text: "予測分析の実行中にエラーが発生しました",
      predictions: [],
    });
  }
}
