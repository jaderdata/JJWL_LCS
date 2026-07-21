import { PageHeaderSkeleton, DetailPanelSkeleton } from "@/components/Skeleton";

export default function EventDetailLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: specs + BOM */}
        <div className="lg:col-span-2 space-y-8">
          <DetailPanelSkeleton />
          <DetailPanelSkeleton />
        </div>
        {/* Right: personnel */}
        <div className="space-y-8">
          <DetailPanelSkeleton />
        </div>
      </div>
    </div>
  );
}
