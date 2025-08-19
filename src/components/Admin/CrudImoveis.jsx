import { useState, useContext, useEffect, useCallback } from "react";
import { ImoveisContext } from "../../contexts/ImoveisContextRealtime";
import { ImobiliariasContext } from "../../contexts/ImobiliariasContextRealtime";
import { CorretoresContext } from "../../contexts/corretoresContextRealtime";
import ModalEditImovel from "../ModalEditImovel";

const CrudImoveis = () => {
  const { addImovel, fetchImoveis, deleteImovel, imoveis } =
    useContext(ImoveisContext);
  const { imobiliarias, updateImobiliaria } = useContext(ImobiliariasContext);
  const { corretores, updateCorretor } = useContext(CorretoresContext);

  const [isEditing, setIsEditing] = useState(false);
  const [selectedImovel, setSelectedImovel] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Estados para pesquisa e paginação
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [addingProperty, setAddingProperty] = useState(false);
  const [deletingImovel, setDeletingImovel] = useState(null);

  const [addForm, setAddForm] = useState({
    title: "",
    cidade: "",
    estado: "RS",
    valorAtual: "",
    valorOriginal: "",
    area: "",
    quartos: "",
    banheiros: "",
    descricao: "",
    status: "disponivel",
    imobiliaria: "",
    corretor: "",
    imagem: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Função para carregar dados iniciais
  const loadInitialData = useCallback(
    async (search = "") => {
      setLoading(true);
      try {
        const result = await fetchImoveis({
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
    [fetchImoveis]
  );

  // Função para carregar mais dados (scroll infinito)
  const loadMoreData = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = currentPage + 1;
      const result = await fetchImoveis({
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
  }, [fetchImoveis, currentPage, hasMore, loading, searchTerm]);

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
    setAddingProperty(true);

    try {
      // Validação para status vendido
      if (addForm.status === "vendido") {
        if (!addForm.imobiliaria) {
          alert(
            "Para imóveis vendidos, é obrigatório selecionar a imobiliária responsável."
          );
          setAddingProperty(false);
          return;
        }

        // Se for corretor autônomo, o corretor é obrigatório
        if (addForm.imobiliaria === "autonomo" && !addForm.corretor) {
          alert(
            "Para vendas de corretor autônomo, é obrigatório selecionar o corretor responsável."
          );
          setAddingProperty(false);
          return;
        }
      }

      const imovelData = {
        ...addForm,
        valorAtual: parseCurrencyValue(addForm.valorAtual),
        valorOriginal: parseCurrencyValue(addForm.valorOriginal),
        area: parseFloat(addForm.area) || 0,
        quartos: parseInt(addForm.quartos) || 0,
        banheiros: parseInt(addForm.banheiros) || 0,
        createdAt: new Date(),
        views: 0,
        dataVenda: addForm.status === "vendido" ? new Date() : null,
        valorVenda:
          addForm.status === "vendido"
            ? parseCurrencyValue(addForm.valorAtual)
            : null,
        // Adicionar informações de venda apenas se status for "vendido"
        ...(addForm.status === "vendido" && {
          imobiliariaVenda: addForm.imobiliaria,
          corretorVenda: addForm.corretor,
        }),
      };

      // Remove a propriedade imagem do objeto imovelData pois será passada separadamente
      const {
        imagem: _,
        imobiliaria: __,
        corretor: ___,
        ...imovelDataWithoutImage
      } = imovelData;

      // Passa o arquivo de imagem como segundo parâmetro
      const id = await addImovel(imovelDataWithoutImage, addForm.imagem);
      if (id) {
        // Se o status for "vendido", incrementar quantidadeVendas e valorVendas
        if (addForm.status === "vendido") {
          const valorVenda = parseCurrencyValue(addForm.valorAtual);

          // Incrementar quantidadeVendas e valorVendas do corretor
          if (addForm.corretor) {
            const corretor = corretores.find((c) => c.id === addForm.corretor);
            if (corretor) {
              const novaQuantidade = (corretor.quantidadeVendas || 0) + 1;
              const novoValorVendas = (corretor.valorVendas || 0) + valorVenda;
              await updateCorretor(addForm.corretor, {
                ...corretor,
                quantidadeVendas: novaQuantidade,
                valorVendas: novoValorVendas,
              });
            }
          }

          // Incrementar quantidadeVendas e valorVendas da imobiliária (apenas se não for autônomo)
          if (addForm.imobiliaria && addForm.imobiliaria !== "autonomo") {
            const imobiliaria = imobiliarias.find(
              (i) => i.id === addForm.imobiliaria
            );
            if (imobiliaria) {
              const novaQuantidade = (imobiliaria.quantidadeVendas || 0) + 1;
              const novoValorVendas =
                (imobiliaria.valorVendas || 0) + valorVenda;
              await updateImobiliaria(addForm.imobiliaria, {
                ...imobiliaria,
                quantidadeVendas: novaQuantidade,
                valorVendas: novoValorVendas,
              });
            }
          }
        }

        setAddForm({
          title: "",
          cidade: "",
          estado: "RS",
          valorAtual: "",
          valorOriginal: "",
          area: "",
          quartos: "",
          banheiros: "",
          descricao: "",
          status: "disponivel",
          imobiliaria: "",
          corretor: "",
          imagem: null,
        });
        setImagePreview(null);
        setShowAddForm(false);
      }
    } catch (error) {
      alert("Erro ao adicionar imóvel. Tente novamente.");
    } finally {
      setAddingProperty(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar este imóvel?")) {
      setDeletingImovel(id);
      try {
        await deleteImovel(id);
      } catch (error) {
      } finally {
        setDeletingImovel(null);
      }
    }
  };

  const handleEdit = (id) => {
    const imovelToEdit = imoveis.find((imovel) => imovel.id === id);
    setSelectedImovel(imovelToEdit);
    setIsEditing(true);
  };

  const handleAddFormChange = (e) => {
    const { name, value } = e.target;
    setAddForm((prev) => {
      const newForm = {
        ...prev,
        [name]: value,
      };

      // Se o status mudou e não é mais "vendido", limpar campos de venda
      if (name === "status" && value !== "vendido") {
        newForm.imobiliaria = "";
        newForm.corretor = "";
      }

      // Se a imobiliária mudou, limpar o corretor selecionado
      if (name === "imobiliaria") {
        newForm.corretor = "";
      }

      return newForm;
    });
  };

  // Função para formatar valor monetário durante a digitação
  const formatCurrencyInput = (value) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, "");

    // Se não há números, retorna vazio
    if (!numbers) return "";

    // Limita a 11 dígitos (até 999.999.999,99)
    const limitedNumbers = numbers.slice(0, 11);

    // Converte para número (centavos)
    const amount = parseInt(limitedNumbers) / 100;

    // Formata como moeda brasileira
    return amount.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Função para converter valor formatado para número
  const parseCurrencyValue = (formattedValue) => {
    if (!formattedValue) return 0;
    // Remove R$, espaços e pontos (separadores de milhares), substitui vírgula por ponto
    const cleanValue = formattedValue
      .replace(/[R$\s]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(cleanValue) || 0;
  };

  // Função para lidar com mudanças nos campos numéricos
  const handleNumericChange = (e) => {
    const { name, value } = e.target;

    // Para valores monetários, aplica formatação automática
    if (name === "valorAtual" || name === "valorOriginal") {
      const formattedValue = formatCurrencyInput(value);
      setAddForm((prev) => ({
        ...prev,
        [name]: formattedValue,
      }));
    } else {
      // Para área, quartos e banheiros, permite apenas números inteiros
      const numericValue = value.replace(/\D/g, "");
      setAddForm((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    }
  };

  // Função para lidar com evento de colar (paste) nos campos monetários
  const handleCurrencyPaste = (e) => {
    e.preventDefault();
    const { name } = e.target;
    const pastedData = e.clipboardData.getData("text");

    if (name === "valorAtual" || name === "valorOriginal") {
      const formattedValue = formatCurrencyInput(pastedData);
      setAddForm((prev) => ({
        ...prev,
        [name]: formattedValue,
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAddForm((prev) => ({
        ...prev,
        imagem: file,
      }));

      // Criar preview da imagem
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setAddForm((prev) => ({
      ...prev,
      imagem: null,
    }));
    setImagePreview(null);
  };

  // Função para buscar nome da imobiliária pelo ID
  const getImobiliariaNome = (id) => {
    if (id === "autonomo") return "Corretor Autônomo";
    const imobiliaria = imobiliarias.find((i) => i.id === id);
    return imobiliaria ? imobiliaria.nome : "N/A";
  };

  // Função para buscar nome do corretor pelo ID
  const getCorretorNome = (id) => {
    const corretor = corretores.find((c) => c.id === id);
    return corretor ? corretor.nome : "N/A";
  };

  // Função para filtrar corretores pela imobiliária selecionada
  const getCorretoresByImobiliaria = (imobiliariaId) => {
    if (!imobiliariaId) return [];

    // Se selecionou "autonomo", retorna corretores autônomos
    if (imobiliariaId === "autonomo") {
      return corretores.filter(
        (corretor) =>
          corretor.imobiliaria === "autonomo" || !corretor.imobiliaria
      );
    }

    // Para imobiliárias específicas, busca o nome da imobiliária pelo ID
    const imobiliariaSelecionada = imobiliarias.find(
      (i) => i.id === imobiliariaId
    );
    if (!imobiliariaSelecionada) return [];

    const nomeImobiliaria = imobiliariaSelecionada.nome;

    // Filtra corretores que pertencem a esta imobiliária
    return corretores.filter(
      (corretor) => corretor.imobiliaria === nomeImobiliaria
    );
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
            Gerenciamento de Imóveis
          </h2>
          <p className="text-gray-600 mt-1">
            Adicione, edite ou remova imóveis do sistema
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200 hover:cursor-pointer"
          >
            {showAddForm ? "Cancelar" : "Adicionar Imóvel"}
          </button>
          <button
            onClick={() => handleSearch()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow transition-colors duration-200 hover:cursor-pointer"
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
              placeholder="Pesquisar por título, cidade, estado, descrição ou status..."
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
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            {addingProperty && (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            )}
            {addingProperty
              ? "Adicionando Novo Imóvel..."
              : "Adicionar Novo Imóvel"}
          </h3>
          <form
            onSubmit={handleAddSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Título
              </label>
              <input
                type="text"
                name="title"
                value={addForm.title}
                onChange={handleAddFormChange}
                disabled={addingProperty}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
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
                disabled={addingProperty}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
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
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Valor Atual (R$)
              </label>
              <input
                type="text"
                name="valorAtual"
                value={addForm.valorAtual}
                onChange={handleNumericChange}
                onPaste={handleCurrencyPaste}
                disabled={addingProperty}
                placeholder="R$ 0,00"
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Valor Original (R$)
              </label>
              <input
                type="text"
                name="valorOriginal"
                value={addForm.valorOriginal}
                onChange={handleNumericChange}
                onPaste={handleCurrencyPaste}
                placeholder="R$ 0,00"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Imagem do Imóvel
              </label>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={addingProperty}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 ${
                    addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                  }`}
                />
                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-md border"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 hover:cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Área (m²)
              </label>
              <input
                type="text"
                name="area"
                value={addForm.area}
                onChange={handleNumericChange}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quartos
              </label>
              <input
                type="text"
                name="quartos"
                value={addForm.quartos}
                onChange={handleNumericChange}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Banheiros
              </label>
              <input
                type="text"
                name="banheiros"
                value={addForm.banheiros}
                onChange={handleNumericChange}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={addForm.status}
                onChange={handleAddFormChange}
                disabled={addingProperty}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              >
                <option value="disponivel">Disponível</option>
                <option value="em análise">Em Análise</option>
                <option value="em negociação">Negociação</option>
                <option value="vendido">Vendido</option>
              </select>
            </div>

            {/* Campos de venda - aparecem apenas quando status é "vendido" */}
            {addForm.status === "vendido" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Imobiliária Responsável *
                  </label>
                  <select
                    name="imobiliaria"
                    value={addForm.imobiliaria}
                    onChange={handleAddFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Selecione uma opção</option>
                    <option value="autonomo">Corretor Autônomo</option>
                    {imobiliarias && imobiliarias.length > 0 ? (
                      imobiliarias.map((imobiliaria) => (
                        <option key={imobiliaria.id} value={imobiliaria.id}>
                          {imobiliaria.nome}
                        </option>
                      ))
                    ) : (
                      <option disabled>Nenhuma imobiliária encontrada</option>
                    )}
                  </select>
                  {(!imobiliarias || imobiliarias.length === 0) && (
                    <p className="text-sm text-amber-600 mt-1">
                      Nenhuma imobiliária cadastrada. Use o botão "Criar Dados
                      de Teste".
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Corretor Responsável{" "}
                    {addForm.imobiliaria === "autonomo" ? "*" : "(Opcional)"}
                  </label>
                  <select
                    name="corretor"
                    value={addForm.corretor}
                    onChange={handleAddFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={addForm.imobiliaria === "autonomo"}
                    disabled={!addForm.imobiliaria}
                  >
                    <option value="">
                      {!addForm.imobiliaria
                        ? "Primeiro selecione uma imobiliária"
                        : "Selecione um corretor"}
                    </option>
                    {getCorretoresByImobiliaria(addForm.imobiliaria).length >
                    0 ? (
                      getCorretoresByImobiliaria(addForm.imobiliaria).map(
                        (corretor) => (
                          <option key={corretor.id} value={corretor.id}>
                            {corretor.nome}
                          </option>
                        )
                      )
                    ) : addForm.imobiliaria ? (
                      <option disabled>
                        Nenhum corretor encontrado para esta opção
                      </option>
                    ) : null}
                  </select>
                  {addForm.imobiliaria &&
                    getCorretoresByImobiliaria(addForm.imobiliaria).length ===
                      0 && (
                      <p className="text-sm text-amber-600 mt-1">
                        Nenhum corretor encontrado para esta imobiliária.
                      </p>
                    )}
                </div>
              </>
            )}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descrição
              </label>
              <textarea
                name="descricao"
                value={addForm.descricao}
                onChange={handleAddFormChange}
                disabled={addingProperty}
                rows={3}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  addingProperty ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                required
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={addingProperty}
                className={`px-4 py-2 font-semibold rounded-lg shadow transition-colors duration-200 flex items-center gap-2 ${
                  addingProperty
                    ? "bg-gray-400 cursor-not-allowed text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white hover:cursor-pointer"
                }`}
              >
                {addingProperty && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                {addingProperty ? "Adicionando..." : "Adicionar Imóvel"}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                disabled={addingProperty}
                className={`px-4 py-2 font-semibold rounded-lg shadow transition-colors duration-200 ${
                  addingProperty
                    ? "bg-gray-200 cursor-not-allowed text-gray-400"
                    : "bg-gray-300 hover:bg-gray-400 text-gray-700 hover:cursor-pointer"
                }`}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de imóveis */}
      {imoveis && imoveis.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {imoveis.map((imovel) => (
              <div
                key={imovel.id}
                className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex flex-col h-full">
                  {/* Imagem do imóvel */}
                  {imovel.imageUrl ? (
                    <div className="w-full h-48 overflow-hidden">
                      <img
                        src={imovel.imageUrl}
                        alt={imovel.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <div className="text-gray-400 text-center">
                        <div className="text-4xl mb-2">🏠</div>
                        <p className="text-sm">Sem imagem</p>
                      </div>
                    </div>
                  )}

                  {/* Conteúdo do card */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        {imovel.title}
                      </h3>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          📍 {imovel.cidade}, {imovel.estado}
                        </p>
                        <p>
                          💰 R${" "}
                          {Number(imovel.valorAtual)?.toLocaleString("pt-BR") ||
                            "0"}
                        </p>
                        <p>
                          📏 {imovel.area}m² • 🛏️ {imovel.quartos} • 🚿{" "}
                          {imovel.banheiros}
                        </p>
                        <p>
                          Status:
                          <span
                            className={`ml-1 px-2 py-1 rounded-full text-xs ${
                              imovel.status === "disponivel"
                                ? "bg-green-100 text-green-800"
                                : imovel.status === "vendido"
                                ? "border-2 border-green-500 text-green-600 bg-white"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {imovel.status}
                          </span>
                        </p>
                        {/* Informações de venda - só aparece se o imóvel foi vendido */}
                        {imovel.status === "vendido" &&
                          (imovel.imobiliariaVenda || imovel.corretorVenda) && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                              <p className="font-medium text-gray-700 mb-1">
                                Informações da Venda:
                              </p>
                              {imovel.imobiliariaVenda && (
                                <p>
                                  🏢{" "}
                                  {getImobiliariaNome(imovel.imobiliariaVenda)}
                                </p>
                              )}
                              {imovel.corretorVenda && (
                                <p>
                                  👤 {getCorretorNome(imovel.corretorVenda)}
                                </p>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleEdit(imovel.id)}
                        disabled={deletingImovel === imovel.id}
                        className={`flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 hover:cursor-pointer ${
                          deletingImovel === imovel.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(imovel.id)}
                        disabled={deletingImovel === imovel.id}
                        className={`flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded shadow transition-colors duration-200 hover:cursor-pointer flex items-center justify-center gap-1 ${
                          deletingImovel === imovel.id
                            ? "bg-red-400 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {deletingImovel === imovel.id && (
                          <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>
                        )}
                        {deletingImovel === imovel.id
                          ? "Deletando..."
                          : "Deletar"}
                      </button>
                    </div>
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

          {!loading && hasMore && imoveis.length > 0 && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMoreData}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition-colors duration-200"
              >
                Carregar mais imóveis
              </button>
            </div>
          )}

          {!hasMore && imoveis.length > 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">Todos os imóveis foram carregados</p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏠</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">
            {searchTerm
              ? "Nenhum imóvel encontrado para a pesquisa"
              : "Nenhum imóvel encontrado"}
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? "Tente pesquisar com outros termos"
              : 'Clique em "Adicionar Imóvel" para começar'}
          </p>
        </div>
      )}

      {/* Modal de edição */}
      {isEditing && (
        <ModalEditImovel
          selectedImovel={selectedImovel}
          onSave={() => {
            setIsEditing(false);
            setSelectedImovel(null);
          }}
          onCancel={() => {
            setIsEditing(false);
            setSelectedImovel(null);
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

export default CrudImoveis;
