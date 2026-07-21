import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black text-white font-mono uppercase tracking-widest">
      <div className="flex items-center gap-4 text-neutral-500">
        <Loader2 className="w-6 h-6 animate-spin text-white" />
        <span className="text-sm">SYS.STATUS: LOADING...</span>
      </div>
    </div>
  );
}
