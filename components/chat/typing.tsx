import { BeatLoader } from "react-spinners";

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <BeatLoader size={6} />
      <span className="text-sm text-gray-400">Typing...</span>
    </div>
  );
} 