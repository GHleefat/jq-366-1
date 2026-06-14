import { useRef, useEffect, useCallback } from "react";
import { useStore } from "@/store/useStore";
import CommitNodeComponent from "./CommitNode";
import CommitEdgeComponent from "./CommitEdge";
import Toolbar from "./Toolbar";
import DetailPanel from "./DetailPanel";
import { GitGraph, MousePointer2 } from "lucide-react";

export default function CommitTree() {
  const commits = useStore((s) => s.commits);
  const edges = useStore((s) => s.edges);
  const zoom = useStore((s) => s.zoom);
  const panX = useStore((s) => s.panX);
  const panY = useStore((s) => s.panY);
  const setZoom = useStore((s) => s.setZoom);
  const setPan = useStore((s) => s.setPan);
  const selectCommit = useStore((s) => s.selectCommit);
  const canvasWidth = useStore((s) => s.canvasWidth);
  const canvasHeight = useStore((s) => s.canvasHeight);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setZoom(zoom + delta);
    },
    [zoom, setZoom],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      isDragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      panStart.current = { x: panX, y: panY };
    },
    [panX, panY],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setPan(panStart.current.x + dx, panStart.current.y + dy);
    },
    [setPan],
  );

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  if (commits.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0d1117] relative">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[#161b22] border border-[#21262d] flex items-center justify-center">
            <GitGraph className="w-10 h-10 text-[#30363d]" />
          </div>
          <p className="text-gray-500 text-sm mb-2">暂无提交数据</p>
          <p className="text-gray-600 text-xs">
            在左侧粘贴 git log 输出并点击「生成提交树」
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-gray-600 text-xs">
            <MousePointer2 className="w-3.5 h-3.5" />
            <span>支持拖拽平移和滚轮缩放</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#0d1117] relative overflow-hidden cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={() => selectCommit(null)}
    >
      <Toolbar />

      <svg
        width="100%"
        height="100%"
        className="absolute inset-0"
        style={{
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="20" cy="20" r="0.5" fill="#21262d" />
          </pattern>
        </defs>
        <rect
          width={canvasWidth + 200}
          height={canvasHeight + 200}
          fill="url(#grid)"
        />

        <g className="edges">
          {edges.map((edge, idx) => (
            <CommitEdgeComponent key={idx} edge={edge} commits={commits} />
          ))}
        </g>

        <g className="nodes">
          {commits.map((commit) => (
            <CommitNodeComponent key={commit.hash} commit={commit} />
          ))}
        </g>
      </svg>

      <DetailPanel />
    </div>
  );
}
