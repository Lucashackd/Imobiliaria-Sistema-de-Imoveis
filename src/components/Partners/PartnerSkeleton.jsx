export function PartnerSkeleton() {
  return (
    <div className="border rounded-xl p-6 shadow-sm animate-pulse">
      <div className="space-y-3">
        {/* Header skeleton */}
        <div className="h-6 bg-gray-200 rounded w-3/4"></div>

        {/* Content skeleton */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
        </div>

        {/* Button skeleton */}
        <div className="flex gap-2 pt-3">
          <div className="h-8 bg-gray-200 rounded w-20"></div>
          <div className="h-8 bg-gray-200 rounded w-16"></div>
        </div>
      </div>
    </div>
  );
}

export function PartnerSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <PartnerSkeleton key={index} />
      ))}
    </div>
  );
}
