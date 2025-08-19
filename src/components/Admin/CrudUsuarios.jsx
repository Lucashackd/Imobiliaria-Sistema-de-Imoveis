import { useState, useEffect, useCallback } from "react";
import { authService } from "../../services/firebase-auth";
import { userService } from "../../services/firebase-users";
import { useAuth } from "../../hooks/useAuth";
import { FormatCPF, CleanCPF, ValidateCPF } from "../../lib/formatters";

const CrudUsuarios = () => {
  const { user: currentUser } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [allUsuarios, setAllUsuarios] = useState([]); // Para manter todos os usuários para pesquisa
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Estados para pesquisa e paginação
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const itemsPerPage = 20;

  const [addForm, setAddForm] = useState({
    nome: "",
    email: "",
    cpf: "",
    senha: "",
    confirmarSenha: "",
  });
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);

  // Função para aplicar filtros e paginação
  const applyFiltersAndPagination = useCallback(
    (data, search, page, append = false) => {
      let filteredData = data;

      // Aplicar filtro de pesquisa
      if (search) {
        const searchLower = search.toLowerCase();
        const searchClean = CleanCPF(search); // Remove formatação do termo de busca
        filteredData = data.filter(
          (user) =>
            user.nome?.toLowerCase().includes(searchLower) ||
            user.email?.toLowerCase().includes(searchLower) ||
            user.cpf?.includes(searchClean) || // Busca no CPF sem formatação
            FormatCPF(user.cpf)?.toLowerCase().includes(searchLower) // Busca no CPF formatado
        );
      }

      // Aplicar paginação
      const startIndex = (page - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedData = filteredData.slice(startIndex, endIndex);

      if (append && page > 1) {
        // Anexar aos dados existentes (scroll infinito)
        setUsuarios((prevUsuarios) => [...prevUsuarios, ...paginatedData]);
      } else {
        // Substituir dados (primeira página ou nova pesquisa)
        setUsuarios(paginatedData);
      }

      setHasMore(endIndex < filteredData.length);
      return paginatedData;
    },
    []
  );

  // Carregar usuários
  const fetchUsuarios = useCallback(
    async (options = {}) => {
      const { search = "", page = 1, append = false } = options;

      try {
        setLoading(true);
        const allUsers = await userService.getAllUsers();
        setAllUsuarios(allUsers);

        applyFiltersAndPagination(allUsers, search, page, append);
        setCurrentPage(page);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    },
    [applyFiltersAndPagination]
  );

  // Função para carregar dados iniciais
  const loadInitialData = useCallback(
    async (search = "") => {
      await fetchUsuarios({ search, page: 1, append: false });
    },
    [fetchUsuarios]
  );

  // Função para carregar mais dados (scroll infinito)
  const loadMoreData = useCallback(async () => {
    if (loading || !hasMore) return;

    const nextPage = currentPage + 1;
    applyFiltersAndPagination(allUsuarios, searchTerm, nextPage, true);
    setCurrentPage(nextPage);
  }, [
    loading,
    hasMore,
    currentPage,
    allUsuarios,
    searchTerm,
    applyFiltersAndPagination,
  ]);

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

  const handleAddFormChange = (e) => {
    const { name, value } = e.target;

    if (name === "cpf") {
      // Aplica formatação apenas na exibição
      setAddForm((prev) => ({
        ...prev,
        [name]: FormatCPF(value),
      }));
    } else {
      setAddForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccess(false);

    if (
      !addForm.nome ||
      !addForm.email ||
      !addForm.cpf ||
      !addForm.senha ||
      !addForm.confirmarSenha
    ) {
      setFormError("Preencha todos os campos.");
      return;
    }

    // Validação da senha
    if (addForm.senha.length < 6) {
      setFormError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (addForm.senha !== addForm.confirmarSenha) {
      setFormError("As senhas não coincidem.");
      return;
    }

    // Validação do CPF
    if (!ValidateCPF(addForm.cpf)) {
      setFormError("CPF inválido. Verifique os dados inseridos.");
      return;
    }

    // Criação de usuário no Firebase Auth
    const result = await authService.createUserInAuth(
      addForm.email,
      addForm.senha
    );
    if (result.success && result.uid) {
      // Cadastrar dados extras no Firestore
      try {
        await userService.addUserWithCustomId(result.uid, {
          nome: addForm.nome,
          email: addForm.email,
          cpf: CleanCPF(addForm.cpf), // Salva apenas os números
          status: true, // Usuário ativo por padrão
        });
        setSuccess(true);
        setAddForm({
          nome: "",
          email: "",
          cpf: "",
          senha: "",
          confirmarSenha: "",
        });
        setShowAddForm(false);
        await loadInitialData(); // Recarregar lista
      } catch {
        setFormError("Usuário criado, mas erro ao salvar dados no sistema.");
      }
    } else {
      setFormError(result.error || "Erro ao cadastrar usuário.");
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    // Impedir que o usuário autenticado desative a si mesmo
    if (currentUser && currentUser.id === userId) {
      alert("Você não pode desativar sua própria conta.");
      return;
    }

    try {
      if (currentStatus) {
        await userService.disableUser(userId);
      } else {
        await userService.activateUser(userId);
      }
      await loadInitialData(); // Recarregar lista
    } catch (error) {
    }
  };

  const handleDeleteUser = async (userId) => {
    // Impedir que o usuário autenticado delete a si mesmo
    if (currentUser && currentUser.id === userId) {
      alert("Você não pode deletar sua própria conta.");
      return;
    }

    if (
      window.confirm(
        "Tem certeza que deseja deletar este usuário? Esta ação não pode ser desfeita."
      )
    ) {
      setDeletingUser(userId);
      try {
        await userService.deleteUser(userId);
        await loadInitialData(); // Recarregar lista
      } catch (error) {
      } finally {
        setDeletingUser(null);
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("pt-BR");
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
            Gerenciamento de Usuários
          </h2>
          <p className="text-gray-600 mt-1">
            Adicione, gerencie ou remova usuários do sistema
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
          >
            {showAddForm ? "Cancelar" : "Adicionar Usuário"}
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
              placeholder="Pesquisar por nome, email ou CPF..."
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
            Adicionar Novo Usuário
          </h3>
          <form
            onSubmit={handleAddSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome
              </label>
              <input
                type="text"
                name="nome"
                value={addForm.nome}
                onChange={handleAddFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={addForm.email}
                onChange={handleAddFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CPF
              </label>
              <input
                type="text"
                name="cpf"
                value={addForm.cpf}
                onChange={handleAddFormChange}
                placeholder="000.000.000-00"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Senha (mínimo 6 caracteres)
              </label>
              <input
                type="password"
                name="senha"
                value={addForm.senha}
                onChange={handleAddFormChange}
                minLength="6"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar Senha
              </label>
              <input
                type="password"
                name="confirmarSenha"
                value={addForm.confirmarSenha}
                onChange={handleAddFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2">
              {formError && (
                <div className="text-red-600 text-sm mb-3">{formError}</div>
              )}
              {success && (
                <div className="text-green-600 text-sm mb-3">
                  Usuário cadastrado com sucesso!
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
                >
                  Adicionar Usuário
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormError("");
                    setSuccess(false);
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold rounded-lg shadow transition-colors duration-200"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Lista de usuários */}
      {loading && usuarios.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-4xl mb-4">⏳</div>
          <p className="text-gray-500">Carregando usuários...</p>
        </div>
      ) : usuarios && usuarios.length > 0 ? (
        <>
          {/* Vista Desktop - Tabela (oculta em mobile) */}
          <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuário
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CPF
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data de Cadastro
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {usuarios.map((usuario) => (
                    <tr
                      key={usuario.id}
                      className={`hover:bg-gray-50 ${
                        currentUser && currentUser.id === usuario.id
                          ? "bg-blue-50 border-l-4 border-blue-500"
                          : ""
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="flex items-center">
                            <div className="text-sm font-medium text-gray-900">
                              {usuario.nome}
                              {currentUser && currentUser.id === usuario.id && (
                                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                                  Você
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {usuario.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {FormatCPF(usuario.cpf)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            usuario.status
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {usuario.status ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(usuario.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        {currentUser && currentUser.id === usuario.id ? (
                          // Se for o usuário autenticado, mostra botões desabilitados
                          <div className="flex space-x-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                              Sua conta
                            </span>
                            <span className="text-xs text-gray-500 flex items-center">
                              Não é possível alterar
                            </span>
                          </div>
                        ) : (
                          // Se não for o usuário autenticado, mostra botões normais
                          <>
                            <button
                              onClick={() =>
                                handleToggleStatus(usuario.id, usuario.status)
                              }
                              className={`px-3 py-1 rounded text-xs font-semibold transition-colors duration-200 ${
                                usuario.status
                                  ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                                  : "bg-green-500 hover:bg-green-600 text-white"
                              }`}
                            >
                              {usuario.status ? "Desativar" : "Ativar"}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(usuario.id)}
                              disabled={deletingUser === usuario.id}
                              className={`px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-semibold transition-colors duration-200 ${
                                deletingUser === usuario.id
                                  ? "bg-red-400 cursor-not-allowed"
                                  : ""
                              }`}
                            >
                              {deletingUser === usuario.id && (
                                <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent"></div>
                              )}
                              {deletingUser === usuario.id
                                ? "Deletando..."
                                : "Deletar"}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vista Mobile/Tablet - Cards (visível apenas em telas menores) */}
          <div className="lg:hidden space-y-4">
            {usuarios.map((usuario) => (
              <div
                key={usuario.id}
                className={`bg-white rounded-lg shadow-md border p-4 ${
                  currentUser && currentUser.id === usuario.id
                    ? "border-l-4 border-blue-500 bg-blue-50"
                    : "border-gray-200"
                }`}
              >
                {/* Header do Card */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <h3 className="text-base font-semibold text-gray-900">
                        {usuario.nome}
                      </h3>
                      {currentUser && currentUser.id === usuario.id && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                          Você
                        </span>
                      )}
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          usuario.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {usuario.status ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 break-all">
                      {usuario.email}
                    </p>
                  </div>
                </div>

                {/* Informações do Usuário */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                      CPF
                    </label>
                    <p className="text-sm text-gray-900">
                      {FormatCPF(usuario.cpf)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                      Data de Cadastro
                    </label>
                    <p className="text-sm text-gray-900">
                      {formatDate(usuario.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Ações */}
                <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-gray-200">
                  {currentUser && currentUser.id === usuario.id ? (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                      <span className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md text-sm font-semibold">
                        Sua conta
                      </span>
                      <span className="text-xs text-gray-500">
                        Não é possível alterar
                      </span>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() =>
                          handleToggleStatus(usuario.id, usuario.status)
                        }
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-semibold transition-colors duration-200 ${
                          usuario.status
                            ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                      >
                        {usuario.status ? "Desativar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(usuario.id)}
                        disabled={deletingUser === usuario.id}
                        className={`flex-1 sm:flex-none px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2 ${
                          deletingUser === usuario.id
                            ? "bg-red-400 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {deletingUser === usuario.id && (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        )}
                        {deletingUser === usuario.id
                          ? "Deletando..."
                          : "Deletar"}
                      </button>
                    </>
                  )}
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

          {!loading && hasMore && usuarios.length > 0 && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMoreData}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
              >
                Carregar mais usuários
              </button>
            </div>
          )}

          {!hasMore && usuarios.length > 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                Todos os usuários foram carregados
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">
            {searchTerm
              ? "Nenhum usuário encontrado para a pesquisa"
              : "Nenhum usuário encontrado"}
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? "Tente pesquisar com outros termos"
              : 'Clique em "Adicionar Usuário" para começar'}
          </p>
        </div>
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

export default CrudUsuarios;
