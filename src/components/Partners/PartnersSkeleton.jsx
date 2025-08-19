import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export function PartnerStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-10 animate-pulse">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="hover:bg-gray-50">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div className="h-5 bg-gray-300 rounded w-32"></div>
            <div className="w-6 h-6 bg-gray-300 rounded"></div>
          </CardHeader>
          <CardContent>
            <div className="h-8 bg-gray-300 rounded w-16"></div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function PartnerMainCardsSkeleton() {
  return (
    <div className="flex flex-col md:flex-row gap-8 animate-pulse">
      {/* Principais Parceiros Card */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle className="flex items-center w-full h-fit gap-1">
            <div className="w-5 h-5 bg-gray-300 rounded"></div>
            <div className="h-6 bg-gray-300 rounded w-40"></div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 mb-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                      <div className="space-y-2">
                        <div className="h-5 bg-gray-300 rounded w-32"></div>
                        <div className="h-4 bg-gray-300 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="w-16 h-6 bg-gray-300 rounded-full"></div>
                  </div>
                  <div className="flex justify-between text-sm space-x-4">
                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                    <div className="h-4 bg-gray-300 rounded w-28"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="h-10 bg-gray-300 rounded w-full"></div>
        </CardContent>
      </Card>

      {/* Benefícios da Parceria Card */}
      <Card className="flex-1 w-full">
        <CardHeader>
          <CardTitle className="flex items-center w-full h-fit gap-1">
            <div className="w-5 h-5 bg-gray-300 rounded"></div>
            <div className="h-6 bg-gray-300 rounded w-44"></div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-gray-300 rounded mt-1"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-gray-300 rounded w-32"></div>
                  <div className="h-4 bg-gray-300 rounded w-full"></div>
                </div>
              </li>
            ))}
          </ul>
          <div className="h-12 bg-gray-300 rounded w-full mt-8"></div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PartnersFullSkeleton() {
  return (
    <div className="space-y-10">
      <PartnerStatsSkeleton />
      <PartnerMainCardsSkeleton />
    </div>
  );
}
