import { PageHeaderSkeleton, TableSkeleton } from "@/components/Skeleton";

export default function TicketsLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <TableSkeleton rows={5} />
    </div>
  );
}
