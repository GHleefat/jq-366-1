import { SAMPLES } from "@/utils/samples";
import { useStore } from "@/store/useStore";

export default function SampleButtons() {
  const setInputText = useStore((s) => s.setInputText);

  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-xs text-gray-500 self-center mr-1">示例:</span>
      {SAMPLES.map((sample) => (
        <button
          key={sample.name}
          onClick={() => setInputText(sample.data)}
          className="px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 hover:scale-105 cursor-pointer"
          style={{
            borderColor: sample.color + "66",
            color: sample.color,
            backgroundColor: sample.color + "15",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = sample.color + "30";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = sample.color + "15";
          }}
        >
          {sample.name}
        </button>
      ))}
    </div>
  );
}
