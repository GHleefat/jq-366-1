import { CommitEdge as EdgeType } from "@/utils/types";
import { CommitNode as CommitNodeType } from "@/utils/types";
import { getBranchColor } from "@/utils/layout";

interface Props {
  edge: EdgeType;
  commits: CommitNodeType[];
}

export default function CommitEdgeComponent({ edge, commits }: Props) {
  const fromCommit = commits.find((c) => c.hash === edge.from);
  const toCommit = commits.find((c) => c.hash === edge.to);

  if (!fromCommit || !toCommit) return null;

  const color = getBranchColor(edge.fromLane);
  const isCurved = edge.fromLane !== edge.toLane;

  let path: string;
  if (isCurved) {
    const midY = (fromCommit.y + toCommit.y) / 2;
    path = `M ${fromCommit.x} ${fromCommit.y} C ${fromCommit.x} ${midY}, ${toCommit.x} ${midY}, ${toCommit.x} ${toCommit.y}`;
  } else {
    path = `M ${fromCommit.x} ${fromCommit.y} L ${toCommit.x} ${toCommit.y}`;
  }

  return (
    <path
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={2}
      opacity={0.6}
      strokeLinecap="round"
    />
  );
}
