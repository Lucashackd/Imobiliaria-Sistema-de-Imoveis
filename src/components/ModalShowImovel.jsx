import { useEffect, useContext, useRef } from "react";
import { MapPin, Calendar, Eye, Map } from "lucide-react";
import { ImoveisContext } from "../contexts/ImoveisContextRealtime";

const ModalShowImovel = ({ imovel, exit }) => {
  const { incrementImovelViews } = useContext(ImoveisContext);
  const hasIncrementedViews = useRef(false);
  const incrementRef = useRef(incrementImovelViews);

  // Atualizar a ref sempre que a função mudar
  useEffect(() => {
    incrementRef.current = incrementImovelViews;
  }, [incrementImovelViews]);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    // Incrementar views do imóvel apenas uma vez quando o modal for aberto
    if (imovel?.id && !hasIncrementedViews.current) {
      incrementRef.current(imovel.id);
      hasIncrementedViews.current = true;
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [imovel?.id]);

  const formatFirebaseDate = (timestamp) => {
    if (!timestamp) return "Data não disponível";

    if (timestamp.seconds) {
      const date = new Date(timestamp.seconds * 1000);
      return date.toLocaleDateString("pt-BR");
    }

    const date = new Date(timestamp);
    return date.toLocaleDateString("pt-BR");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-y-auto">
        <div className="relative">
          {imovel.imageUrl ? (
            <div className="w-full h-64 overflow-hidden rounded-t-xl">
              <img
                src={imovel.imageUrl}
                alt={imovel.title || "Imóvel"}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full h-64 bg-gray-200 flex items-center justify-center rounded-t-xl">
              <div className="text-center text-gray-400">
                <Map className="w-16 h-16 mx-auto mb-2" />
                <p className="text-lg">Sem imagem disponível</p>
              </div>
            </div>
          )}

          {/* Badge de status */}
          <div className="absolute top-4 left-4">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                (imovel.status || "Disponível").toLowerCase() === "vendido"
                  ? "border-2 border-green-500 text-green-600 bg-white"
                  : "bg-green-500 text-white"
              }`}
            >
              {imovel.status || "Disponível"}
            </span>
          </div>
        </div>

        {/* Conteúdo do modal */}
        <div className="p-6">
          {/* Título */}
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {imovel.title || ""}
          </h2>

          {/* Localização */}
          <div className="flex items-center text-gray-600 mb-6">
            <MapPin className="w-5 h-5 mr-2" />
            <span className="text-lg">
              {`${imovel.cidade || ""}, ${imovel.estado || ""}`}
            </span>
          </div>

          {/* Informações principais em grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Valores */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800 mb-3">
                Informações Financeiras
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor Atual:</span>
                  <span className="text-xl font-bold text-blue-600">
                    R$ {imovel.valorAtual?.toLocaleString("pt-BR") || "320.000"}
                  </span>
                </div>
                {imovel.valorOriginal &&
                  imovel.valorAtual !== imovel.valorOriginal && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Valor Original:</span>
                      <span className="text-gray-500 line-through">
                        R$ {imovel.valorOriginal.toLocaleString("pt-BR")}
                      </span>
                    </div>
                  )}
                {imovel.valorOriginal &&
                  imovel.valorAtual !== imovel.valorOriginal && (
                    <div className="flex justify-between">
                      <span className="text-green-600 font-medium">
                        Desconto:
                      </span>
                      <span className="text-green-600 font-bold">
                        {(
                          ((imovel.valorOriginal - imovel.valorAtual) /
                            imovel.valorOriginal) *
                          100
                        ).toFixed(1)}
                        %
                      </span>
                    </div>
                  )}
              </div>
            </div>

            {/* Características */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Características
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Área:</span>
                  <span className="font-medium">{imovel.area || 75}m²</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quartos:</span>
                  <span className="font-medium">{imovel.quartos || 2}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Banheiros:</span>
                  <span className="font-medium">{imovel.banheiros || 1}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-medium">
                    {imovel.tipo || "Apartamento"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Descrição */}
          {imovel.descricao && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Descrição
              </h3>
              <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                {imovel.descricao}
              </p>
            </div>
          )}

          {/* Informações adicionais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 hover:bg-gray-50">
            <div className="text-center p-4 bg-white border rounded-lg">
              <Calendar className="w-6 h-6 text-gray-500 mx-auto mb-2" />
              <div className="text-sm text-gray-500">Data de Cadastro</div>
              <div className="font-medium">
                {formatFirebaseDate(imovel.createdAt)}
              </div>
            </div>

            <div className="text-center p-4 bg-white border rounded-lg hover:bg-gray-50">
              <Eye className="w-6 h-6 text-gray-500 mx-auto mb-2" />
              <div className="text-sm text-gray-500">Visualizações</div>
              <div className="font-medium">{imovel.views} visitas</div>
            </div>

            <div className="text-center p-4 bg-white border rounded-lg hover:bg-gray-50">
              <MapPin className="w-6 h-6 text-gray-500 mx-auto mb-2" />
              <div className="text-sm text-gray-500">Local</div>
              <div className="font-medium">{`${imovel.cidade || ""}, ${
                imovel.estado || ""
              }`}</div>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="flex-1 bg-blue-600 cursor-pointer hover:bg-blue-700 text-white py-2.5 px-6 rounded-lg font-semibold transition-colors duration-200">
              <a href="https://wa.me/5553981618825" target="_blank">
                Entrar em Contato
              </a>
            </button>
            <button
              onClick={exit}
              className="sm:flex-initial bg-gray-300 cursor-pointer hover:bg-gray-400 text-gray-700 py-2.5 px-6 rounded-lg font-semibold transition-colors duration-200"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalShowImovel;
