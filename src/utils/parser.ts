import { CommitNode, CommitEdge, ParseResult } from "./types";

interface GraphLine {
  lineIndex: number;
  raw: string;
  columns: Map<number, string>;
  starColumn: number | null;
  commitText: string | null;
}

function parseGraphLine(line: string, lineIndex: number): GraphLine {
  const columns = new Map<number, string>();
  let starColumn: number | null = null;
  let commitText: string | null = null;

  let inGraph = true;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inGraph) {
      if (ch === "*") {
        starColumn = i;
        columns.set(i, "*");
      } else if (ch === "|" || ch === "\\" || ch === "/" || ch === "_") {
        columns.set(i, ch);
      } else if (ch === " ") {
        // empty column
      } else {
        inGraph = false;
        if (starColumn !== null) {
          commitText = line.substring(i).trim();
        }
        break;
      }
    }
  }

  if (inGraph && starColumn !== null) {
    commitText = "";
  }

  return { lineIndex, raw: line, columns, starColumn, commitText };
}

function extractCommitInfo(text: string): {
  hash: string;
  shortHash: string;
  refs: string[];
  message: string;
  author: string;
  date: string;
} {
  let remaining = text.trim();

  const refs: string[] = [];
  const refMatch = remaining.match(/\(([^)]+)\)/);
  if (refMatch) {
    refs.push(
      ...refMatch[1]
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
    );
    remaining = remaining.replace(/\([^)]+\)/, "").trim();
  }

  const hashMatch = remaining.match(/^([0-9a-fA-F]{6,40})\s*/);
  const hash = hashMatch ? hashMatch[1] : "";
  const shortHash = hash ? hash.substring(0, 7) : "";
  remaining = hashMatch ? remaining.substring(hashMatch[0].length) : remaining;

  let author = "";
  let date = "";

  const datePattern = /\b(\d{4}-\d{2}-\d{2})\b/;
  const dateMatch = remaining.match(datePattern);
  if (dateMatch && dateMatch.index !== undefined) {
    date = dateMatch[1];
    const beforeDate = remaining.substring(0, dateMatch.index).trim();
    if (beforeDate && beforeDate.length < 60 && !beforeDate.match(/^[a-z]+:/i)) {
      author = beforeDate;
    }
    remaining = remaining.substring(dateMatch.index + dateMatch[0].length).trim();
  }

  return {
    hash,
    shortHash,
    refs,
    message: remaining.trim(),
    author,
    date,
  };
}

export function parseGitLog(input: string): ParseResult {
  const lines = input.split("\n").map((l) => l.replace(/\r$/, ""));
  const hasGraphChars = lines.some((l) => /[|*\\/]/.test(l));

  if (hasGraphChars) {
    return parseGraphOutput(lines);
  }
  return parseSimpleOutput(lines);
}

function parseSimpleOutput(lines: string[]): ParseResult {
  const commits: CommitNode[] = [];
  const edges: CommitEdge[] = [];

  const validLines = lines.filter((l) => {
    const trimmed = l.trim();
    return trimmed.length > 0 && /^[0-9a-fA-F]{6,40}/.test(trimmed);
  });

  validLines.forEach((line, index) => {
    const info = extractCommitInfo(line.trim());
    commits.push({
      ...info,
      lane: 0,
      x: 0,
      y: 0,
    });

    if (index > 0) {
      edges.push({
        from: commits[index - 1].hash,
        to: info.hash,
        fromLane: 0,
        toLane: 0,
      });
    }
  });

  return { commits: commits.reverse(), edges };
}

function parseGraphOutput(lines: string[]): ParseResult {
  const graphLines: GraphLine[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim()) {
      graphLines.push(parseGraphLine(lines[i], i));
    }
  }

  const commitLines = graphLines.filter((gl) => gl.starColumn !== null);
  if (commitLines.length === 0) {
    return { commits: [], edges: [] };
  }

  const columns = new Set<number>();
  for (const gl of graphLines) {
    for (const col of gl.columns.keys()) {
      columns.add(col);
    }
  }

  const sortedCols = Array.from(columns).sort((a, b) => a - b);
  const colToLane = new Map<number, number>();
  sortedCols.forEach((col, idx) => colToLane.set(col, idx));

  const commits: CommitNode[] = [];
  const commitIndices = new Map<string, number>();

  for (let i = 0; i < commitLines.length; i++) {
    const gl = commitLines[i];
    const col = gl.starColumn!;
    const lane = colToLane.get(col) ?? 0;
    const info = extractCommitInfo(gl.commitText ?? "");

    const commitHash = info.hash || `commit-${i}`;
    const shortHash = info.shortHash || (gl.commitText?.substring(0, 7) ?? `c${i}`);

    commits.push({
      hash: commitHash,
      shortHash,
      message: info.message,
      author: info.author,
      date: info.date,
      refs: info.refs,
      lane,
      x: 0,
      y: 0,
    });
    commitIndices.set(commitHash, i);
  }

  const edges = buildEdges(commitLines, commits, colToLane, graphLines);

  return { commits, edges };
}

function buildEdges(
  commitLines: GraphLine[],
  commits: CommitNode[],
  colToLane: Map<number, number>,
  allGraphLines: GraphLine[],
): CommitEdge[] {
  const edges: CommitEdge[] = [];
  const seen = new Set<string>();

  function addEdge(fromHash: string, toHash: string, fromLane: number, toLane: number) {
    const key = `${fromHash}->${toHash}`;
    if (seen.has(key) || fromHash === toHash) return;
    seen.add(key);
    edges.push({ from: fromHash, to: toHash, fromLane, toLane });
  }

  for (let i = 0; i < commits.length; i++) {
    const commit = commits[i];
    const gl = commitLines[i];
    const col = gl.starColumn!;
    const lineIdx = gl.lineIndex;

    let nextSameColIdx = -1;
    for (let j = i + 1; j < commits.length; j++) {
      if (commitLines[j].starColumn === col) {
        nextSameColIdx = j;
        break;
      }
    }
    if (nextSameColIdx !== -1) {
      addEdge(commit.hash, commits[nextSameColIdx].hash, commit.lane, commit.lane);
    }

    const mergeParents = findMergeParents(
      lineIdx,
      col,
      allGraphLines,
      commitLines,
      commits,
      colToLane,
    );
    for (const parent of mergeParents) {
      addEdge(commit.hash, parent.hash, commit.lane, parent.lane);
    }
  }

  return edges;
}

function findMergeParents(
  startLineIdx: number,
  startCol: number,
  allGraphLines: GraphLine[],
  commitLines: GraphLine[],
  commits: CommitNode[],
  colToLane: Map<number, number>,
): Array<{ hash: string; lane: number }> {
  const parents: Array<{ hash: string; lane: number }> = [];

  const startGraphIdx = allGraphLines.findIndex((gl) => gl.lineIndex === startLineIdx);
  if (startGraphIdx === -1) return parents;

  const foundCols = new Set<number>();

  for (let i = startGraphIdx + 1; i < allGraphLines.length; i++) {
    const gl = allGraphLines[i];

    if (gl.starColumn !== null && gl.starColumn !== startCol) {
      if (foundCols.has(gl.starColumn)) {
        const commitIdx = commitLines.findIndex((cl) => cl.lineIndex === gl.lineIndex);
        if (commitIdx !== -1) {
          const lane = colToLane.get(gl.starColumn) ?? 0;
          parents.push({ hash: commits[commitIdx].hash, lane });
          break;
        }
      }
    }

    for (const [col, ch] of gl.columns) {
      if (col === startCol) continue;

      if (ch === "\\" || ch === "/" || ch === "|" || ch === "*") {
        const distance = Math.abs(col - startCol);
        if (distance <= 4) {
          foundCols.add(col);
        }
      }
    }

    if (gl.starColumn === startCol) {
      break;
    }
  }

  return parents;
}
