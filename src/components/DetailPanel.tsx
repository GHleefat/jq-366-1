import { useStore } from "@/store/useStore";
import { getBranchColor } from "@/utils/layout";
import {
  X,
  Hash,
  User,
  Calendar,
  MessageSquare,
  GitBranch,
} from "lucide-react";

export default function DetailPanel() {
  const selectedHash = useStore((s) => s.selectedHash);
  const commits = useStore((s) => s.commits);
  const selectCommit = useStore((s) => s.selectCommit);

  const commit = commits.find((c) => c.hash === selectedHash);

  if (!commit) return null;

  const color = getBranchColor(commit.lane);

  return (
    <div className="absolute right-4 top-4 w-80 bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl shadow-black/50 z-20 overflow-hidden animate-slide-in">
      <div
        className="px-4 py-3 flex items-center justify-between border-b border-[#30363d]"
        style={{ borderColor: color + "30" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-sm font-semibold text-gray-200">提交详情</span>
        </div>
        <button
          onClick={() => selectCommit(null)}
          className="p-1 rounded-md hover:bg-[#21262d] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <DetailRow
          icon={<Hash className="w-4 h-4" style={{ color }} />}
          label="完整哈希"
          value={commit.hash}
          mono
        />
        <DetailRow
          icon={<MessageSquare className="w-4 h-4" style={{ color }} />}
          label="提交消息"
          value={commit.message}
        />
        {commit.author && (
          <DetailRow
            icon={<User className="w-4 h-4" style={{ color }} />}
            label="作者"
            value={commit.author}
          />
        )}
        {commit.date && (
          <DetailRow
            icon={<Calendar className="w-4 h-4" style={{ color }} />}
            label="日期"
            value={commit.date}
          />
        )}
        {commit.refs.length > 0 && (
          <div className="flex items-start gap-3">
            <GitBranch
              className="w-4 h-4 mt-0.5 flex-shrink-0"
              style={{ color }}
            />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">
                引用
              </p>
              <div className="flex flex-wrap gap-1.5">
                {commit.refs.map((ref, idx) => {
                  const isHead = ref.includes("HEAD");
                  const refColor = isHead ? "#f0883e" : color;
                  return (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                      style={{
                        backgroundColor: refColor + "20",
                        color: refColor,
                        border: `1px solid ${refColor}40`,
                      }}
                    >
                      {ref}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">
          {label}
        </p>
        <p
          className={`text-sm text-gray-300 break-all ${
            mono ? "font-mono" : ""
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
