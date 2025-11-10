import React from "react";
import { ChatMode } from "../types";
import { SparklesIcon } from "./icons/SparklesIcon";

interface HeaderProps {
  mode: ChatMode;
  setMode: (mode: ChatMode) => void;
}

const Header: React.FC<HeaderProps> = ({ mode, setMode }) => {
  return (
    <header className="flex items-center justify-between p-5 bg-gradient-to-r from-purple-700 via-blue-700 to-indigo-800 shadow-xl rounded-b-3xl">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/20 rounded-full animate-pulse">
          <SparklesIcon className="w-7 h-7 text-yellow-400" />
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-wide">
          Gemini AI
        </h1>
      </div>

      <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-full p-1.5">
        {[
          { label: "Chat", value: ChatMode.TEXT },
          { label: "Generate Image", value: ChatMode.IMAGE },
          { label: "AI Tools", value: ChatMode.TOOLS },
          { label: "Chat with Files", value: ChatMode.RAG },
        ].map((btn) => (
          <button
            key={btn.value}
            onClick={() => setMode(btn.value)}
            className={`px-5 py-2 text-sm font-semibold rounded-full transition-all duration-300 
              ${
                mode === btn.value
                  ? "bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white shadow-lg transform scale-105"
                  : "text-white/80 hover:text-white hover:bg-white/20"
              }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </header>
  );
};

export default Header;
