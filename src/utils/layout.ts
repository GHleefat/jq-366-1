import { CommitNode, CommitEdge } from "./types";

const NODE_VERTICAL_GAP = 75;
const NODE_HORIZONTAL_GAP = 110;
const NODE_OFFSET_X = 100;
const NODE_OFFSET_Y = 70;

const BRANCH_COLORS = [
  "#3fb950",
  "#58a6ff",
  "#bc8cff",
  "#f0883e",
  "#f778ba",
  "#79c0ff",
  "#d2a8ff",
  "#ffa657",
  "#3fb950",
  "#58a6ff",
  "#bc8cff",
  "#f0883e",
];

export function getBranchColor(lane: number): string {
  return BRANCH_COLORS[lane % BRANCH_COLORS.length];
}

export function layoutTree(
  commits: CommitNode[],
  edges: CommitEdge[],
): {
  commits: CommitNode[];
  edges: CommitEdge[];
  width: number;
  height: number;
} {
  if (commits.length === 0) {
    return { commits: [], edges: [], width: 0, height: 0 };
  }

  const laneSet = new Set(commits.map((c) => c.lane));
  const lanes = Array.from(laneSet).sort((a, b) => a - b);

  const mainLane = findMainLane(commits);
  const laneOrder = reorderLanes(lanes, mainLane);

  const laneToX = new Map<number, number>();
  laneOrder.forEach((lane, idx) => {
    laneToX.set(lane, NODE_OFFSET_X + idx * NODE_HORIZONTAL_GAP);
  });

  const laidCommits = commits.map((commit, idx) => ({
    ...commit,
    x: laneToX.get(commit.lane) ?? NODE_OFFSET_X,
    y: NODE_OFFSET_Y + idx * NODE_VERTICAL_GAP,
  }));

  const maxX = Math.max(...laidCommits.map((c) => c.x));
  const maxY = Math.max(...laidCommits.map((c) => c.y));

  return {
    commits: laidCommits,
    edges,
    width: maxX + NODE_OFFSET_X + 200,
    height: maxY + NODE_OFFSET_Y + 100,
  };
}

function findMainLane(commits: CommitNode[]): number {
  const laneCounts = new Map<number, number>();
  let mainLane = 0;
  let maxCount = 0;

  for (const c of commits) {
    for (const ref of c.refs) {
      if (ref.includes("main") || ref.includes("master") || ref.includes("HEAD")) {
        return c.lane;
      }
    }
    const count = (laneCounts.get(c.lane) ?? 0) + 1;
    laneCounts.set(c.lane, count);
    if (count > maxCount) {
      maxCount = count;
      mainLane = c.lane;
    }
  }

  return mainLane;
}

function reorderLanes(lanes: number[], mainLane: number): number[] {
  const sorted = [...lanes].sort((a, b) => a - b);
  const mainIdx = sorted.indexOf(mainLane);
  if (mainIdx === -1) return sorted;

  const result: number[] = [mainLane];
  let left = mainIdx - 1;
  let right = mainIdx + 1;
  let addRight = true;

  while (left >= 0 || right < sorted.length) {
    if (addRight && right < sorted.length) {
      result.push(sorted[right]);
      right++;
    } else if (!addRight && left >= 0) {
      result.unshift(sorted[left]);
      left--;
    }
    addRight = !addRight;
  }

  return result;
}
