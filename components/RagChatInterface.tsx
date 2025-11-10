import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { generateEmbedding, generateText } from "../services/geminiService";
import Message from "./Message";
import SendIcon from "./icons/SendIcon";
import FileUploadIcon from "./icons/FileUploadIcon";
import { LoadingSpinner } from "./icons/LoadingSpinnerIcon";

const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0,
    normA = 0,
    normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] ** 2;
    normB += vecB[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

const RagChatInterface: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("Please upload a .txt file to begin.");
  const [chunks, setChunks] = useState<string[]>([]);
  const embeddingsRef = useRef<number[][]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== "text/plain") {
      setStatus("Error: Please upload a .txt file.");
      return;
    }

    setFile(selectedFile);
    setIsLoading(true);
    setMessages([]);
    setChunks([]);
    embeddingsRef.current = [];
    setStatus(`Processing "${selectedFile.name}"...`);

    try {
      const text = await selectedFile.text();
      const fileChunks = text
        .split(/\n\s*\n/)
        .filter((c) => c.trim().length > 10);

      if (fileChunks.length === 0) {
        throw new Error(
          "Could not find any paragraphs. Ensure it is a valid .txt file."
        );
      }

      setChunks(fileChunks);
      setStatus(
        `Chunked file into ${fileChunks.length} parts. Generating embeddings...`
      );

      const generatedEmbeddings: number[][] = [];
      for (let i = 0; i < fileChunks.length; i++) {
        const chunk = fileChunks[i];
        const embedding = await generateEmbedding(chunk);
        generatedEmbeddings.push(embedding);
        setStatus(
          `Generated embedding for chunk ${i + 1}/${fileChunks.length}...`
        );
      }
      embeddingsRef.current = generatedEmbeddings;

      setStatus(`Ready to chat with "${selectedFile.name}".`);
      setMessages([
        {
          role: "model",
          text: `I've finished reading "${selectedFile.name}". What would you like to know?`,
        },
      ]);
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Unknown error";
      setStatus(`Error processing file: ${msg}`);
      setFile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !inputText.trim() || !file) return;

    const userMessage: ChatMessage = { role: "user", text: inputText };
    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const queryEmbedding = await generateEmbedding(inputText);

      const similarities = embeddingsRef.current.map((emb) =>
        cosineSimilarity(queryEmbedding, emb)
      );

      const sortedIndices = similarities
        .map((val, index) => ({ val, index }))
        .sort((a, b) => b.val - a.val)
        .map((obj) => obj.index);

      const topK = 3;
      const contextChunks = sortedIndices.slice(0, topK).map((i) => chunks[i]);
      const context = contextChunks.join("\n\n---\n\n");

      const prompt = `Answer based on the following document context. If unknown, say you couldn't find the information.\n\nContext:\n${context}\n\nQuestion:\n${inputText}\n\nAnswer:`;

      const modelResponseText = await generateText(prompt);

      setMessages((prev) => [
        ...prev,
        { role: "model", text: modelResponseText },
      ]);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      setMessages((prev) => [
        ...prev,
        { role: "model", text: `❌ Error: ${msg}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const isChatDisabled = !file || chunks.length === 0 || isLoading;

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="p-4 border-b border-gray-700 bg-gray-800 flex flex-wrap sm:flex-nowrap items-center gap-4 justify-between rounded-b-2xl shadow-lg">
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".txt"
            disabled={isLoading}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white font-semibold rounded-xl hover:scale-[1.03] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileUploadIcon className="w-5 h-5" />
            {file ? "Change File" : "Upload .txt File"}
          </button>
        </div>
        <div className="flex items-center gap-2 text-gray-300 truncate">
          {isLoading && <LoadingSpinner />}
          <span className="truncate">{status}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800">
        {messages.map((msg, i) => (
          <Message key={i} message={msg} />
        ))}
        {isLoading &&
          messages.length > 0 &&
          messages[messages.length - 1].role === "user" && (
            <div className="flex justify-start">
              <div className="bg-gray-700/70 rounded-xl p-3 max-w-lg animate-pulse">
                <div className="h-4 bg-gray-600 rounded w-24"></div>
              </div>
            </div>
          )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800 flex items-center gap-3 rounded-t-2xl shadow-inner">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) handleSendMessage(e);
          }}
          placeholder={
            isChatDisabled
              ? "Please upload a file to start chatting"
              : "Ask a question about the document..."
          }
          className="flex-1 p-3 bg-gray-700/70 rounded-xl backdrop-blur-sm placeholder-gray-400 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none transition-all duration-200"
          rows={1}
          disabled={isChatDisabled}
        />
        <button
          type="submit"
          onClick={handleSendMessage}
          disabled={isChatDisabled || !inputText.trim()}
          className="p-3 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white rounded-full hover:scale-[1.05] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default RagChatInterface;
