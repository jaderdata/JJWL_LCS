"use client";

import { useState } from "react";

interface TicketEvidenceViewerProps {
  files: string[];
}

export function TicketEvidenceViewer({ files }: TicketEvidenceViewerProps) {
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

  const handleToggleSelect = (url: string) => {
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  const handleDownloadSingle = async (url: string, index: number) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `evidence-photo-${index + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download error:", err);
      window.open(url, "_blank");
    }
  };

  const handleDownloadSelected = () => {
    selectedUrls.forEach((url, idx) => {
      handleDownloadSingle(url, idx);
    });
  };

  if (!files || files.length === 0) {
    return (
      <p className="text-xs text-neutral-500 font-mono">
        NO PHOTOGRAPHIC EVIDENCE ATTACHED TO THIS INCIDENT.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Selection toolbar */}
      <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
        <span className="text-[10px] text-neutral-400 font-mono uppercase">
          ATTACHED EVIDENCE ({files.length} PHOTOS)
        </span>

        {selectedUrls.length > 0 && (
          <button
            type="button"
            onClick={handleDownloadSelected}
            className="bg-green-950 hover:bg-green-900 text-green-400 font-mono text-[10px] px-3 py-1 border border-green-800 uppercase tracking-widest transition-colors flex items-center gap-1.5"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            DOWNLOAD SELECTED ({selectedUrls.length})
          </button>
        )}
      </div>

      {/* Grid of Evidence Images */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {files.map((url, idx) => {
          const isSelected = selectedUrls.includes(url);
          return (
            <div
              key={idx}
              className={`relative border p-2 bg-neutral-950 transition-all ${
                isSelected
                  ? "border-green-500 ring-1 ring-green-500"
                  : "border-neutral-800 hover:border-neutral-700"
              }`}
            >
              {/* Select Checkbox */}
              <div className="absolute top-4 left-4 z-10 bg-black/70 p-1 border border-neutral-700">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleToggleSelect(url)}
                  className="w-4 h-4 accent-green-500 cursor-pointer"
                />
              </div>

              {/* Image Preview */}
              <div className="relative aspect-video w-full overflow-hidden bg-black mb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Evidence photo ${idx + 1}`}
                  className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>

              {/* Download Controls */}
              <div className="flex justify-between items-center text-[10px] font-mono pt-1">
                <span className="text-neutral-400">EVIDENCE #{idx + 1}</span>

                <button
                  type="button"
                  onClick={() => handleDownloadSingle(url, idx)}
                  className="bg-neutral-900 hover:bg-neutral-800 text-green-400 px-3 py-1 border border-neutral-700 uppercase tracking-wider transition-colors flex items-center gap-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  DOWNLOAD TO DEVICE
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
