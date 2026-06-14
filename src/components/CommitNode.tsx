import { CommitNode as CommitNodeType } from "@/utils/types";
import { getBranchColor } from "@/utils/layout";
import { useStore } from "@/store/useStore";

interface Props {
  commit: CommitNodeType;
}

export default function CommitNodeComponent({ commit }: Props) {
  const selectedHash = useStore((s) => s.selectedHash);
  const selectCommit = useStore((s) => s.selectCommit);
  const isSelected = selectedHash === commit.hash;
  const color = getBranchColor(commit.lane);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectCommit(isSelected ? null : commit.hash);
  };

  return (
    <g
      className="commit-node cursor-pointer"
      onClick={handleClick}
      style={{ transform: `translate(${commit.x}px, ${commit.y}px)` }}
    >
      <circle
        r={isSelected ? 16 : 12}
        fill={isSelected ? color : "#0d1117"}
        stroke={color}
        strokeWidth={isSelected ? 3 : 2}
        className="transition-all duration-200"
        style={{
          filter: isSelected
            ? `drop-shadow(0 0 8px ${color}80)`
            : `drop-shadow(0 0 4px ${color}40)`,
        }}
      />
      <circle r={4} fill={color} opacity={isSelected ? 1 : 0.7} />

      <text
        x={22}
        y={1}
        fill={color}
        fontSize={11}
        fontFamily="'JetBrains Mono', 'Fira Code', monospace"
        fontWeight={600}
        dominantBaseline="middle"
      >
        {commit.shortHash}
      </text>

      <text
        x={22}
        y={16}
        fill="#8b949e"
        fontSize={10}
        fontFamily="'DM Sans', -apple-system, sans-serif"
        dominantBaseline="middle"
      >
        {commit.message.length > 35
          ? commit.message.substring(0, 35) + "…"
          : commit.message}
      </text>

      {commit.refs.length > 0 && (
        <>
          {commit.refs.map((ref, idx) => {
            const isHead = ref.includes("HEAD");
            const isBranch = ref.includes("->");
            const branchName = isBranch
              ? ref.split("->")[1]?.trim() || ref
              : ref;
            const tagColor = isHead ? "#f0883e" : isBranch ? color : "#8b949e";

            return (
              <g key={idx} transform={`translate(${22 + idx * 0}, ${-12})`}>
                <rect
                  x={0 + idx * 80}
                  y={-8}
                  rx={8}
                  ry={8}
                  width={Math.min(branchName.length * 7 + 12, 90)}
                  height={16}
                  fill={tagColor + "25"}
                  stroke={tagColor + "60"}
                  strokeWidth={1}
                />
                <text
                  x={6 + idx * 80}
                  y={1}
                  fill={tagColor}
                  fontSize={9}
                  fontFamily="'DM Sans', -apple-system, sans-serif"
                  fontWeight={500}
                  dominantBaseline="middle"
                >
                  {branchName.length > 10
                    ? branchName.substring(0, 10) + "…"
                    : branchName}
                </text>
              </g>
            );
          })}
        </>
      )}
    </g>
  );
}
