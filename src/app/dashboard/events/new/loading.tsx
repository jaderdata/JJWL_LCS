import { FormSkeleton, PageHeaderSkeleton } from "@/components/Skeleton";

export default function NewEventLoading() {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <PageHeaderSkeleton />
      <FormSkeleton fields={8} />
    </div>
  );
}
