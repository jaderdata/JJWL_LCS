"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface TicketFormClientProps {
  eventId: string;
  itemId: string;
  itemName: string;
  itemTracking?: string | null;
  onSubmitAction: (formData: FormData) => Promise<void>;
}

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function TicketFormClient({
  eventId,
  itemId,
  itemName,
  itemTracking,
  onSubmitAction,
}: TicketFormClientProps) {
  const router = useRouter();
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleAddFiles = (newFilesList: FileList | null) => {
    if (!newFilesList || newFilesList.length === 0) return;

    setErrorMsg(null);
    const addedFiles = Array.from(newFilesList);
    const currentCount = images.length;

    if (currentCount + addedFiles.length > 5) {
      setErrorMsg("MAXIMUM OF 5 PHOTOS ALLOWED.");
    }

    const availableSlots = 5 - currentCount;
    const filesToProcess = addedFiles.slice(0, availableSlots);

    const newImageItems: ImageItem[] = filesToProcess.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImageItems]);
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((img) => img.id !== id);
    });
    setSelectedImageIds((prev) => prev.filter((i) => i !== id));
  };

  const handleToggleSelectImage = (id: string) => {
    setSelectedImageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDownloadFile = (imageItem: ImageItem) => {
    const a = document.createElement("a");
    a.href = imageItem.previewUrl;
    a.download = imageItem.file.name || `evidence-${imageItem.id}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadSelected = () => {
    const toDownload = images.filter((img) => selectedImageIds.includes(img.id));
    toDownload.forEach((img) => handleDownloadFile(img));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData(e.currentTarget);
      formData.set("event_id", eventId);
      formData.set("item_id", itemId);

      images.forEach((img) => {
        formData.append("files", img.file);
      });

      await onSubmitAction(formData);
    } catch (err: unknown) {
      console.error("Submit error:", err);
      setErrorMsg("FAILED TO SUBMIT INCIDENT REPORT.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Top Header */}
      <div className="border-b border-neutral-800 pb-4 flex flex-wrap justify-between items-end gap-4">
        <div>
          <span className="text-[9px] bg-red-950 text-red-400 border border-red-900 px-2 py-0.5 tracking-[0.2em] font-mono uppercase">
            LOGISTICS INCIDENT REPORT
          </span>
          <h1 className="text-2xl font-bold tracking-[0.15em] text-red-500 mt-2 uppercase">
            INCIDENT REPORT
          </h1>
          <p className="text-xs text-neutral-400 mt-1 uppercase font-mono">
            PHOTOGRAPHIC EVIDENCE REQUIRED
          </p>
        </div>

        {/* Cancel and return button */}
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold px-4 py-2 text-xs tracking-widest uppercase transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          [ CANCEL & RETURN ]
        </button>
      </div>

      {/* Target Item Banner */}
      <div className="bg-red-950/20 border border-red-900/50 p-4 font-mono">
        <p className="text-xs text-red-400 uppercase tracking-widest">
          TARGET ITEM: <span className="text-white font-bold">{itemName}</span>
          {itemTracking && (
            <span className="text-green-400 ml-2"> {"//"} TRACKING: {itemTracking}</span>
          )}
        </p>
      </div>

      {/* Main Incident Form */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-neutral-950 border border-neutral-800 p-6 sm:p-8 shadow-2xl">
        <input type="hidden" name="event_id" value={eventId} />
        <input type="hidden" name="item_id" value={itemId} />

        {/* Incident Type Select */}
        <div className="space-y-2">
          <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
            [ INCIDENT TYPE ]
          </label>
          <select
            name="type"
            required
            className="w-full bg-black border border-neutral-800 text-white font-mono px-4 py-3.5 min-h-12 text-xs uppercase outline-none focus:border-red-900"
          >
            <option value="Damaged Product">DAMAGED PRODUCT</option>
            <option value="Missing Product">MISSING PRODUCT (NOT IN BOX)</option>
            <option value="Wrong Product">WRONG PRODUCT (MISMATCH)</option>
            <option value="Wrong Quantity">WRONG QUANTITY (LESS OR MORE)</option>
            <option value="Delay">DELAYED SHIPMENT</option>
            <option value="Lost">LOST IN TRANSIT</option>
            <option value="Other">OTHER INCIDENT</option>
          </select>
        </div>

        {/* Detailed Description */}
        <div className="space-y-2">
          <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
            [ DETAILED DESCRIPTION ]
          </label>
          <textarea
            name="description"
            required
            rows={4}
            className="w-full bg-black border border-neutral-800 text-white font-mono p-3 text-xs uppercase outline-none focus:border-red-900 resize-none"
            placeholder="DESCRIBE THE DAMAGE OR DISCREPANCY IN DETAIL..."
          />
        </div>

        {/* Photographic Evidence Section (Up to 5 Photos) */}
        <div className="space-y-4 border-t border-neutral-800 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
                [ DAMAGED PRODUCT PHOTOS ]
              </label>
              <p className="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase">
                ATTACH UP TO 5 EVIDENCE PHOTOS ({images.length}/5)
              </p>
            </div>

            {/* Selected items download toolbar */}
            {selectedImageIds.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadSelected}
                className="bg-neutral-800 hover:bg-neutral-700 text-green-400 text-[10px] font-mono px-3 py-2 min-h-11 border border-green-900 uppercase tracking-wider transition-colors flex items-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                DOWNLOAD SELECTED ({selectedImageIds.length})
              </button>
            )}
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handleAddFiles(e.target.files)}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleAddFiles(e.target.files)}
            className="hidden"
          />

          {/* Camera & File Attachment Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={images.length >= 5}
              onClick={() => cameraInputRef.current?.click()}
              className={`flex-1 border p-3.5 min-h-12.5 text-xs font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
                images.length >= 5
                  ? "border-neutral-800 text-neutral-600 bg-neutral-950 cursor-not-allowed"
                  : "border-red-900 bg-red-950/40 text-red-300 hover:bg-red-900 hover:text-white active:scale-95 shadow-lg"
              }`}
            >
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              📷 OPEN MOBILE CAMERA
            </button>

            <button
              type="button"
              disabled={images.length >= 5}
              onClick={() => galleryInputRef.current?.click()}
              className={`flex-1 border p-3.5 min-h-12.5 text-xs font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
                images.length >= 5
                  ? "border-neutral-800 text-neutral-600 bg-neutral-950 cursor-not-allowed"
                  : "border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 active:scale-95"
              }`}
            >
              <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              📁 CHOOSE FROM GALLERY
            </button>
          </div>

          {/* Photo Preview Grid */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {images.map((imgItem, index) => {
                const isSelected = selectedImageIds.includes(imgItem.id);
                return (
                  <div
                    key={imgItem.id}
                    className={`relative border p-2 bg-black flex flex-col justify-between transition-all ${
                      isSelected
                        ? "border-green-500 ring-1 ring-green-500"
                        : "border-neutral-800 hover:border-neutral-600"
                    }`}
                  >
                    {/* Checkbox overlay for selection */}
                    <div className="absolute top-3 left-3 z-10">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectImage(imgItem.id)}
                        className="w-5 h-5 accent-green-500 cursor-pointer"
                      />
                    </div>

                    <div className="relative aspect-square w-full bg-neutral-900 overflow-hidden mb-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgItem.previewUrl}
                        alt={`Evidence ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 text-[8px] bg-black/80 text-white font-mono px-1">
                        PHOTO {index + 1}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[9px] font-mono">
                      <button
                        type="button"
                        onClick={() => handleDownloadFile(imgItem)}
                        className="text-green-400 hover:text-green-300 uppercase tracking-widest flex items-center gap-1 bg-neutral-900 px-2 py-2 min-h-9 border border-neutral-800"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        DOWNLOAD
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(imgItem.id)}
                        className="text-red-400 hover:text-red-300 uppercase tracking-widest bg-neutral-900 px-2 py-2 min-h-9 border border-neutral-800"
                      >
                        ✕ DELETE
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-950/50 border border-red-900 text-red-400 text-xs font-mono uppercase text-center">
            {errorMsg}
          </div>
        )}

        {/* Submit & Cancel Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-neutral-800">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-red-900 text-white hover:bg-red-800 active:scale-95 font-bold py-4 min-h-12.5 text-xs tracking-[0.2em] uppercase transition-all shadow-lg"
          >
            {isSubmitting ? "SUBMITTING INCIDENT..." : "SUBMIT INCIDENT REPORT"}
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold px-6 py-4 min-h-12.5 text-xs tracking-[0.2em] uppercase transition-colors text-center"
          >
            CANCEL & RETURN
          </button>
        </div>
      </form>
    </div>
  );
}
