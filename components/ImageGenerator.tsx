import React, { useState } from "react";
import { LoadingSpinner } from "./icons/LoadingSpinnerIcon";

interface ImageGeneratorProps {
  onGenerateImage: (prompt: string) => Promise<string | null>;
  isLoading: boolean;
  error: string | null;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  onGenerateImage,
  isLoading,
  error,
}) => {
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    setGeneratedImage(null);
    const imageUrl = await onGenerateImage(prompt);
    if (imageUrl) setGeneratedImage(imageUrl);
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-12 bg-gradient-to-tr from-gray-900 via-gray-800 to-gray-900 min-h-screen">
      <div className="w-full max-w-3xl text-center space-y-6">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
          Image Generation Studio
        </h2>
        <p className="text-gray-400 text-lg">
          Describe the image you want to create. Be as detailed as possible for
          the best results!
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-4 items-center"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic city skyline at sunset, cyberpunk style"
            className="flex-1 p-4 bg-gray-800/60 border border-gray-700 rounded-xl backdrop-blur-sm placeholder-gray-400 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all duration-300"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white font-bold rounded-xl hover:scale-[1.03] transform transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <LoadingSpinner />
                Generating...
              </>
            ) : (
              "Generate"
            )}
          </button>
        </form>

        <div className="w-full aspect-square bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl overflow-hidden flex items-center justify-center relative">
          {isLoading && !generatedImage && (
            <div className="text-center text-gray-300 animate-pulse">
              <p>Creating your masterpiece...</p>
              <p className="text-sm mt-1">This may take a few seconds.</p>
            </div>
          )}

          {error && !isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 bg-red-900/20 rounded-2xl">
              <p className="font-bold text-lg">Generation Failed</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          )}

          {!isLoading && generatedImage && (
            <img
              src={generatedImage}
              alt={prompt}
              className="w-full h-full object-contain rounded-2xl"
            />
          )}

          {!isLoading && !generatedImage && !error && (
            <div className="text-center text-gray-400">
              <p>Your generated image will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
