import { NextRequest, NextResponse } from "next/server";
import { detectAnomaliesZScore } from "@/lib/statistics/anomaly";

export async function POST(req: NextRequest) {
  try {
    const { column, data } = await req.json();

    const values = data.map((v: unknown) => Number(v)).filter((v: number) => !isNaN(v));
    const anomalies = detectAnomaliesZScore(values);
    const anomalyCount = anomalies.filter((a) => a.isAnomaly).length;

    return NextResponse.json({
      type: "anomaly",
      text: anomalyCount > 0
        ? `${column}カラムで${anomalyCount}件の異常値を検出しました (Z-score > 2.5)`
        : `${column}カラムに異常値は検出されませんでした`,
      anomalies,
    });
  } catch {
    return NextResponse.json({
      type: "anomaly",
      text: "異常検知の実行中にエラーが発生しました",
      anomalies: [],
    });
  }
}
