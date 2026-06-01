"use client";

import { ResponsiveScatterPlot } from "@nivo/scatterplot";
import type { ScatterPlotDatum, ScatterPlotRawSerie } from "@nivo/scatterplot";

const NIVO_CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#f97316",
];

interface ScatterPlotViewProps {
  data: Record<string, unknown>[];
  xColumn: string;
  yColumn: string;
  groupBy?: string;
  height?: number;
}

export function ScatterPlotView({
  data,
  xColumn,
  yColumn,
  groupBy,
  height = 350,
}: ScatterPlotViewProps) {
  const seriesData: ScatterPlotRawSerie<ScatterPlotDatum>[] = (() => {
    if (groupBy) {
      const groups: Record<string, ScatterPlotDatum[]> = {};
      data.forEach((row) => {
        const x = Number(row[xColumn]);
        const y = Number(row[yColumn]);
        if (isNaN(x) || isNaN(y)) return;
        const group = String(row[groupBy] || "その他");
        if (!groups[group]) groups[group] = [];
        groups[group].push({ x, y });
      });
      return Object.entries(groups).map(([id, points]) => ({
        id,
        data: points,
      }));
    }

    const points: ScatterPlotDatum[] = [];
    data.forEach((row) => {
      const x = Number(row[xColumn]);
      const y = Number(row[yColumn]);
      if (!isNaN(x) && !isNaN(y)) {
        points.push({ x, y });
      }
    });
    return [{ id: `${xColumn} vs ${yColumn}`, data: points }];
  })();

  if (seriesData.every((s) => s.data.length === 0)) {
    return (
      <div
        className="flex items-center justify-center text-sm text-text-tertiary"
        style={{ height }}
      >
        数値データが見つかりません
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveScatterPlot
        data={seriesData}
        margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
        xScale={{ type: "linear", min: "auto", max: "auto" }}
        yScale={{ type: "linear", min: "auto", max: "auto" }}
        colors={NIVO_CHART_COLORS}
        nodeSize={8}
        useMesh={true}
        theme={{
          background: "transparent",
          text: { fill: "#a0a0b5", fontSize: 11 },
          grid: { line: { stroke: "#1e1e2a", strokeWidth: 1 } },
          axis: {
            domain: { line: { stroke: "#2a2a3a", strokeWidth: 1 } },
            ticks: {
              line: { stroke: "#2a2a3a", strokeWidth: 1 },
              text: { fill: "#6b6b80", fontSize: 11 },
            },
            legend: { text: { fill: "#a0a0b5", fontSize: 12 } },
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
        axisBottom={{
          legend: xColumn,
          legendOffset: 40,
          legendPosition: "middle",
        }}
        axisLeft={{
          legend: yColumn,
          legendOffset: -50,
          legendPosition: "middle",
        }}
        tooltip={({ node }) => (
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
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "4px",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: node.color,
                  display: "inline-block",
                }}
              />
              <strong>{node.serieId}</strong>
            </div>
            <div>
              {xColumn}: {node.formattedX}
            </div>
            <div>
              {yColumn}: {node.formattedY}
            </div>
          </div>
        )}
        legends={
          groupBy
            ? [
                {
                  anchor: "bottom-right",
                  direction: "column",
                  translateX: 0,
                  translateY: 0,
                  itemWidth: 80,
                  itemHeight: 16,
                  itemsSpacing: 4,
                  symbolSize: 10,
                  symbolShape: "circle",
                },
              ]
            : []
        }
      />
    </div>
  );
}
