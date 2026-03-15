"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, X, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileAccepted: (file: File) => void;
}

const acceptedTypes = [
  "text/csv",
  "application/json",
  "application/vnd.ms-excel",
];
const acceptedExtensions = [".csv", ".json"];

export default function FileUpload({ onFileAccepted }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const isValidFile = useCallback((file: File): boolean => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    return acceptedTypes.includes(file.type) || acceptedExtensions.includes(ext);
  }, []);

  const handleFile = useCallback(
    (file: File) => {
      if (isValidFile(file)) {
        setUploadedFile(file);
        onFileAccepted(file);
      }
    },
    [onFileAccepted, isValidFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const clearFile = () => setUploadedFile(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <div className="bg-black rounded-[2rem] p-8 h-full border border-white/5 shadow-xl flex flex-col">
      <h2 className="text-xl font-bold text-white tracking-widest uppercase mb-1">Upload Data Source</h2>
      <p className="text-sm text-white/60 mb-6 font-light">
        Upload CSV or JSON files for AI-powered PII scanning
      </p>

      {!uploadedFile ? (
        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-3 w-full flex-1 min-h-[160px] rounded-3xl cursor-pointer transition-all duration-300",
            isDragging
              ? "bg-[#3f3f3f] scale-[1.02] border-2 border-[#77e4e1]"
              : "bg-[#333333] hover:bg-[#3f3f3f]"
          )}
        >
          <input
            type="file"
            accept=".csv,.json"
            onChange={handleInputChange}
            className="hidden"
          />
          {/* Hide internal elements to match the blank grey box in design if idle */}
          {isDragging && (
            <div className="text-center text-white/80">
              <Upload className="w-8 h-8 mx-auto mb-2 text-[#77e4e1]" />
              <p className="text-sm font-medium">Drop your file here</p>
            </div>
          )}
        </label>
      ) : (
        <div className="flex items-center gap-4 p-5 rounded-2xl bg-[#333333] flex-1">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
            <FileText className="w-6 h-6 text-[#77e4e1]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-medium text-white truncate">
              {uploadedFile.name}
            </p>
            <p className="text-sm text-white/50">
              {formatSize(uploadedFile.size)}
            </p>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
          <button
            onClick={(e) => { e.preventDefault(); clearFile(); }}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5 text-white/60" />
          </button>
        </div>
      )}
    </div>
  );
}
