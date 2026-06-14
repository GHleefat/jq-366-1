import { useStore } from "@/store/useStore";
import { ZoomIn, ZoomOut, Maximize, RotateCcw } from "lucide-react";

export default function Toolbar() {
  const zoom = useStore((s) => s.zoom);
  const setZoom = useStore((s) => s.setZoom);
  const resetView = useStore((s) => s.resetView);

  return (
    <div className="absolute left-4 top-4 flex items-center gap-1 bg-[#161b22]/90 backdrop-blur-sm border border-[#30363d] rounded-xl p-1 z-10">
      <ToolButton
        icon={<ZoomIn className="w-4 h-4" />}
        onClick={() => setZoom(zoom + 0.15)}
        tooltip="放大"
      />
      <ToolButton
        icon={<ZoomOut className="w-4 h-4" />}
        onClick={() => setZoom(zoom - 0.15)}
        tooltip="缩小"
      />
      <div className="w-px h-5 bg-[#30363d] mx-0.5" />
      <ToolButton
        icon={<Maximize className="w-4 h-4" />}
        onClick={resetView}
        tooltip="适应视图"
      />
      <ToolButton
        icon={<RotateCcw className="w-4 h-4" />}
        onClick={resetView}
        tooltip="重置"
      />
      <div className="w-px h-5 bg-[#30363d] mx-0.5" />
      <span className="px-2 text-[11px] text-gray-500 font-mono">
        {Math.round(zoom * 100)}%
      </span>
    </div>
  );
}

function ToolButton({
  icon,
  onClick,
  tooltip,
}: {
  icon: React.ReactNode;
  onClick: () => void;
  tooltip: string;
}) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-[#21262d] transition-colors cursor-pointer"
    >
      {icon}
    </button>
  );
}
