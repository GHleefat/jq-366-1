export interface CommitNode {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  date: string;
  refs: string[];
  lane: number;
  x: number;
  y: number;
}

export interface CommitEdge {
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
}

export interface ParseResult {
  commits: CommitNode[];
  edges: CommitEdge[];
}
