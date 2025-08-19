import { useState, useEffect, useContext, useCallback } from "react";
import { ImoveisContext } from "../../contexts/ImoveisContextRealtime";
import PropertyCard from "../../components/Home/PropertyCard";
import Header from "../../components/Home/Header";
import Footer from "../../components/Home/Footer";
import { useDataReady } from "../../hooks/useDataReady";
import { FirestoreErrorAlert } from "../../components/ui/NetworkStatusAlert";
import {
  Search,
  Filter,
  X,
  MapPin,
  DollarSign,
  Home,
  CheckCircle,
  Bed,
  Bath,
} from "lucide-react";

const ImoveisPage = () => {
  const { imoveis, anyError, retryAllData } = useDataReady();
  const [filteredImoveis, setFilteredImoveis] = useState([]);
  const [filters, setFilters] = useState({
    searchTerm: "",
    cidade: "",
    estado: "",
    status: "",
    valorMin: "",
    valorMax: "",
    quartosMin: "",
    banheirosMin: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Opções únicas para os filtros
  const [filterOptions, setFilterOptions] = useState({
    cidades: [],
    estados: [],
    status: [],
  });

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (imoveis.length > 0) {
      // Extrair opções únicas dos imóveis
      const cidades = [
        ...new Set(imoveis.map((imovel) => imovel.cidade).filter(Boolean)),
      ];
      const estados = [
        ...new Set(imoveis.map((imovel) => imovel.estado).filter(Boolean)),
      ];
      const status = [
        ...new Set(imoveis.map((imovel) => imovel.status).filter(Boolean)),
      ];

      setFilterOptions({ cidades, estados, status });
      setFilteredImoveis(imoveis);
    }
  }, [imoveis]);

  useEffect(() => {
    // Aplicar filtros
    let filtered = imoveis;

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (imovel) =>
          imovel.title?.toLowerCase().includes(searchLower) ||
          imovel.descricao?.toLowerCase().includes(searchLower) ||
          imovel.cidade?.toLowerCase().includes(searchLower) ||
          imovel.estado?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.cidade) {
      filtered = filtered.filter((imovel) => imovel.cidade === filters.cidade);
    }

    if (filters.estado) {
      filtered = filtered.filter((imovel) => imovel.estado === filters.estado);
    }

    if (filters.status) {
      filtered = filtered.filter((imovel) => imovel.status === filters.status);
    }

    if (filters.valorMin) {
      filtered = filtered.filter(
        (imovel) => imovel.valorAtual >= parseInt(filters.valorMin)
      );
    }

    if (filters.valorMax) {
      filtered = filtered.filter(
        (imovel) => imovel.valorAtual <= parseInt(filters.valorMax)
      );
    }

    if (filters.quartosMin) {
      filtered = filtered.filter(
        (imovel) => imovel.quartos >= parseInt(filters.quartosMin)
      );
    }

    if (filters.banheirosMin) {
      filtered = filtered.filter(
        (imovel) => imovel.banheiros >= parseInt(filters.banheirosMin)
      );
    }

    setFilteredImoveis(filtered);
  }, [filters, imoveis]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: "",
      cidade: "",
      estado: "",
      status: "",
      valorMin: "",
      valorMax: "",
      quartosMin: "",
      banheirosMin: "",
    });
  };

  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="px-4 sm:container m-auto py-12">
        {/* Cabeçalho da página */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Todos os Imóveis
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore nossa carteira completa de imóveis em recuperação e
            disponíveis para revenda. Use os filtros para encontrar o imóvel
            ideal.
          </p>
        </div>

        {/* Alerta de erro de rede */}
        {anyError && (
          <div className="mb-6">
            <FirestoreErrorAlert error={anyError} onRetry={retryAllData} />
          </div>
        )}

        {/* Barra de busca e filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          {/* Busca principal */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por título, descrição, cidade..."
                value={filters.searchTerm}
                onChange={(e) =>
                  handleFilterChange("searchTerm", e.target.value)
                }
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors hover:cursor-pointer"
            >
              <Filter className="w-5 h-5" />
              Filtros
              {hasActiveFilters && (
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  !
                </span>
              )}
            </button>
          </div>

          {/* Filtros avançados */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Filtro por cidade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    Cidade
                  </label>
                  <select
                    value={filters.cidade}
                    onChange={(e) =>
                      handleFilterChange("cidade", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 hover:cursor-pointer"
                  >
                    <option value="">Todas as cidades</option>
                    {filterOptions.cidades.map((cidade) => (
                      <option key={cidade} value={cidade}>
                        {cidade}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro por estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    Estado
                  </label>
                  <select
                    value={filters.estado}
                    onChange={(e) =>
                      handleFilterChange("estado", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 hover:cursor-pointer"
                  >
                    <option value="">Todos os estados</option>
                    {filterOptions.estados.map((estado) => (
                      <option key={estado} value={estado}>
                        {estado}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro por status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CheckCircle className="inline w-4 h-4 mr-1" />
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 hover:cursor-pointer"
                  >
                    <option value="">Todos os status</option>
                    {filterOptions.status.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro por valor mínimo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    Valor Mínimo
                  </label>
                  <input
                    type="number"
                    step={1000}
                    placeholder="R$ 0"
                    value={filters.valorMin}
                    onChange={(e) =>
                      handleFilterChange("valorMin", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  />
                </div>

                {/* Filtro por valor máximo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    Valor Máximo
                  </label>
                  <input
                    type="number"
                    step={1000}
                    placeholder="R$ ∞"
                    value={filters.valorMax}
                    onChange={(e) =>
                      handleFilterChange("valorMax", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                  />
                </div>

                {/* Filtro por número mínimo de quartos */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Bed className="inline w-4 h-4 mr-1" />
                    Quartos (mín.)
                  </label>
                  <select
                    value={filters.quartosMin}
                    onChange={(e) =>
                      handleFilterChange("quartosMin", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 hover:cursor-pointer"
                  >
                    <option value="">Qualquer</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                {/* Filtro por número mínimo de banheiros */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Bath className="inline w-4 h-4 mr-1" />
                    Banheiros (mín.)
                  </label>
                  <select
                    value={filters.banheirosMin}
                    onChange={(e) =>
                      handleFilterChange("banheirosMin", e.target.value)
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 hover:cursor-pointer"
                  >
                    <option value="">Qualquer</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>
              </div>

              {/* Botão limpar filtros */}
              {hasActiveFilters && (
                <div className="flex justify-end">
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors hover:cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Limpar Filtros
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Resultados */}
        <div className="mb-6">
          <p className="text-gray-600">
            Mostrando {filteredImoveis.length} de {imoveis.length} imóveis
            {hasActiveFilters && " (filtrado)"}
          </p>
        </div>

        {/* Grid de imóveis */}
        {filteredImoveis.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImoveis.map((imovel) => (
              <PropertyCard key={imovel.id} imovel={imovel} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum imóvel encontrado
            </h3>
            <p className="text-gray-500 mb-4">
              Tente ajustar os filtros para encontrar o que procura.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-slate-600 hover:text-slate-800 font-medium"
              >
                Limpar todos os filtros
              </button>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ImoveisPage;
