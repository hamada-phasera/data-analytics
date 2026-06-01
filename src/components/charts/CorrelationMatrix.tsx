"use client";

import { useMemo } from "react";
import { ResponsiveHeatMap } from "@nivo/heatmap";
import { computeCorrelationMatrix } from "@/lib/statistics/correlation";
import type { HeatMapDatum, HeatMapSerie } from "@nivo/heatmap";

interface CorrelationMatrixProps {
  data: Record<string, unknown>[];
  numericColumns: string[];
  height?: number;
}

export function CorrelationMatrix({
  data,
  numericColumns,
  height = 400,
}: CorrelationMatrixProps) {
  const heatmapData: HeatMapSerie<HeatMapDatum, object>[] = useMemo(() => {
    if (numericColumns.length < 2) return [];

    const correlations = computeCorrelationMatrix(data, numericColumns);

    const matrix: Record<string, Record<string, number>> = {};
    numericColumns.forEach((col) => {
      matrix[col] = {};
    });
    correlations.forEach((r) => {
      matrix[r.column1][r.column2] = Math.round(r.value * 100) / 100;
    });

    return numericColumns.map((rowCol) => ({
      id: rowCol,
      data: numericColumns.map((colCol) => ({
        x: colCol,
        y: matrix[rowCol]?.[colCol] ?? 0,
      })),
    }));
  }, [data, numericColumns]);

  if (numericColumns.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-sm text-text-tertiary"
        style={{ height }}
      >
        相関行列の表示には2つ以上の数値カラムが必要です
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveHeatMap
        data={heatmapData}
        margin={{ top: 60, right: 30, bottom: 30, left: 90 }}
        colors={(cell) => {
          const value = cell.value ?? 0;
          if (value > 0) {
            const intensity = Math.min(Math.abs(value), 1);
            const r = Math.round(255 - intensity * (255 - 59));
            const g = Math.round(255 - intensity * (255 - 130));
            const b = Math.round(255 - intensity * (255 - 246));
            return `rgb(${r}, ${g}, ${b})`;
          } else if (value < 0) {
            const intensity = Math.min(Math.abs(value), 1);
            const r = Math.round(255 - intensity * (255 - 239));
            const g = Math.round(255 - intensity * (255 - 68));
            const b = Math.round(255 - intensity * (255 - 68));
            return `rgb(${r}, ${g}, ${b})`;
          }
          return "#ffffff";
        }}
        emptyColor="#111118"
        borderWidth={2}
        borderColor="#111118"
        enableLabels={true}
        labelTextColor={(cell) => {
          const value = cell.value ?? 0;
          return Math.abs(value) > 0.6 ? "#ffffff" : "#a0a0b5";
        }}
        valueFormat={(v) => v.toFixed(2)}
        theme={{
          background: "transparent",
          text: { fill: "#a0a0b5", fontSize: 11 },
          axis: {
            domain: { line: { stroke: "#2a2a3a", strokeWidth: 1 } },
            ticks: {
              line: { stroke: "#2a2a3a", strokeWidth: 1 },
              text: { fill: "#6b6b80", fontSize: 11 },
            },
          },
          tooltip: {
            container: {
              background: "#1a1a24",
              border: "1px solid #2a2a3a",
              borderRadius: "8px",
              color: "#f0f0f5",
              fontSize: "12px",
              padding: "8px 12px",
            },
          },
        }}
        tooltip={({ cell }) => {
          const value = cell.value ?? 0;
          let strength = "なし";
          const abs = Math.abs(value);
          if (abs >= 0.8) strength = "非常に強い";
          else if (abs >= 0.6) strength = "強い";
          else if (abs >= 0.4) strength = "中程度";
          else if (abs >= 0.2) strength = "弱い";

          const direction = value > 0 ? "正" : value < 0 ? "負" : "";

          return (
            <div
              style={{
                background: "#1a1a24",
                border: "1px solid #2a2a3a",
                borderRadius: "8px",
                padding: "8px 12px",
                color: "#f0f0f5",
                fontSize: "12px",
              }}
            >
              <div style={{ marginBottom: "4px" }}>
                <strong>
                  {cell.serieId} × {cell.data.x}
                </strong>
              </div>
              <div>
                相関係数:{" "}
                <span style={{ color: cell.color, fontWeight: 600 }}>
                  {cell.formattedValue}
                </span>
              </div>
              <div style={{ color: "#6b6b80", marginTop: "2px" }}>
                {direction}の{strength}相関
              </div>
            </div>
          );
        }}
        legends={[
          {
            anchor: "top",
            translateX: 0,
            translateY: -40,
            length: 200,
            thickness: 8,
            direction: "row",
            tickPosition: "after",
            tickSize: 3,
            tickSpacing: 4,
            tickOverlap: false,
            title: "-1 ← 相関 → +1",
            titleAlign: "middle",
            titleOffset: 4,
          },
        ]}
      />
    </div>
  );
}
