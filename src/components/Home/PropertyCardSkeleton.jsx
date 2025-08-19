export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden animate-pulse">
      {/* Imagem skeleton */}
      <div className="h-48 bg-gray-300"></div>

      {/* Conteúdo do card */}
      <div className="p-4 space-y-3">
        {/* Badge de status */}
        <div className="w-20 h-5 bg-gray-300 rounded-full"></div>

        {/* Título */}
        <div className="h-6 bg-gray-300 rounded w-3/4"></div>

        {/* Localização */}
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2"></div>
        </div>

        {/* Descrição */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded w-full"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
        </div>

        {/* Preço */}
        <div className="h-7 bg-gray-300 rounded w-1/3"></div>

        {/* Data */}
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded w-1/4"></div>
        </div>

        {/* Botões */}
        <div className="flex space-x-2 pt-2">
          <div className="h-8 bg-gray-300 rounded w-20"></div>
          <div className="h-8 bg-gray-300 rounded w-8"></div>
        </div>
      </div>
    </div>
  );
}

export function PropertyCardSkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <PropertyCardSkeleton key={index} />
      ))}
    </div>
  );
}
