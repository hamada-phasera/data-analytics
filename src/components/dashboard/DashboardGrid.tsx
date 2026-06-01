"use client";

import { useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDashboardStore } from "@/store/dashboardStore";
import { ChartWidget } from "@/components/dashboard/ChartWidget";
import type { DashboardWidget } from "@/types/dashboard";
import type { ChartConfig } from "@/types/chart";

interface DashboardGridProps {
  widgets: DashboardWidget[];
  onEditWidget: (widget: DashboardWidget) => void;
}

/* ------------------------------------------------------------------ */
/*  Sortable widget wrapper                                           */
/* ------------------------------------------------------------------ */

interface SortableWidgetProps {
  widget: DashboardWidget;
  onEdit: (widget: DashboardWidget) => void;
  onRemove: (id: string) => void;
  overlay?: boolean;
}

function SortableWidget({ widget, onEdit, onRemove, overlay }: SortableWidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const widgetTitle = useMemo(() => {
    if ("title" in widget.config) {
      return (widget.config as ChartConfig).title;
    }
    if ("label" in widget.config) {
      return (widget.config as { label: string }).label;
    }
    return "ウィジェット";
  }, [widget.config]);

  const chartTypeLabel = useMemo(() => {
    if (widget.type === "kpi") return "KPI";
    const config = widget.config as ChartConfig;
    const labels: Record<string, string> = {
      bar: "棒グラフ",
      line: "折れ線グラフ",
      pie: "円グラフ",
      area: "エリアチャート",
      scatter: "散布図",
      heatmap: "ヒートマップ",
      correlation: "相関",
    };
    return labels[config.type] ?? config.type;
  }, [widget]);

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative rounded-xl border border-border-subtle bg-bg-secondary",
        overlay && "shadow-2xl shadow-accent/10 ring-2 ring-accent/30",
        isDragging && "z-50",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            className="cursor-grab touch-none text-text-muted transition-colors hover:text-text-secondary active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div>
            <h3 className="text-sm font-medium text-text-primary">
              {widgetTitle}
            </h3>
            <p className="text-[10px] text-text-tertiary">{chartTypeLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(widget)}
            className="rounded-md p-1.5 text-text-tertiary transition-colors hover:bg-bg-tertiary hover:text-text-secondary"
            title="編集"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onRemove(widget.id)}
            className="rounded-md p-1.5 text-text-tertiary transition-colors hover:bg-error/10 hover:text-error"
            title="削除"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {/* Chart body */}
      <div className="p-4">
        <ChartWidget widget={widget} />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Drag overlay (ghost element while dragging)                       */
/* ------------------------------------------------------------------ */

function DragOverlayContent({ widget }: { widget: DashboardWidget }) {
  const widgetTitle = useMemo(() => {
    if ("title" in widget.config) {
      return (widget.config as ChartConfig).title;
    }
    if ("label" in widget.config) {
      return (widget.config as { label: string }).label;
    }
    return "ウィジェット";
  }, [widget.config]);

  return (
    <div className="rounded-xl border border-accent/30 bg-bg-secondary shadow-2xl shadow-accent/10 ring-2 ring-accent/30">
      <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
        <GripVertical className="h-4 w-4 text-accent" />
        <h3 className="text-sm font-medium text-text-primary">{widgetTitle}</h3>
      </div>
      <div className="p-4">
        <ChartWidget widget={widget} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main grid                                                         */
/* ------------------------------------------------------------------ */

export function DashboardGrid({ widgets, onEditWidget }: DashboardGridProps) {
  const { removeWidget, getActiveDashboard, saveDashboard } =
    useDashboardStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const widgetIds = useMemo(() => widgets.map((w) => w.id), [widgets]);

  const activeWidget = useMemo(
    () => widgets.find((w) => w.id === activeId),
    [widgets, activeId],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveId(null);

      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const dashboard = getActiveDashboard();
      if (!dashboard) return;

      const oldIndex = dashboard.widgets.findIndex(
        (w) => w.id === active.id,
      );
      const newIndex = dashboard.widgets.findIndex(
        (w) => w.id === over.id,
      );

      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(dashboard.widgets, oldIndex, newIndex);
      await saveDashboard({ ...dashboard, widgets: reordered });
    },
    [getActiveDashboard, saveDashboard],
  );

  const handleRemove = useCallback(
    async (widgetId: string) => {
      await removeWidget(widgetId);
    },
    [removeWidget],
  );

  if (widgets.length === 0) {
    return null;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={widgetIds} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {widgets.map((widget) => (
              <SortableWidget
                key={widget.id}
                widget={widget}
                onEdit={onEditWidget}
                onRemove={handleRemove}
              />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
      <DragOverlay dropAnimation={null}>
        {activeWidget ? <DragOverlayContent widget={activeWidget} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
