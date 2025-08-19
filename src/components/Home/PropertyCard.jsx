import { useState } from "react";
import { MapPin, Map, Calendar, Eye, FileText } from "lucide-react";
import ModalShowImovel from "../ModalShowImovel";

const PropertyCard = ({ imovel }) => {
  const [modalOpen, setModalOpen] = useState(false);

  // Função para converter Timestamp do Firebase para Date
  const formatFirebaseDate = (timestamp) => {
    if (!timestamp) return "Data não disponível";

    // Se é um Timestamp do Firebase
    if (timestamp.seconds) {
      const date = new Date(timestamp.seconds * 1000);
      return date.toLocaleDateString("pt-BR");
    }

    // Se já é uma Date ou string
    const date = new Date(timestamp);
    return date.toLocaleDateString("pt-BR");
  };

  const modalImovel = () => {
    setModalOpen(!modalOpen);
    return modalOpen ? setModalOpen(false) : setModalOpen(true);
  };

  // Função para determinar a cor da badge baseada no status
  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case "disponível":
      case "disponivel":
        return "bg-green-600";
      case "vendido":
        return "border-2 border-green-500 text-green-600 bg-white";
      case "reservado":
        return "bg-yellow-600";
      case "em negociação":
      case "em negociacao":
        return "bg-orange-600";
      case "indisponível":
      case "indisponivel":
        return "bg-gray-600";
      default:
        return "bg-blue-600";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 hover:shadow-lg hover:bg-gray-50 transition-all duration-300">
      {/* Imagem do imóvel */}
      <div className="relative">
        {imovel.imageUrl ? (
          <div className="w-full h-48 overflow-hidden">
            <img
              src={imovel.imageUrl}
              alt={imovel.title || "Imóvel"}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        ) : (
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <Map className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">Sem imagem</p>
            </div>
          </div>
        )}
        {/* Badge de status */}
        <div className="absolute top-3 left-3">
          <span
            className={`${getStatusBadgeColor(imovel.status)} ${
              imovel.status?.toLowerCase() === "vendido" ? "" : "text-white"
            } px-3 py-1 rounded-full text-sm font-medium`}
          >
            {imovel.status}
          </span>
        </div>
      </div>

      {/* Conteúdo do card */}
      <div className="p-4">
        {/* Título */}
        <h3 className="text-lg text-start font-semibold text-gray-800 mb-2">
          {imovel.title || "Apartamento 2 Quartos - Centro"}
        </h3>

        {/* Localização */}
        <div className="flex items-center text-gray-600 mb-3">
          <MapPin className="w-4 h-4 mr-1 text-gray-500" />
          <span className="text-sm">
            {imovel.cidade} - {imovel.estado}
          </span>
        </div>

        {/* Informações de preço */}
        <div className="space-y-1 mb-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Valor Atual:</span>
            <span className="text-lg font-bold text-blue-600">
              R$ {imovel.valorAtual.toLocaleString("pt-BR")}
            </span>
          </div>
          {imovel.valorAtual === imovel.valorOriginal ? (
            <></>
          ) : (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Valor Original:</span>
              <span className="text-sm text-gray-500 line-through">
                R$ {imovel.valorOriginal.toLocaleString("pt-BR")}
              </span>
            </div>
          )}
        </div>

        {/* Detalhes do imóvel */}
        <div className="flex-col items-start justify-between w-full mb-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Área:</span>
            <span className="font-medium">{imovel.area}m²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Quartos/Banheiros:</span>
            <span className="font-medium">
              {imovel.quartos}Q / {imovel.banheiros}B
            </span>
          </div>
        </div>

        {/* Data e visitas */}
        <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            <span>{formatFirebaseDate(imovel.createdAt)}</span>
          </div>
          <div className="flex items-center">
            <Eye className="w-4 h-4 mr-1" />
            <span>{imovel.views} visitas</span>
          </div>
        </div>

        {/* Botões de ação */}
        <div className="flex gap-2">
          {imovel.status === "vendido" ? (
            <>
              <button className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg cursor-not-allowed">
                Vendido
              </button>
              {/* <button className="bg-gray-300 text-gray-700 py-2 px-4 rounded-lg cursor-not-allowed font-semibold">
                Contato
              </button> */}
            </>
          ) : (
            <>
              <button
                onClick={() => modalImovel()}
                className="flex-1 bg-slate-800 text-white py-2 px-4 rounded-lg cursor-pointer font-semibold hover:bg-slate-700 transition-colors duration-200 flex items-center justify-center"
              >
                <FileText className="w-4 h-4 mr-2" />
                Detalhes
              </button>
              {/* <button className="bg-blue-100 text-blue-600 py-2 px-4 rounded-lg font-semibold hover:bg-blue-200 transition-colors duration-200 hover:cursor-pointer">
                Contato
              </button> */}
            </>
          )}
        </div>
      </div>
      {modalOpen && (
        <ModalShowImovel imovel={imovel} exit={() => modalImovel()} />
      )}
    </div>
  );
};

export default PropertyCard;
