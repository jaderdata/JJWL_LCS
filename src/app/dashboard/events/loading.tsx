import { PageHeaderSkeleton, CardsGridSkeleton } from "@/components/Skeleton";

export default function EventsLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <CardsGridSkeleton count={6} />
    </div>
  );
}
