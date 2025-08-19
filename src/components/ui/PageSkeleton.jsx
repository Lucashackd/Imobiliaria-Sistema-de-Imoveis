export function PageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header skeleton já existe */}

      <main className="flex-grow">
        {/* Hero skeleton */}
        <section className="w-full py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
          <div className="px-4 sm:container m-auto text-center animate-pulse">
            <div className="h-12 bg-white/20 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-6 bg-white/20 rounded w-1/2 mx-auto mb-8"></div>
            <div className="h-12 bg-white/20 rounded w-48 mx-auto"></div>
          </div>
        </section>

        {/* Dashboard skeleton */}
        <section className="w-full py-16">
          <div className="px-4 sm:container m-auto">
            <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-96 mx-auto mb-8"></div>

            {/* Mini cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 animate-pulse">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-lg shadow-sm border"
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="h-5 bg-gray-300 rounded w-24"></div>
                    <div className="w-6 h-6 bg-gray-300 rounded"></div>
                  </div>
                  <div className="h-8 bg-gray-300 rounded w-16 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-20"></div>
                </div>
              ))}
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="h-6 bg-gray-300 rounded w-32 mb-4"></div>
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 border rounded"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-300 rounded"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-300 rounded w-32"></div>
                          <div className="h-3 bg-gray-300 rounded w-24"></div>
                        </div>
                      </div>
                      <div className="w-20 h-6 bg-gray-300 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="h-6 bg-gray-300 rounded w-36 mb-4"></div>
                <div className="space-y-6">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-300 rounded w-28"></div>
                        <div className="h-4 bg-gray-300 rounded w-12"></div>
                      </div>
                      <div className="w-full h-3 bg-gray-300 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Portfolio skeleton */}
        <section className="w-full py-16 bg-gray-50">
          <div className="px-4 sm:container m-auto">
            <div className="h-8 bg-gray-300 rounded w-48 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-80 mx-auto mb-8"></div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-10 animate-pulse">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg shadow-lg border overflow-hidden"
                >
                  <div className="h-48 bg-gray-300"></div>
                  <div className="p-4 space-y-3">
                    <div className="w-20 h-5 bg-gray-300 rounded"></div>
                    <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-300 rounded w-full"></div>
                    <div className="h-7 bg-gray-300 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-12 bg-gray-300 rounded w-48 mx-auto"></div>
          </div>
        </section>

        {/* Partners skeleton */}
        <section className="w-full py-16">
          <div className="px-4 sm:container m-auto">
            <div className="h-8 bg-gray-300 rounded w-40 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-96 mx-auto mb-8"></div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-10 animate-pulse">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-lg shadow-sm border"
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="h-5 bg-gray-300 rounded w-28"></div>
                    <div className="w-6 h-6 bg-gray-300 rounded"></div>
                  </div>
                  <div className="h-8 bg-gray-300 rounded w-16"></div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-lg shadow-sm border"
                >
                  <div className="h-6 bg-gray-300 rounded w-32 mb-4"></div>
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, subIndex) => (
                      <div
                        key={subIndex}
                        className="h-16 bg-gray-300 rounded"
                      ></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer skeleton já existe */}
    </div>
  );
}
