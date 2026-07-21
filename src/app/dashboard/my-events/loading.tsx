import { PageHeaderSkeleton, CardsGridSkeleton } from "@/components/Skeleton";

export default function MyEventsLoading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <CardsGridSkeleton count={4} />
    </div>
  );
}
