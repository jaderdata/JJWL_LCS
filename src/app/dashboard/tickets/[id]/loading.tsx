import { PageHeaderSkeleton, DetailPanelSkeleton } from "@/components/Skeleton";

export default function TicketDetailLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <DetailPanelSkeleton />
          <DetailPanelSkeleton />
        </div>
        <div>
          <DetailPanelSkeleton />
        </div>
      </div>
    </div>
  );
}
