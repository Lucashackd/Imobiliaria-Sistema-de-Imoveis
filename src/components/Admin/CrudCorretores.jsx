import { useState, useContext, useEffect, useCallback } from "react";
import { CorretoresContext } from "../../contexts/corretoresContextRealtime";
import { ImobiliariasContext } from "../../contexts/ImobiliariasContextRealtime";
import { FormatPhone, CleanPhone } from "../../lib/formatters";
import ModalEditCorretor from "../ModalEditCorretor";

const CrudCorretores = () => {
  const { addCorretor, fetchCorretores, deleteCorretor, corretores } =
    useContext(CorretoresContext);
  const { imobiliarias } = useContext(ImobiliariasContext);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCorretor, setSelectedCorretor] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Estados para pesquisa e paginação
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [addingCorretor, setAddingCorretor] = useState(false);
  const [deletingCorretor, setDeletingCorretor] = useState(null);

  const [addForm, setAddForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    imobiliaria: "",
    avaliacao: "",
  });

  // Função para carregar dados iniciais
  const loadInitialData = useCallback(
    async (search = "") => {
      setLoading(true);
      try {
        const result = await fetchCorretores({
          page: 1,
          searchTerm: search,
          append: false,
        });
        setCurrentPage(1);
        // Verificação de segurança para evitar erro quando result é undefined
        if (result && typeof result === "object") {
          setHasMore(result.hasMore || false);
        } else {
          setHasMore(false);
        }
      } catch (error) {
        setHasMore(false);
      }
      setLoading(false);
    },
    [fetchCorretores]
  );

  // Função para carregar mais dados (scroll infinito)
  const loadMoreData = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = currentPage + 1;
      const result = await fetchCorretores({
        page: nextPage,
        searchTerm: searchTerm,
        append: true,
      });
      setCurrentPage(nextPage);
      // Verificação de segurança para evitar erro quando result é undefined
      if (result && typeof result === "object") {
        setHasMore(result.hasMore || false);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      setHasMore(false);
    }
    setLoading(false);
  }, [fetchCorretores, currentPage, hasMore, loading, searchTerm]);

  // Função para pesquisar
  const handleSearch = async (search = searchTerm) => {
    await loadInitialData(search);
  };

  // Effect para carregar dados iniciais
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Effect para scroll infinito
  useEffect(() => {
    const handleScroll = () => {
      // Lógica do scroll infinito
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 1000
      ) {
        loadMoreData();
      }

      // Lógica do botão scroll to top - aparece após 300px de scroll
      if (window.scrollY > 300) {
        setShowScrollToTop(true);
      } else {
        setShowScrollToTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMoreData]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();

    setAddingCorretor(true);
    try {
      // Limpa o telefone antes de enviar (remove formatação)
      const formDataToSubmit = {
        ...addForm,
        telefone: CleanPhone(addForm.telefone),
        quantidadeVendas: 0, // Inicializa o campo de vendas
        valorVendas: 0, // Inicializa o valor total de vendas
        avaliacao: Math.round((parseFloat(addForm.avaliacao) || 0) * 100) / 100, // Arredonda para 2 casas decimais
      };

      const id = await addCorretor(formDataToSubmit);
      if (id) {
        setAddForm({
          nome: "",
          email: "",
          telefone: "",
          imobiliaria: "",
          avaliacao: "",
        });
        setShowAddForm(false);
      }
    } catch (error) {
    } finally {
      setAddingCorretor(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar este corretor?")) {
      setDeletingCorretor(id);
      try {
        await deleteCorretor(id);
      } catch (error) {
      } finally {
        setDeletingCorretor(null);
      }
    }
  };

  const handleEdit = (id) => {
    const corretorToEdit = corretores.find((corretor) => corretor.id === id);
    setSelectedCorretor(corretorToEdit);
    setIsEditing(true);
  };

  const handleAddFormChange = (e) => {
    const { name, value } = e.target;

    if (name === "telefone") {
      // Permite apenas números e formata automaticamente
      const formattedPhone = FormatPhone(value);
      setAddForm((prev) => ({
        ...prev,
        [name]: formattedPhone,
      }));
    } else if (name === "avaliacao") {
      // Validação específica para avaliação (0-5)
      const numValue = value === "" ? "" : parseFloat(value);
      if (value !== "" && (isNaN(numValue) || numValue < 0)) {
        return; // Não atualiza se valor inválido
      }
      if (numValue > 5) {
        setAddForm((prev) => ({
          ...prev,
          [name]: "5",
        }));
      } else {
        setAddForm((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    } else {
      setAddForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header da seção */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Gerenciamento de Corretores
          </h2>
          <p className="text-gray-600 mt-1">
            Adicione, edite ou remova corretores do sistema
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            {showAddForm ? "Cancelar" : "Adicionar Corretor"}
          </button>
          <button
            onClick={() => handleSearch()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            Atualizar Lista
          </button>
        </div>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white rounded-lg shadow border p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Pesquisar por nome, email, telefone ou imobiliária..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            🔍 Pesquisar
          </button>
          <button
            onClick={() => {
              setSearchTerm("");
              handleSearch("");
            }}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            Limpar
          </button>
        </div>
      </div>

      {/* Formulário de adição */}
      {showAddForm && (
        <div className="bg-gray-50 rounded-lg p-6 border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Adicionar Novo Corretor
          </h3>
          <form
            onSubmit={handleAddSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome
              </label>
              <input
                type="text"
                name="nome"
                value={addForm.nome}
                onChange={handleAddFormChange}
                disabled={addingCorretor}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={addForm.email}
                onChange={handleAddFormChange}
                disabled={addingCorretor}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone
              </label>
              <input
                type="tel"
                name="telefone"
                value={addForm.telefone}
                onChange={handleAddFormChange}
                disabled={addingCorretor}
                placeholder="(11) 99999-9999"
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Imobiliária
              </label>
              <select
                name="imobiliaria"
                value={addForm.imobiliaria}
                onChange={handleAddFormChange}
                disabled={addingCorretor}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              >
                <option value="">Selecione uma opção</option>
                <option value="autonomo">Autônomo</option>
                {imobiliarias.map((imobiliaria) => (
                  <option key={imobiliaria.id} value={imobiliaria.nome}>
                    {imobiliaria.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Avaliação (0-5)
              </label>
              <input
                type="number"
                name="avaliacao"
                value={addForm.avaliacao}
                onChange={handleAddFormChange}
                disabled={addingCorretor}
                min="0"
                max="5"
                step="0.1"
                onInput={(e) => {
                  // Garante que o valor está entre 0 e 5
                  const value = parseFloat(e.target.value);
                  if (value > 5) e.target.value = 5;
                  if (value < 0) e.target.value = 0;
                }}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                placeholder="0.0"
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={addingCorretor}
                className={`px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200 flex items-center gap-2 ${
                  addingCorretor
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
              >
                {addingCorretor && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                {addingCorretor ? "Adicionando..." : "Adicionar Corretor"}
              </button>
              <button
                type="button"
                disabled={addingCorretor}
                onClick={() => setShowAddForm(false)}
                className={`px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold rounded-lg shadow transition-colors duration-200 ${
                  addingCorretor ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de corretores */}
      {corretores && corretores.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {corretores.map((corretor) => (
              <div
                key={corretor.id}
                className="bg-white rounded-lg shadow border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {corretor.nome}
                    </h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>📧 {corretor.email}</p>
                      <p>📞 {corretor.telefone}</p>
                      <div className="flex items-center gap-2">
                        <span>🏢</span>
                        {corretor.imobiliaria &&
                        corretor.imobiliaria !== "autonomo" ? (
                          <span>{corretor.imobiliaria}</span>
                        ) : (
                          <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                            Autônomo
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2 pt-2 border-t border-gray-200">
                        <p className="text-xs">
                          🏆 Vendas: {corretor.quantidadeVendas || 0}
                        </p>
                        <p className="text-xs">
                          💰 Total: R${" "}
                          {(corretor.valorVendas || 0).toLocaleString("pt-BR")}
                        </p>
                      </div>
                      <p className="text-xs mt-1">
                        ⭐ Avaliação: {corretor.avaliacao || 0}/5
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(corretor.id)}
                      disabled={deletingCorretor === corretor.id}
                      className={`flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 ${
                        deletingCorretor === corretor.id
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(corretor.id)}
                      disabled={deletingCorretor === corretor.id}
                      className={`flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 flex items-center justify-center gap-1 ${
                        deletingCorretor === corretor.id
                          ? "bg-red-400 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {deletingCorretor === corretor.id && (
                        <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>
                      )}
                      {deletingCorretor === corretor.id
                        ? "Deletando..."
                        : "Deletar"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Indicador de carregamento e botão carregar mais */}
          {loading && (
            <div className="flex justify-center py-8">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="text-gray-600">Carregando...</span>
              </div>
            </div>
          )}

          {!loading && hasMore && corretores.length > 0 && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMoreData}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
              >
                Carregar mais corretores
              </button>
            </div>
          )}

          {!hasMore && corretores.length > 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                Todos os corretores foram carregados
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">👤</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">
            {searchTerm
              ? "Nenhum corretor encontrado para a pesquisa"
              : "Nenhum corretor encontrado"}
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? "Tente pesquisar com outros termos"
              : 'Clique em "Adicionar Corretor" para começar'}
          </p>
        </div>
      )}

      {/* Modal de edição */}
      {isEditing && (
        <ModalEditCorretor
          selectedCorretor={selectedCorretor}
          onSave={() => {
            setIsEditing(false);
            setSelectedCorretor(null);
          }}
          onCancel={() => {
            setIsEditing(false);
            setSelectedCorretor(null);
          }}
        />
      )}

      {/* Botão Scroll to Top */}
      {showScrollToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-50"
          title="Voltar ao topo"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

export default CrudCorretores;
