import { useState, useEffect, useCallback } from "react";
import {
  CorretorCard,
  ImobiliariaCard,
} from "../../components/Partners/PartnerCard";
import { PartnerSkeletonGrid } from "../../components/Partners/PartnerSkeleton";
import { ScrollToTopButton } from "../../components/ui/ScrollToTopButton";
import { Button } from "../../components/ui/button";
import Header from "../../components/Home/Header";
import Footer from "../../components/Home/Footer";
import { useDataReady } from "../../hooks/useDataReady";
import { FirestoreErrorAlert } from "../../components/ui/NetworkStatusAlert";

export default function ParceirosPage() {
  const [activeTab, setActiveTab] = useState("corretores");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const {
    corretores,
    imobiliarias,
    fetchCorretores,
    fetchImobiliarias,
    anyError,
    retryAllData,
  } = useDataReady();

  // Função para ordenar dados por avaliação (maior para menor)
  const sortByRating = (data) => {
    return [...data].sort((a, b) => (b.avaliacao || 0) - (a.avaliacao || 0));
  };

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchCorretores({ searchTerm: "", page: 1, limit: 12 }),
          fetchImobiliarias({ searchTerm: "", page: 1, limit: 12 }),
        ]);
      } catch (error) {
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [fetchCorretores, fetchImobiliarias]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || isLoading) return;

    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      let result;

      if (activeTab === "corretores") {
        result = await fetchCorretores({
          searchTerm,
          page: nextPage,
          limit: 12,
          append: true,
        });
      } else {
        result = await fetchImobiliarias({
          searchTerm,
          page: nextPage,
          limit: 12,
          append: true,
        });
      }

      // Verificação de segurança para evitar erro quando result é undefined
      if (result && typeof result === "object") {
        setCurrentPage(nextPage);
        setHasMore(result.hasMore || false);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      setHasMore(false); // Para o carregamento infinito em caso de erro
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    isLoadingMore,
    hasMore,
    isLoading,
    currentPage,
    activeTab,
    searchTerm,
    fetchCorretores,
    fetchImobiliarias,
  ]);

  // Scroll infinito
  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + document.documentElement.scrollTop + 1000 >=
      document.documentElement.offsetHeight
    ) {
      loadMore();
    }
  }, [loadMore]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleTabChange = async (newTab) => {
    setActiveTab(newTab);
    setSearchTerm(""); // Limpar pesquisa ao trocar de tab
    setCurrentPage(1);
    setHasMore(true);

    setIsLoading(true);
    try {
      if (newTab === "corretores") {
        await fetchCorretores({ searchTerm: "", page: 1, limit: 12 });
      } else {
        await fetchImobiliarias({ searchTerm: "", page: 1, limit: 12 });
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    setCurrentPage(1);
    setHasMore(true);
    setIsLoading(true);
    try {
      if (activeTab === "corretores") {
        await fetchCorretores({ searchTerm, page: 1, limit: 12 });
      } else {
        await fetchImobiliarias({ searchTerm, page: 1, limit: 12 });
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const clearSearch = async () => {
    setSearchTerm("");
    setCurrentPage(1);
    setHasMore(true);
    setIsLoading(true);
    try {
      if (activeTab === "corretores") {
        await fetchCorretores({ searchTerm: "", page: 1, limit: 12 });
      } else {
        await fetchImobiliarias({ searchTerm: "", page: 1, limit: 12 });
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: "corretores", label: "Corretores", icon: "👤" },
    { id: "imobiliarias", label: "Imobiliárias", icon: "🏢" },
  ];

  // Ordenar dados por avaliação e aplicar aos dados filtrados
  const sortedData = sortByRating(
    activeTab === "corretores" ? corretores : imobiliarias
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="px-4 sm:container m-auto py-12">
        {/* Header da página */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Nossos Parceiros
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Conheça nossos corretores e imobiliárias parceiras. Profissionais
            qualificados prontos para te ajudar a encontrar o imóvel ideal.
            Ordenados por avaliação.
          </p>
        </div>

        {/* Alerta de erro de rede */}
        {anyError && (
          <div className="mb-6">
            <FirestoreErrorAlert error={anyError} onRetry={retryAllData} />
          </div>
        )}

        {/* Navegação por Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex flex-col sm:flex-row sm:space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 hover:cursor-pointer sm:w-auto w-full ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <span className="flex items-center justify-center sm:justify-start gap-2">
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full ml-1">
                      {tab.id === "corretores"
                        ? corretores.length
                        : imobiliarias.length}
                    </span>
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Barra de Pesquisa */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label
                htmlFor="search"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Pesquisar{" "}
                {activeTab === "corretores" ? "Corretores" : "Imobiliárias"}
              </label>
              <input
                id="search"
                type="text"
                placeholder={`Digite o nome, email, telefone${
                  activeTab === "corretores" ? " ou imobiliária" : " ou cidade"
                } para pesquisar...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
              <Button
                onClick={handleSearch}
                disabled={isLoading}
                className="min-w-[120px] hover:cursor-pointer"
              >
                {isLoading ? "🔍 Pesquisando..." : "🔍 Pesquisar"}
              </Button>
              {searchTerm && (
                <Button
                  variant="outline"
                  onClick={clearSearch}
                  disabled={isLoading}
                  className="hover:cursor-pointer"
                >
                  ✖️ Limpar
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {isLoading ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
              </div>
              <PartnerSkeletonGrid count={12} />
            </div>
          ) : sortedData.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Nenhum {activeTab === "corretores" ? "corretor" : "imobiliária"}{" "}
                encontrado
              </h3>
              <p className="text-gray-500">
                {searchTerm
                  ? "Tente ajustar os termos da pesquisa ou limpe os filtros."
                  : `Não há ${
                      activeTab === "corretores" ? "corretores" : "imobiliárias"
                    } cadastrados no momento.`}
              </p>
              {searchTerm && (
                <Button
                  variant="outline"
                  onClick={clearSearch}
                  className="mt-4"
                >
                  ✖️ Limpar Pesquisa
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                  {sortedData.length}{" "}
                  {activeTab === "corretores"
                    ? "Corretor(es)"
                    : "Imobiliária(s)"}
                  {searchTerm && " encontrado(s)"}
                  <span className="text-sm text-gray-500 ml-2">
                    (ordenados por avaliação)
                  </span>
                </h2>
                {searchTerm && (
                  <span className="text-sm text-gray-500">
                    Pesquisando por: "{searchTerm}"
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedData.map((item) =>
                  activeTab === "corretores" ? (
                    <CorretorCard key={item.id} corretor={item} />
                  ) : (
                    <ImobiliariaCard key={item.id} imobiliaria={item} />
                  )
                )}
              </div>

              {/* Loading para scroll infinito */}
              {isLoadingMore && (
                <div className="mt-8">
                  <PartnerSkeletonGrid count={6} />
                </div>
              )}

              {/* Indicador de fim da lista */}
              {!hasMore && sortedData.length > 12 && (
                <div className="text-center mt-8 py-4">
                  <span className="text-gray-500 text-sm">
                    ✨ Você viu todos os{" "}
                    {activeTab === "corretores" ? "corretores" : "imobiliárias"}{" "}
                    disponíveis!
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />

      {/* Botão de scroll to top - aparece quando há mais de 12 itens */}
      {sortedData.length > 12 && <ScrollToTopButton />}
    </div>
  );
}
