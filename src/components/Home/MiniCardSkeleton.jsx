import { Card, CardContent, CardHeader } from "../ui/card";

export function MiniCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        {/* Título skeleton */}
        <div className="h-5 bg-gray-300 rounded w-24"></div>
        {/* Ícone skeleton */}
        <div className="w-6 h-6 bg-gray-300 rounded"></div>
      </CardHeader>
      <CardContent className="text-center space-y-2">
        {/* Valor principal skeleton */}
        <div className="h-8 bg-gray-300 rounded w-20 mx-auto"></div>
        {/* Descrição skeleton */}
        <div className="h-3 bg-gray-300 rounded w-16 mx-auto"></div>
      </CardContent>
    </Card>
  );
}

export function MiniCardsSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <MiniCardSkeleton key={index} />
      ))}
    </div>
  );
}
