export default function UsersLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header skeleton */}
      <div className="border-b border-neutral-800 pb-4">
        <div className="h-7 w-64 bg-neutral-800 mb-2" />
        <div className="h-3 w-48 bg-neutral-900" />
      </div>

      {/* Invite form skeleton */}
      <div className="bg-neutral-950 border border-neutral-800 p-6 space-y-4">
        <div className="h-3 w-24 bg-neutral-800" />
        <div className="h-12 w-full bg-neutral-900 border border-neutral-800" />
        <div className="flex gap-2">
          <div className="flex-1 h-12 bg-neutral-900 border border-neutral-800" />
          <div className="flex-1 h-12 bg-neutral-900 border border-neutral-800" />
        </div>
        <div className="h-12 w-full bg-neutral-800" />
      </div>

      {/* Active users skeleton */}
      <div className="space-y-3">
        <div className="h-3 w-32 bg-neutral-800" />
        {[1, 2].map((i) => (
          <div key={i} className="bg-neutral-950 border border-neutral-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-neutral-800" />
              <div className="space-y-1.5">
                <div className="h-4 w-32 bg-neutral-800" />
                <div className="h-2.5 w-48 bg-neutral-900" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-7 w-24 bg-neutral-800" />
              <div className="h-5 w-14 bg-neutral-900" />
            </div>
          </div>
        ))}
      </div>

      {/* Pending invites skeleton */}
      <div className="space-y-3">
        <div className="h-3 w-36 bg-neutral-800" />
        <div className="bg-neutral-950 border border-neutral-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-800" />
            <div className="space-y-1.5">
              <div className="h-4 w-48 bg-neutral-800" />
              <div className="h-2.5 w-32 bg-neutral-900" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 bg-neutral-800" />
            <div className="h-5 w-20 bg-neutral-900" />
          </div>
        </div>
      </div>
    </div>
  );
}
