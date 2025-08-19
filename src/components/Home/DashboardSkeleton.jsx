export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-pulse">
      {/* Taxa de Conversão */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-gray-300 rounded w-32"></div>
          <div className="w-6 h-6 bg-gray-300 rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-8 bg-gray-300 rounded w-16"></div>
          <div className="h-3 bg-gray-300 rounded w-24"></div>
        </div>
      </div>

      {/* Tempo Médio de Venda */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-gray-300 rounded w-36"></div>
          <div className="w-6 h-6 bg-gray-300 rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-8 bg-gray-300 rounded w-20"></div>
          <div className="h-3 bg-gray-300 rounded w-28"></div>
        </div>
      </div>

      {/* Satisfação dos Parceiros */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-gray-300 rounded w-40"></div>
          <div className="w-6 h-6 bg-gray-300 rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-8 bg-gray-300 rounded w-16"></div>
          <div className="h-3 bg-gray-300 rounded w-32"></div>
        </div>
      </div>
    </div>
  );
}

export function DashboardImovelListSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 animate-pulse">
      {/* Título */}
      <div className="h-6 bg-gray-300 rounded w-48 mb-4"></div>

      {/* Lista de imóveis */}
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 border rounded"
          >
            {/* Imagem */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-300 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-300 rounded w-32"></div>
                <div className="h-3 bg-gray-300 rounded w-24"></div>
              </div>
            </div>

            {/* Status badge */}
            <div className="w-20 h-6 bg-gray-300 rounded-full"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
