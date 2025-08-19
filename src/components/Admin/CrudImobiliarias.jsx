import { useState, useContext, useEffect, useCallback } from "react";
import { ImobiliariasContext } from "../../contexts/ImobiliariasContextRealtime";
import { CorretoresContext } from "../../contexts/corretoresContextRealtime";
import { FormatPhone, CleanPhone } from "../../lib/formatters";
import ModalEditImobiliaria from "../ModalEditImobiliaria";

const CrudImobiliarias = () => {
  const { addImobiliaria, deleteImobiliaria, fetchImobiliarias, imobiliarias } =
    useContext(ImobiliariasContext);
  const { corretores, updateCorretor, fetchCorretores } =
    useContext(CorretoresContext);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedImobiliaria, setSelectedImobiliaria] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Estados para pesquisa e paginação
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [addingImobiliaria, setAddingImobiliaria] = useState(false);
  const [deletingImobiliaria, setDeletingImobiliaria] = useState(null);

  const [addForm, setAddForm] = useState({
    nome: "",
    cidade: "",
    estado: "RS",
    avaliacao: "",
    email: "",
    telefone: "",
  });

  // Função para carregar dados iniciais
  const loadInitialData = useCallback(
    async (search = "") => {
      setLoading(true);
      try {
        const result = await fetchImobiliarias({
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
    [fetchImobiliarias]
  );

  // Função para carregar mais dados (scroll infinito)
  const loadMoreData = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = currentPage + 1;
      const result = await fetchImobiliarias({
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
  }, [fetchImobiliarias, currentPage, hasMore, loading, searchTerm]);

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
    setAddingImobiliaria(true);

    try {
      const imobiliariaData = {
        ...addForm,
        quantidadeVendas: 0, // Inicializa sempre com 0
        valorVendas: 0, // Inicializa o valor total de vendas
        avaliacao: Math.round((parseFloat(addForm.avaliacao) || 0) * 100) / 100, // Arredonda para 2 casas decimais
        telefone: CleanPhone(addForm.telefone),
        createdAt: new Date(),
      };

      const id = await addImobiliaria(imobiliariaData);
      if (id) {
        setAddForm({
          nome: "",
          cidade: "",
          estado: "RS",
          avaliacao: "",
          email: "",
          telefone: "",
        });
        setShowAddForm(false);
      }
    } catch (error) {
    } finally {
      setAddingImobiliaria(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      // Encontrar a imobiliária que será deletada
      const imobiliariaToDelete = imobiliarias.find(
        (imobiliaria) => imobiliaria.id === id
      );

      if (imobiliariaToDelete) {
        // Buscar todos os corretores para filtrar os que pertencem a esta imobiliária
        await fetchCorretores();

        // Filtrar corretores que pertencem a esta imobiliária
        const corretoresDaImobiliaria = corretores.filter(
          (corretor) => corretor.imobiliaria === imobiliariaToDelete.nome
        );

        // Criar mensagem de confirmação personalizada
        let confirmMessage = `Tem certeza que deseja deletar a imobiliária "${imobiliariaToDelete.nome}"?`;
        if (corretoresDaImobiliaria.length > 0) {
          confirmMessage += `\n\n${corretoresDaImobiliaria.length} corretor(es) vinculado(s) a esta imobiliária será(ão) marcado(s) como "Autônomo".`;
        }

        if (window.confirm(confirmMessage)) {
          setDeletingImobiliaria(id);
          try {
            // Atualizar cada corretor para se tornar autônomo
            if (corretoresDaImobiliaria.length > 0) {
              const updatePromises = corretoresDaImobiliaria.map((corretor) =>
                updateCorretor(corretor.id, {
                  ...corretor,
                  imobiliaria: "autonomo",
                })
              );

              // Aguardar todas as atualizações dos corretores
              await Promise.all(updatePromises);
            }

            // Deletar a imobiliária
            await deleteImobiliaria(id);
          } catch {
            alert("Erro ao deletar imobiliária. Tente novamente.");
          } finally {
            setDeletingImobiliaria(null);
          }
        }
      } else {
        if (
          window.confirm("Tem certeza que deseja deletar esta imobiliária?")
        ) {
          setDeletingImobiliaria(id);
          try {
            await deleteImobiliaria(id);
          } catch (error) {
            alert("Erro ao deletar imobiliária. Tente novamente.");
          } finally {
            setDeletingImobiliaria(null);
          }
        }
      }
    } catch {
      alert("Erro ao deletar imobiliária. Tente novamente.");
    }
  };

  const handleEdit = (id) => {
    const imobiliariaToEdit = imobiliarias.find(
      (imobiliaria) => imobiliaria.id === id
    );
    setSelectedImobiliaria(imobiliariaToEdit);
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
      // Permite apenas números decimais entre 0 e 5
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
            Gerenciamento de Imobiliárias
          </h2>
          <p className="text-gray-600 mt-1">
            Adicione, edite ou remova imobiliárias do sistema
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            {showAddForm ? "Cancelar" : "Adicionar Imobiliária"}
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
              placeholder="Pesquisar por nome, cidade, estado ou email..."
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
            Adicionar Nova Imobiliária
          </h3>
          <form
            onSubmit={handleAddSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome da Imobiliária
              </label>
              <input
                type="text"
                name="nome"
                value={addForm.nome}
                onChange={handleAddFormChange}
                disabled={addingImobiliaria}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cidade
              </label>
              <input
                type="text"
                name="cidade"
                value={addForm.cidade}
                onChange={handleAddFormChange}
                disabled={addingImobiliaria}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <input
                type="text"
                name="estado"
                value="RS"
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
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
                disabled={addingImobiliaria}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                disabled={addingImobiliaria}
                placeholder="(11) 99999-9999"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                required
              />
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
                disabled={addingImobiliaria}
                min="0"
                max="5"
                step="0.1"
                onInput={(e) => {
                  // Garante que o valor está entre 0 e 5
                  const value = parseFloat(e.target.value);
                  if (value > 5) e.target.value = 5;
                  if (value < 0) e.target.value = 0;
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={addingImobiliaria}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {addingImobiliaria ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Adicionando...
                  </>
                ) : (
                  "Adicionar Imobiliária"
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                disabled={addingImobiliaria}
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold rounded-lg shadow transition-colors duration-200 disabled:bg-gray-200 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de imobiliárias */}
      {imobiliarias && imobiliarias.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {imobiliarias.map((imobiliaria) => (
              <div
                key={imobiliaria.id}
                className="bg-white rounded-lg shadow border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {imobiliaria.nome}
                    </h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        📍 {imobiliaria.cidade}, {imobiliaria.estado}
                      </p>
                      <p>📧 {imobiliaria.email}</p>
                      <p>📞 {FormatPhone(imobiliaria.telefone)}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <p className="text-sm">
                          🏆 Vendas: {imobiliaria.quantidadeVendas}
                        </p>
                        <p className="text-sm">
                          💰 Total: R${" "}
                          {(imobiliaria.valorVendas || 0).toLocaleString(
                            "pt-BR"
                          )}
                        </p>
                      </div>
                      <p>⭐ Avaliação: {imobiliaria.avaliacao}/5</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(imobiliaria.id)}
                      disabled={deletingImobiliaria === imobiliaria.id}
                      className={`flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 ${
                        deletingImobiliaria === imobiliaria.id
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(imobiliaria.id)}
                      disabled={deletingImobiliaria === imobiliaria.id}
                      className={`flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 flex items-center justify-center gap-1 ${
                        deletingImobiliaria === imobiliaria.id
                          ? "bg-red-400 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {deletingImobiliaria === imobiliaria.id && (
                        <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>
                      )}
                      {deletingImobiliaria === imobiliaria.id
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

          {!loading && hasMore && imobiliarias.length > 0 && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMoreData}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
              >
                Carregar mais imobiliárias
              </button>
            </div>
          )}

          {!hasMore && imobiliarias.length > 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                Todas as imobiliárias foram carregadas
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏢</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">
            {searchTerm
              ? "Nenhuma imobiliária encontrada para a pesquisa"
              : "Nenhuma imobiliária encontrada"}
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? "Tente pesquisar com outros termos"
              : 'Clique em "Adicionar Imobiliária" para começar'}
          </p>
        </div>
      )}

      {/* Modal de edição */}
      {isEditing && (
        <ModalEditImobiliaria
          selectedImobiliaria={selectedImobiliaria}
          onSave={() => {
            setIsEditing(false);
            setSelectedImobiliaria(null);
          }}
          onCancel={() => {
            setIsEditing(false);
            setSelectedImobiliaria(null);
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

export default CrudImobiliarias;
