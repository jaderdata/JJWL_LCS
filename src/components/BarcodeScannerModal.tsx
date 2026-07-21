"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

export function BarcodeScannerModal({
  isOpen,
  onClose,
  onScan,
}: BarcodeScannerModalProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (!scanner) return;
    scannerRef.current = null;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
    } catch {
      // Swallowed: scanner may already be stopping
    }

    try {
      const container = document.getElementById("reader-region");
      if (container && container.childNodes.length > 0) {
        scanner.clear();
      }
    } catch {
      // Swallowed: DOM container may already be unmounted
    } finally {
      setIsScanning(false);
    }
  }, []);

  const startScanning = useCallback(
    async (cameraId: string) => {
      try {
        await stopScanner();

        const container = document.getElementById("reader-region");
        if (!container) return;

        const html5Qrcode = new Html5Qrcode("reader-region", {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.DATA_MATRIX,
            Html5QrcodeSupportedFormats.ITF,
          ],
          verbose: false,
        });

        scannerRef.current = html5Qrcode;

        await html5Qrcode.start(
          cameraId,
          {
            fps: 15,
            qrbox: { width: 280, height: 180 },
            aspectRatio: 1.0,
          },
          async (decodedText) => {
            if (decodedText) {
              if (typeof window !== "undefined" && window.navigator.vibrate) {
                window.navigator.vibrate(200);
              }
              const scannedValue = decodedText.trim();
              await stopScanner();
              onScan(scannedValue);
              onClose();
            }
          },
          () => {
            // Frame scan failures are silent
          }
        );

        setIsScanning(true);
        setErrorMsg(null);
      } catch (err: unknown) {
        console.error("Failed to start scanner:", err);
        setIsScanning(false);
        setErrorMsg("Could not start video stream. Try switching camera or upload image.");
      }
    },
    [onClose, onScan, stopScanner]
  );

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    let isMounted = true;

    async function initScanner() {
      setErrorMsg(null);
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          if (isMounted) {
            setCameras(devices);
            const backCam = devices.find((d) =>
              /back|rear|environment/i.test(d.label)
            );
            const chosenId = backCam ? backCam.id : devices[0].id;
            setSelectedCameraId(chosenId);
            startScanning(chosenId);
          }
        } else {
          if (isMounted) {
            setErrorMsg("No cameras detected. You can upload an image file instead.");
          }
        }
      } catch (err: unknown) {
        console.error("Camera access error:", err);
        if (isMounted) {
          setErrorMsg(
            "Camera permission denied or camera not available. Use file upload fallback."
          );
        }
      }
    }

    // Wait 50ms for DOM element to mount
    const timer = setTimeout(() => {
      initScanner();
    }, 50);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      stopScanner();
    };
  }, [isOpen, startScanning, stopScanner]);

  const handleCameraChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    setSelectedCameraId(newId);
    if (newId) {
      startScanning(newId);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const tempId = "file-scan-temp";
      const html5Qrcode = new Html5Qrcode(tempId);
      const decodedText = await html5Qrcode.scanFile(file, true);
      if (decodedText) {
        const scannedVal = decodedText.trim();
        await stopScanner();
        onScan(scannedVal);
        onClose();
      }
    } catch (err) {
      console.error("File scan error:", err);
      setErrorMsg(
        "Could not detect a barcode/tracking number in that image. Try entering manually or taking a clearer photo."
      );
    }
  };

  const handleClose = async () => {
    await stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-[0.15em] text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
            CAMERA BARCODE SCANNER
          </h2>
          <p className="text-[10px] text-neutral-400 mt-0.5 uppercase font-mono">
            ALIGN BARCODE OR TRACKING NUMBER WITHIN BOX
          </p>
        </div>
        <button
          onClick={handleClose}
          className="text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs tracking-widest uppercase transition-colors min-h-11 min-w-11 flex items-center justify-center"
        >
          ✕
        </button>
      </div>

      {/* Main Scanner Container */}
      <div className="flex-1 flex flex-col items-center justify-center my-3 relative">
        <div
          id="reader-region"
          className="w-full max-w-sm aspect-square bg-black border-2 border-green-500/80 overflow-hidden relative rounded-none shadow-2xl"
        >
          {!isScanning && !errorMsg && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-mono uppercase animate-pulse p-4 text-center">
              INITIALIZING HARDWARE CAMERA...
            </div>
          )}
        </div>

        <div id="file-scan-temp" className="hidden"></div>

        {errorMsg && (
          <div className="mt-3 p-3 bg-red-950/70 border border-red-900 text-red-300 text-xs font-mono max-w-sm text-center uppercase tracking-wider">
            {errorMsg}
          </div>
        )}

        {/* Camera Selector */}
        {cameras.length > 1 && (
          <div className="mt-3 w-full max-w-sm">
            <label className="text-[10px] text-neutral-400 uppercase tracking-widest block mb-1 font-mono">
              [ SWITCH CAMERA ]
            </label>
            <select
              value={selectedCameraId}
              onChange={handleCameraChange}
              className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs p-3 min-h-12 uppercase font-mono outline-none focus:border-white"
            >
              {cameras.map((cam) => (
                <option key={cam.id} value={cam.id}>
                  {cam.label || `Camera ${cam.id}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Fallbacks & Quick Actions */}
      <div className="border-t border-neutral-800 pt-3 flex flex-col sm:flex-row gap-2.5 items-center justify-between max-w-lg mx-auto w-full">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full sm:w-auto flex-1 border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-700 text-neutral-200 text-xs px-5 py-3.5 min-h-12 tracking-widest uppercase transition-colors flex items-center justify-center gap-2 font-bold"
        >
          <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          TAKE PHOTO / UPLOAD BARCODE
        </button>

        <button
          type="button"
          onClick={handleClose}
          className="w-full sm:w-auto bg-neutral-800 hover:bg-neutral-700 text-white text-xs px-6 py-3.5 min-h-12 tracking-widest uppercase transition-colors font-bold"
        >
          CANCEL
        </button>
      </div>
    </div>
  );
}
