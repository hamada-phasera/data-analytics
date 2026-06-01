"use client";

import { ResponsiveHeatMap } from "@nivo/heatmap";
import type { HeatMapDatum, HeatMapSerie } from "@nivo/heatmap";

interface HeatmapViewProps {
  data: HeatMapSerie<HeatMapDatum, object>[];
  height?: number;
}

export function HeatmapView({ data, height = 400 }: HeatmapViewProps) {
  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-sm text-text-tertiary"
        style={{ height }}
      >
        ヒートマップに表示するデータがありません
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveHeatMap
        data={data}
        margin={{ top: 60, right: 30, bottom: 30, left: 90 }}
        colors={{
          type: "sequential",
          scheme: "purples",
        }}
        emptyColor="#111118"
        borderWidth={1}
        borderColor="#1e1e2a"
        enableLabels={true}
        labelTextColor={{
          from: "color",
          modifiers: [["brighter", 2.5]],
        }}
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
          legends: {
            text: { fill: "#a0a0b5", fontSize: 11 },
          },
        }}
        tooltip={({ cell }) => (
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
              値:{" "}
              <span style={{ color: cell.color, fontWeight: 600 }}>
                {cell.formattedValue ?? "N/A"}
              </span>
            </div>
          </div>
        )}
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
            title: "値 →",
            titleAlign: "start",
            titleOffset: 4,
          },
        ]}
      />
    </div>
  );
}
