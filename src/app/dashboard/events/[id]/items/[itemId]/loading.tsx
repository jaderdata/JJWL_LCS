import { PageHeaderSkeleton, FormSkeleton } from "@/components/Skeleton";

export default function EditItemLoading() {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <PageHeaderSkeleton />
      <FormSkeleton fields={10} />
    </div>
  );
}
