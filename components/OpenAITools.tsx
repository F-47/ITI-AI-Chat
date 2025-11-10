import React, { useState } from "react";
import {
  getEmbedding,
  uploadFileForFineTuning,
  createFineTuningJob,
} from "../services/openAIService";
import { LoadingSpinner } from "./icons/LoadingSpinnerIcon";

const ToolSection: React.FC<{
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800 p-6 rounded-2xl shadow-2xl border border-gray-700 hover:scale-[1.01] transition-transform duration-300">
    <h3 className="text-2xl font-bold mb-2 text-gradient bg-clip-text text-transparent from-blue-400 via-purple-400 to-pink-400">
      {title}
    </h3>
    <p className="text-gray-400 mb-4">{description}</p>
    <div className="space-y-4">{children}</div>
  </div>
);

const OpenAITools: React.FC = () => {
  // Embedding state
  const [embeddingText, setEmbeddingText] = useState("Hello, world!");
  const [embeddingResult, setEmbeddingResult] = useState<string | null>(null);
  const [isEmbeddingLoading, setIsEmbeddingLoading] = useState(false);
  const [embeddingError, setEmbeddingError] = useState<string | null>(null);

  // Fine-tuning state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<string | null>(null);
  const [jobResult, setJobResult] = useState<string | null>(null);
  const [isFineTuningLoading, setIsFineTuningLoading] = useState(false);
  const [fineTuningError, setFineTuningError] = useState<string | null>(null);

  const handleGetEmbedding = async () => {
    if (!embeddingText.trim()) return;
    setIsEmbeddingLoading(true);
    setEmbeddingError(null);
    setEmbeddingResult(null);
    try {
      const result = await getEmbedding(embeddingText);
      setEmbeddingResult(JSON.stringify(result, null, 2));
    } catch (e) {
      setEmbeddingError(
        e instanceof Error ? e.message : "Unknown error occurred."
      );
    } finally {
      setIsEmbeddingLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const handleStartFineTuning = async () => {
    if (!selectedFile) return;
    setIsFineTuningLoading(true);
    setFineTuningError(null);
    setUploadResult(null);
    setJobResult(null);

    try {
      const uploadResponse = await uploadFileForFineTuning(selectedFile);
      setUploadResult(
        `✅ File uploaded successfully. File ID: ${uploadResponse.id}`
      );

      const jobResponse = await createFineTuningJob(uploadResponse.id);
      setJobResult(
        `🚀 Fine-tuning job created. Job ID: ${jobResponse.id}, Status: ${jobResponse.status}`
      );
    } catch (e) {
      setFineTuningError(
        e instanceof Error ? e.message : "Unknown error occurred."
      );
    } finally {
      setIsFineTuningLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-10 space-y-10 max-w-5xl mx-auto">
      <div className="text-center">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
          OpenAI Tools
        </h2>
        <p className="text-gray-400 text-lg">
          Experiment with OpenAI's Embedding and Fine-tuning APIs.
          <br />
          Make sure your{" "}
          <code className="bg-gray-700 px-1 rounded">OPENAI_API_KEY</code> is
          set.
        </p>
      </div>

      <ToolSection
        title="Text Embeddings"
        description="Generate a vector representation of text using the 'text-embedding-3-small' model."
      >
        <textarea
          value={embeddingText}
          onChange={(e) => setEmbeddingText(e.target.value)}
          placeholder="Enter text to embed..."
          className="w-full p-4 bg-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y text-white placeholder-gray-400"
          rows={3}
          disabled={isEmbeddingLoading}
        />
        <button
          onClick={handleGetEmbedding}
          disabled={isEmbeddingLoading || !embeddingText.trim()}
          className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] transform transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isEmbeddingLoading && <LoadingSpinner />}
          {isEmbeddingLoading ? "Generating..." : "Get Embedding"}
        </button>
        {embeddingError && (
          <div className="text-red-400 bg-red-900/30 p-3 rounded-xl">
            {embeddingError}
          </div>
        )}
        {embeddingResult && (
          <pre className="bg-gray-900 p-4 rounded-xl text-sm text-gray-300 overflow-x-auto">
            {embeddingResult}
          </pre>
        )}
      </ToolSection>

      <ToolSection
        title="Fine-tuning Job Creator"
        description="Upload a training JSONL file and start a fine-tuning job on 'gpt-3.5-turbo'."
      >
        <div className="flex flex-col md:flex-row items-center gap-4">
          <label
            htmlFor="file-upload"
            className="flex-1 cursor-pointer px-5 py-3 bg-gray-700 text-gray-300 rounded-xl text-center border-2 border-dashed border-gray-600 hover:border-purple-500 hover:text-white transition-colors duration-300"
          >
            {selectedFile ? selectedFile.name : "Choose a JSONL file..."}
          </label>
          <input
            id="file-upload"
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".jsonl"
            disabled={isFineTuningLoading}
          />
          <button
            onClick={handleStartFineTuning}
            disabled={isFineTuningLoading || !selectedFile}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.03] transform transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isFineTuningLoading && <LoadingSpinner />}
            {isFineTuningLoading ? "Processing..." : "Start Job"}
          </button>
        </div>

        {fineTuningError && (
          <div className="text-red-400 bg-red-900/30 p-3 rounded-xl">
            {fineTuningError}
          </div>
        )}
        {uploadResult && (
          <div className="text-green-400 bg-green-900/30 p-3 rounded-xl">
            {uploadResult}
          </div>
        )}
        {jobResult && (
          <div className="text-blue-400 bg-blue-900/30 p-3 rounded-xl">
            {jobResult}
          </div>
        )}
      </ToolSection>
    </div>
  );
};

export default OpenAITools;
