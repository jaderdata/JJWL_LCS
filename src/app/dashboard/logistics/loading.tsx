import { PageHeaderSkeleton, TableSkeleton } from "@/components/Skeleton";

export default function LogisticsLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <TableSkeleton rows={8} />
    </div>
  );
}
