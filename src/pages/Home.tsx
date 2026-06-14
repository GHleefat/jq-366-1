import InputPanel from "@/components/InputPanel";
import CommitTree from "@/components/CommitTree";

export default function Home() {
  return (
    <div className="h-screen flex bg-[#0d1117] overflow-hidden">
      <div className="w-[380px] flex-shrink-0">
        <InputPanel />
      </div>
      <CommitTree />
    </div>
  );
}
