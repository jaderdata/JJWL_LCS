export default function KpisLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="border-b border-neutral-800 pb-4">
        <div className="h-7 w-16 bg-neutral-800 mb-2" />
        <div className="h-3 w-56 bg-neutral-900" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-neutral-950 border border-neutral-800 p-6 h-28">
            <div className="h-2 w-32 bg-neutral-800 mb-6" />
            <div className="h-10 w-20 bg-neutral-800" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map((i) => (
          <div key={i} className="bg-neutral-950 border border-neutral-800 p-6">
            <div className="h-2 w-48 bg-neutral-800 mb-6" />
            <div className="space-y-5">
              {Array.from({ length: 5 }).map((_, j) => (
                <div key={j}>
                  <div className="flex justify-between mb-1.5">
                    <div className="h-2 w-28 bg-neutral-800" />
                    <div className="h-2 w-10 bg-neutral-800" />
                  </div>
                  <div className="h-1.5 bg-neutral-800 w-full">
                    <div
                      className="h-1.5 bg-neutral-700"
                      style={{ width: `${30 + j * 12}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
