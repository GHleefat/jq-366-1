import { useStore } from "@/store/useStore";
import SampleButtons from "./SampleButtons";
import { GitBranch, Play } from "lucide-react";

export default function InputPanel() {
  const inputText = useStore((s) => s.inputText);
  const setInputText = useStore((s) => s.setInputText);
  const parse = useStore((s) => s.parse);
  const hasCommits = useStore((s) => s.commits.length > 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      parse();
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#0d1117] border-r border-[#21262d]">
      <div className="p-4 border-b border-[#21262d]">
        <div className="flex items-center gap-2 mb-3">
          <GitBranch className="w-5 h-5 text-[#3fb950]" />
          <h2 className="text-sm font-semibold text-gray-200 tracking-wide">
            Git Log 输入
          </h2>
        </div>
        <SampleButtons />
      </div>

      <div className="flex-1 p-4 flex flex-col min-h-0">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`粘贴 git log 输出，例如:\n\n* a1b2c3d (HEAD -> main) feat: add login\n|\\\n| * e4f5g6h (feature) add auth\n|/\n* i7j8k9l initial commit\n\n按 Ctrl+Enter 解析`}
          className="flex-1 w-full bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm text-gray-300 font-mono resize-none focus:outline-none focus:border-[#3fb950] focus:ring-1 focus:ring-[#3fb950] transition-colors placeholder:text-gray-600 min-h-0"
          spellCheck={false}
        />

        <button
          onClick={parse}
          disabled={!inputText.trim()}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: inputText.trim()
              ? "linear-gradient(135deg, #3fb950, #238636)"
              : "#21262d",
            color: inputText.trim() ? "#ffffff" : "#484f58",
          }}
        >
          <Play className="w-4 h-4" />
          {hasCommits ? "重新解析" : "生成提交树"}
        </button>
      </div>
    </div>
  );
}
