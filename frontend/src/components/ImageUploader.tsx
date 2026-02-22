import React, { useRef, useState } from "react";
import { Upload, X, Image } from "lucide-react";

const IMAGE_BASE = "http://localhost:8000";

interface Props {
  existingUrls?: string[];
  onFilesChange: (files: File[]) => void;
  onRemoveExisting?: (url: string) => void;
}

export default function ImageUploader({
  existingUrls = [],
  onFilesChange,
  onRemoveExisting,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    const updated = [...newFiles, ...arr];
    setNewFiles(updated);
    onFilesChange(updated);
    arr.forEach((f) => {
      const url = URL.createObjectURL(f);
      setPreviews((prev) => [...prev, url]);
    });
  };

  const removeNew = (idx: number) => {
    const updated = newFiles.filter((_, i) => i !== idx);
    setNewFiles(updated);
    onFilesChange(updated);
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      {/* Existing images */}
      {existingUrls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {existingUrls.map((url) => (
            <div key={url} className="relative group">
              <img
                src={`${IMAGE_BASE}${url}`}
                alt="uploaded"
                className="w-20 h-20 object-cover rounded-lg border border-gray-200"
              />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(url)}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New file previews */}
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((url, idx) => (
            <div key={idx} className="relative group">
              <img
                src={url}
                alt="preview"
                className="w-20 h-20 object-cover rounded-lg border border-blue-200"
              />
              <button
                type="button"
                onClick={() => removeNew(idx)}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <Upload className="mx-auto text-gray-400 mb-1" size={20} />
        <p className="text-sm text-gray-500">
          Click or drag photos of prescription / medicine label
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}
