import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { StarRating } from "../ui/StarRating";

export function CorretorCard({ corretor }) {
  const rating = corretor.avaliacao || 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{corretor.nome}</CardTitle>
          <StarRating rating={rating} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Email:</span>
            <span className="text-sm">{corretor.email}</span>
          </div>

          {corretor.telefone && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">
                Telefone:
              </span>
              <span className="text-sm">{corretor.telefone}</span>
            </div>
          )}

          {corretor.imobiliaria && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">
                Imobiliária:
              </span>
              <span className="text-sm">{corretor.imobiliaria}</span>
            </div>
          )}

          {corretor.cidade && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Cidade:</span>
              <span className="text-sm">{corretor.cidade}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-3">
          {corretor.email && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`mailto:${corretor.email}`, "_blank")}
              className="hover:cursor-pointer"
            >
              📧 Contatar
            </Button>
          )}

          {corretor.telefone && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`tel:${corretor.telefone}`, "_blank")}
              className="hover:cursor-pointer"
            >
              📞 Ligar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ImobiliariaCard({ imobiliaria }) {
  const rating = imobiliaria.avaliacao || 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{imobiliaria.nome}</CardTitle>
          <StarRating rating={rating} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Email:</span>
            <span className="text-sm">{imobiliaria.email}</span>
          </div>

          {imobiliaria.telefone && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">
                Telefone:
              </span>
              <span className="text-sm">{imobiliaria.telefone}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">
              Localização:
            </span>
            <span className="text-sm">
              {imobiliaria.cidade}
              {imobiliaria.estado && `, ${imobiliaria.estado}`}
            </span>
          </div>

          {imobiliaria.endereco && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">
                Endereço:
              </span>
              <span className="text-sm">{imobiliaria.endereco}</span>
            </div>
          )}

          {imobiliaria.site && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Site:</span>
              <a
                href={imobiliaria.site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline"
              >
                {imobiliaria.site}
              </a>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-3">
          {imobiliaria.email && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(`mailto:${imobiliaria.email}`, "_blank")
              }
            >
              📧 Contatar
            </Button>
          )}

          {imobiliaria.telefone && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(`tel:${imobiliaria.telefone}`, "_blank")
              }
            >
              📞 Ligar
            </Button>
          )}

          {imobiliaria.site && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(imobiliaria.site, "_blank")}
            >
              🌐 Visitar Site
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
