import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="w-full h-[60vh] flex flex-col items-center justify-center text-white font-mono uppercase tracking-widest">
      <div className="flex flex-col items-center gap-6 text-neutral-500">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm font-bold tracking-[0.3em] text-white">ACCESSING DASHBOARD...</span>
          <span className="text-[9px]">VERIFYING CLEARANCE</span>
        </div>
      </div>
    </div>
  );
}
