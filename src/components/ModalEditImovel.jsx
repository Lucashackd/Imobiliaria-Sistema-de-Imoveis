import { useState, useContext, useEffect } from "react";
import { ImoveisContext } from "../contexts/ImoveisContextRealtime";
import { ImobiliariasContext } from "../contexts/ImobiliariasContextRealtime";
import { CorretoresContext } from "../contexts/corretoresContextRealtime";

const ModalEditImovel = ({ selectedImovel, onSave, onCancel }) => {
  const { updateImovel } = useContext(ImoveisContext);
  const { imobiliarias, updateImobiliaria } = useContext(ImobiliariasContext);
  const { corretores, updateCorretor } = useContext(CorretoresContext);

  // Função para formatar valor inicial (mesma formatação do CrudImoveis)
  const formatInitialValue = (value) => {
    if (!value) return "";
    const amount = Number(value) / 100;
    return amount.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const [formData, setFormData] = useState({
    title: selectedImovel ? selectedImovel.title : "",
    cidade: selectedImovel ? selectedImovel.cidade : "",
    estado: selectedImovel ? selectedImovel.estado : "RS",
    area: selectedImovel ? selectedImovel.area?.toString() || "" : "",
    quartos: selectedImovel ? selectedImovel.quartos?.toString() || "" : "",
    banheiros: selectedImovel ? selectedImovel.banheiros?.toString() || "" : "",
    valorAtual: selectedImovel
      ? formatInitialValue(Number(selectedImovel.valorAtual) * 100) || ""
      : "",
    descricao: selectedImovel ? selectedImovel.descricao : "",
    status: selectedImovel ? selectedImovel.status : "disponivel",
    imobiliaria: selectedImovel ? selectedImovel.imobiliariaVenda || "" : "",
    corretor: selectedImovel ? selectedImovel.corretorVenda || "" : "",
  });
  const [newImageFile, setNewImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    selectedImovel?.imageUrl || null
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Função para formatar valor monetário durante a digitação (igual ao CrudImoveis)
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

  // Função para converter valor formatado para número (igual ao CrudImoveis)
  const parseCurrencyValue = (formattedValue) => {
    if (!formattedValue) return 0;
    // Remove R$, espaços e pontos (separadores de milhares), substitui vírgula por ponto
    const cleanValue = formattedValue
      .replace(/[R$\s]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    return parseFloat(cleanValue) || 0;
  };

  const getStatusConfig = (status) => {
    const statusConfigs = {
      disponivel: {
        label: "Disponível",
        color: "bg-green-800 text-white",
        pinColor: "bg-green-800",
      },
      "em análise": {
        label: "Em Análise",
        color: "bg-orange-600 text-white",
        pinColor: "bg-orange-600",
      },
      "em negociação": {
        label: "Em Negociação",
        color: "bg-blue-800 text-white",
        pinColor: "bg-blue-800",
      },
      vendido: {
        label: "Vendido",
        color: "bg-green-400 text-gray-800",
        pinColor: "bg-green-400",
      },
    };
    return statusConfigs[status] || statusConfigs.disponivel;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Lista de campos que podem ser editados quando o status é "vendido"
    const vendidoEditableFields = [
      "status",
      "imobiliaria",
      "corretor",
      "cidade",
      "estado",
      "area",
      "quartos",
      "banheiros",
    ];

    // Se o status atual é "vendido", só permite mudança em campos específicos
    if (
      formData.status === "vendido" &&
      !vendidoEditableFields.includes(name)
    ) {
      return;
    }

    if (name === "valorAtual") {
      const formattedValue = formatCurrencyInput(value);
      setFormData((prev) => ({
        ...prev,
        [name]: formattedValue,
      }));
    } else if (name === "area" || name === "quartos" || name === "banheiros") {
      // Para campos numéricos, permite apenas números
      const numericValue = value.replace(/\D/g, "");
      setFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    } else {
      setFormData((prev) => {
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
    }
  };

  const handleImageChange = (e) => {
    // Não permite mudança de imagem se o status for "vendido"
    if (formData.status === "vendido") {
      return;
    }

    const file = e.target.files[0];
    if (file) {
      setNewImageFile(file);

      // Criar preview da imagem
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    // Não permite remoção de imagem se o status for "vendido"
    if (formData.status === "vendido") {
      return;
    }

    setNewImageFile(null);
    setImagePreview(selectedImovel?.imageUrl || null);
  };

  // Verifica se os campos devem estar desabilitados (vendido ou salvando)
  const isFieldsDisabled = formData.status === "vendido" || isSaving;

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Validação para status vendido
      if (formData.status === "vendido") {
        if (!formData.imobiliaria) {
          alert(
            "Para imóveis vendidos, é obrigatório selecionar a imobiliária responsável."
          );
          setIsSaving(false);
          return;
        }

        // Se for corretor autônomo, o corretor é obrigatório
        if (formData.imobiliaria === "autonomo" && !formData.corretor) {
          alert(
            "Para vendas de corretor autônomo, é obrigatório selecionar o corretor responsável."
          );
          setIsSaving(false);
          return;
        }
      }

      // Remove formatação do valor antes de enviar
      const valorAtualNumerico = parseCurrencyValue(formData.valorAtual);

      const dataToSend = {
        ...formData,
        valorAtual: valorAtualNumerico,
        area: parseFloat(formData.area) || 0,
        quartos: parseInt(formData.quartos) || 0,
        banheiros: parseInt(formData.banheiros) || 0,
      };

      // Só adiciona imageUrl se existir e não for undefined
      if (selectedImovel?.imageUrl) {
        dataToSend.imageUrl = selectedImovel.imageUrl;
      }

      // Se o status foi alterado para "vendido", adiciona dataVenda e valorVenda
      if (formData.status === "vendido") {
        // Se o imóvel já estava vendido, mantém a dataVenda original
        if (selectedImovel?.status === "vendido") {
          dataToSend.dataVenda = selectedImovel.dataVenda;
          dataToSend.valorVenda = selectedImovel.valorVenda;
        } else {
          // Se está sendo vendido agora, define nova dataVenda
          dataToSend.dataVenda = new Date();
          dataToSend.valorVenda = valorAtualNumerico;
        }
        // Adicionar informações de venda
        dataToSend.imobiliariaVenda = formData.imobiliaria;
        dataToSend.corretorVenda = formData.corretor;
      } else {
        // Se o status não é "vendido", remove dataVenda, valorVenda e informações de venda
        // Usando delete para garantir que os campos sejam removidos do Firestore
        dataToSend.dataVenda = null;
        dataToSend.valorVenda = null;
        dataToSend.imobiliariaVenda = null;
        dataToSend.corretorVenda = null;
      }

      // Remove campos auxiliares antes de enviar
      const { imobiliaria: _, corretor: __, ...dataToSendClean } = dataToSend;

      // Passa o arquivo de imagem como terceiro parâmetro se houver nova imagem
      await updateImovel(selectedImovel.id, dataToSendClean, newImageFile);

      // Lógica de incremento/decremento de vendas
      if (formData.status === "vendido") {
        // Caso 1: Status mudou de não vendido para vendido (primeira venda)
        if (selectedImovel?.status !== "vendido") {
          const valorVenda = valorAtualNumerico;

          // Incrementar quantidadeVendas e valorVendas do corretor
          if (formData.corretor) {
            const corretor = corretores.find((c) => c.id === formData.corretor);
            if (corretor) {
              const novaQuantidade = (corretor.quantidadeVendas || 0) + 1;
              const novoValorVendas = (corretor.valorVendas || 0) + valorVenda;
              await updateCorretor(formData.corretor, {
                ...corretor,
                quantidadeVendas: novaQuantidade,
                valorVendas: novoValorVendas,
              });
            }
          }

          // Incrementar quantidadeVendas e valorVendas da imobiliária (apenas se não for autônomo)
          if (formData.imobiliaria && formData.imobiliaria !== "autonomo") {
            const imobiliaria = imobiliarias.find(
              (i) => i.id === formData.imobiliaria
            );
            if (imobiliaria) {
              const novaQuantidade = (imobiliaria.quantidadeVendas || 0) + 1;
              const novoValorVendas =
                (imobiliaria.valorVendas || 0) + valorVenda;
              await updateImobiliaria(formData.imobiliaria, {
                ...imobiliaria,
                quantidadeVendas: novaQuantidade,
                valorVendas: novoValorVendas,
              });
            }
          }
        }
        // Caso 2: Imóvel já estava vendido, mas os dados de venda mudaram
        else if (selectedImovel?.status === "vendido") {
          const corretorAnterior = selectedImovel.corretorVenda;
          const imobiliariaAnterior = selectedImovel.imobiliariaVenda;
          const novoCorretor = formData.corretor;
          const novaImobiliaria = formData.imobiliaria;
          const valorVendaAnterior =
            selectedImovel.valorVenda || selectedImovel.valorAtual || 0;
          const novoValorVenda = valorAtualNumerico;
          const diferencaValor = novoValorVenda - valorVendaAnterior;

          // Se o valor da venda mudou, ajustar os valores sem mudar vendedores
          if (
            diferencaValor !== 0 &&
            corretorAnterior === novoCorretor &&
            imobiliariaAnterior === novaImobiliaria
          ) {
            // Ajustar valorVendas do corretor
            if (novoCorretor) {
              const corretor = corretores.find((c) => c.id === novoCorretor);
              if (corretor) {
                const novoValorVendas =
                  (corretor.valorVendas || 0) + diferencaValor;
                await updateCorretor(novoCorretor, {
                  ...corretor,
                  valorVendas: Math.max(novoValorVendas, 0),
                });
              }
            }

            // Ajustar valorVendas da imobiliária (se não for autônomo)
            if (novaImobiliaria && novaImobiliaria !== "autonomo") {
              const imobiliaria = imobiliarias.find(
                (i) => i.id === novaImobiliaria
              );
              if (imobiliaria) {
                const novoValorVendas =
                  (imobiliaria.valorVendas || 0) + diferencaValor;
                await updateImobiliaria(novaImobiliaria, {
                  ...imobiliaria,
                  valorVendas: Math.max(novoValorVendas, 0),
                });
              }
            }

            // Atualizar o valor da venda no imóvel
            dataToSend.valorVenda = novoValorVenda;
          }

          // Se o corretor mudou
          if (corretorAnterior !== novoCorretor) {
            const valorVenda = selectedImovel.valorVenda || valorAtualNumerico;

            // Decrementar do corretor anterior
            if (corretorAnterior) {
              const corretorAnt = corretores.find(
                (c) => c.id === corretorAnterior
              );
              if (corretorAnt) {
                const novaQuantidadeAnt = Math.max(
                  (corretorAnt.quantidadeVendas || 0) - 1,
                  0
                );
                const novoValorVendasAnt = Math.max(
                  (corretorAnt.valorVendas || 0) - valorVenda,
                  0
                );
                await updateCorretor(corretorAnterior, {
                  ...corretorAnt,
                  quantidadeVendas: novaQuantidadeAnt,
                  valorVendas: novoValorVendasAnt,
                });
              }
            }

            // Incrementar no novo corretor
            if (novoCorretor) {
              const corretorNovo = corretores.find(
                (c) => c.id === novoCorretor
              );
              if (corretorNovo) {
                const novaQuantidadeNovo =
                  (corretorNovo.quantidadeVendas || 0) + 1;
                const novoValorVendasNovo =
                  (corretorNovo.valorVendas || 0) + valorVenda;
                await updateCorretor(novoCorretor, {
                  ...corretorNovo,
                  quantidadeVendas: novaQuantidadeNovo,
                  valorVendas: novoValorVendasNovo,
                });
              }
            }
          }

          // Se a imobiliária mudou
          if (imobiliariaAnterior !== novaImobiliaria) {
            const valorVenda = selectedImovel.valorVenda || valorAtualNumerico;

            // Decrementar da imobiliária anterior (se não for autônomo)
            if (imobiliariaAnterior && imobiliariaAnterior !== "autonomo") {
              const imobiliariaAnt = imobiliarias.find(
                (i) => i.id === imobiliariaAnterior
              );
              if (imobiliariaAnt) {
                const novaQuantidadeAnt = Math.max(
                  (imobiliariaAnt.quantidadeVendas || 0) - 1,
                  0
                );
                const novoValorVendasAnt = Math.max(
                  (imobiliariaAnt.valorVendas || 0) - valorVenda,
                  0
                );
                await updateImobiliaria(imobiliariaAnterior, {
                  ...imobiliariaAnt,
                  quantidadeVendas: novaQuantidadeAnt,
                  valorVendas: novoValorVendasAnt,
                });
              }
            }

            // Incrementar na nova imobiliária (se não for autônomo)
            if (novaImobiliaria && novaImobiliaria !== "autonomo") {
              const imobiliariaNova = imobiliarias.find(
                (i) => i.id === novaImobiliaria
              );
              if (imobiliariaNova) {
                const novaQuantidadeNova =
                  (imobiliariaNova.quantidadeVendas || 0) + 1;
                const novoValorVendasNova =
                  (imobiliariaNova.valorVendas || 0) + valorVenda;
                await updateImobiliaria(novaImobiliaria, {
                  ...imobiliariaNova,
                  quantidadeVendas: novaQuantidadeNova,
                  valorVendas: novoValorVendasNova,
                });
              }
            }
          }
        }
      }
      // Caso 3: Status mudou de vendido para não vendido (cancelar venda)
      else if (
        formData.status !== "vendido" &&
        selectedImovel?.status === "vendido"
      ) {
        const valorVenda =
          selectedImovel.valorVenda || selectedImovel.valorAtual || 0;

        // Decrementar vendas do corretor anterior
        if (selectedImovel.corretorVenda) {
          const corretorAnt = corretores.find(
            (c) => c.id === selectedImovel.corretorVenda
          );
          if (corretorAnt) {
            const novaQuantidadeAnt = Math.max(
              (corretorAnt.quantidadeVendas || 0) - 1,
              0
            );
            const novoValorVendasAnt = Math.max(
              (corretorAnt.valorVendas || 0) - valorVenda,
              0
            );
            await updateCorretor(selectedImovel.corretorVenda, {
              ...corretorAnt,
              quantidadeVendas: novaQuantidadeAnt,
              valorVendas: novoValorVendasAnt,
            });
          }
        }

        // Decrementar vendas da imobiliária anterior (se não for autônomo)
        if (
          selectedImovel.imobiliariaVenda &&
          selectedImovel.imobiliariaVenda !== "autonomo"
        ) {
          const imobiliariaAnt = imobiliarias.find(
            (i) => i.id === selectedImovel.imobiliariaVenda
          );
          if (imobiliariaAnt) {
            const novaQuantidadeAnt = Math.max(
              (imobiliariaAnt.quantidadeVendas || 0) - 1,
              0
            );
            const novoValorVendasAnt = Math.max(
              (imobiliariaAnt.valorVendas || 0) - valorVenda,
              0
            );
            await updateImobiliaria(selectedImovel.imobiliariaVenda, {
              ...imobiliariaAnt,
              quantidadeVendas: novaQuantidadeAnt,
              valorVendas: novoValorVendasAnt,
            });
          }
        }
      }
      onSave();
    } catch {
      alert("Erro ao salvar alterações. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-400/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center flex items-center justify-center gap-2">
          {isSaving && (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-700"></div>
          )}
          {isSaving ? "Salvando Alterações..." : "Editar Imóvel"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Primeira linha - Título e Valor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Título:
              </label>
              <input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="Digite o título do imóvel"
              />
            </div>

            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Valor Atual:
              </label>
              <div className="relative">
                <span
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 font-medium ${
                    isFieldsDisabled ? "text-gray-500" : "text-blue-700"
                  }`}
                >
                  R$
                </span>
                <input
                  name="valorAtual"
                  value={formData.valorAtual}
                  onChange={handleInputChange}
                  type="text"
                  disabled={isFieldsDisabled}
                  className={`w-full pl-12 pr-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                    isFieldsDisabled
                      ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                      : ""
                  }`}
                  placeholder="0"
                />
              </div>
            </div>
          </div>
          {/* Segunda linha - Localização e Características */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Cidade:
              </label>
              <input
                name="cidade"
                value={formData.cidade}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="Digite a cidade"
              />
            </div>

            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Estado:
              </label>
              <input
                name="estado"
                value={formData.estado}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="RS"
              />
            </div>

            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Área (m²):
              </label>
              <input
                name="area"
                value={formData.area}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="0"
              />
            </div>
          </div>
          {/* Terceira linha - Quartos e Banheiros */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Quartos:
              </label>
              <input
                name="quartos"
                value={formData.quartos}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Banheiros:
              </label>
              <input
                name="banheiros"
                value={formData.banheiros}
                onChange={handleInputChange}
                type="text"
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : ""
                }`}
                placeholder="0"
              />
            </div>
          </div>
          {/* Quarta linha - Descrição (largura total) */}
          <div>
            <label className="block text-blue-900 font-medium mb-2">
              Descrição:
            </label>
            <textarea
              name="descricao"
              value={formData.descricao}
              onChange={handleInputChange}
              rows="4"
              disabled={isFieldsDisabled}
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 resize-none ${
                isFieldsDisabled
                  ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                  : ""
              }`}
              placeholder="Digite uma descrição do imóvel"
            />
          </div>
          {/* Mensagem de aviso quando salvando */}
          {isSaving && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <div>
                <p className="text-blue-800 font-medium">
                  Salvando alterações...
                </p>
                <p className="text-blue-600 text-sm">
                  Por favor, aguarde enquanto processamos as informações.
                </p>
              </div>
            </div>
          )}{" "}
          {/* Quinta linha - Imagem (largura total) */}
          <div>
            <label className="block text-blue-900 font-medium mb-2">
              Imagem do Imóvel:
            </label>
            <div className="space-y-3">
              {/* Preview da imagem atual ou nova */}
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview do imóvel"
                    className="w-full h-40 object-cover rounded-lg border border-blue-200"
                  />
                  {newImageFile && !isFieldsDisabled && (
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}

              {/* Input para nova imagem */}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={isFieldsDisabled}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 ${
                  isFieldsDisabled
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed file:bg-gray-200 file:text-gray-500"
                    : ""
                }`}
              />

              {!imagePreview && (
                <div
                  className={`w-full h-40 border-2 border-dashed rounded-lg flex items-center justify-center ${
                    isFieldsDisabled
                      ? "bg-gray-50 border-gray-300"
                      : "bg-gray-100 border-gray-300"
                  }`}
                >
                  <div
                    className={`text-center ${
                      isFieldsDisabled ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    <div className="text-3xl mb-2">📷</div>
                    <p className="text-sm">Nenhuma imagem</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Sexta linha - Status (por último) */}
          <div>
            <label className="block text-blue-900 font-medium mb-2">
              Status:
            </label>
            <div className="relative mb-3">
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                disabled={isSaving}
                className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 appearance-none bg-white ${
                  isSaving ? "bg-gray-100 text-gray-600 cursor-not-allowed" : ""
                }`}
              >
                <option value="disponivel">Disponível</option>
                <option value="em análise">Em Análise</option>
                <option value="em negociação">Em Negociação</option>
                <option value="vendido">Vendido</option>
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg
                  className={`w-5 h-5 ${
                    isFieldsDisabled ? "text-gray-500" : "text-blue-700"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
            <div className="flex items-center mb-4">
              <div
                className={`w-3 h-3 rounded-full mr-2 ${
                  getStatusConfig(formData.status).pinColor
                }`}
              ></div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  getStatusConfig(formData.status).color
                }`}
              >
                {getStatusConfig(formData.status).label}
              </span>
            </div>

            {/* Campos de venda - aparecem apenas quando status é "vendido" */}
            {formData.status === "vendido" && (
              <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                <h4 className="text-sm font-medium text-red-800 mb-3">
                  Informações da Venda
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-red-700 font-medium mb-2">
                      Imobiliária Responsável *
                    </label>
                    <select
                      name="imobiliaria"
                      value={formData.imobiliaria}
                      onChange={handleInputChange}
                      disabled={isSaving}
                      className={`w-full px-3 py-2 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                        isSaving ? "bg-gray-100 cursor-not-allowed" : ""
                      }`}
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
                        de Teste" no CRUD de imóveis.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-red-700 font-medium mb-2">
                      Corretor Responsável{" "}
                      {formData.imobiliaria === "autonomo" ? "*" : "(Opcional)"}
                    </label>
                    <select
                      name="corretor"
                      value={formData.corretor}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                        isSaving || !formData.imobiliaria
                          ? "bg-gray-100 cursor-not-allowed"
                          : ""
                      }`}
                      required={formData.imobiliaria === "autonomo"}
                      disabled={!formData.imobiliaria || isSaving}
                    >
                      <option value="">
                        {!formData.imobiliaria
                          ? "Primeiro selecione uma imobiliária"
                          : "Selecione um corretor"}
                      </option>
                      {getCorretoresByImobiliaria(formData.imobiliaria).length >
                      0 ? (
                        getCorretoresByImobiliaria(formData.imobiliaria).map(
                          (corretor) => (
                            <option key={corretor.id} value={corretor.id}>
                              {corretor.nome}
                            </option>
                          )
                        )
                      ) : formData.imobiliaria ? (
                        <option disabled>
                          Nenhum corretor encontrado para esta opção
                        </option>
                      ) : null}
                    </select>
                    {formData.imobiliaria &&
                      getCorretoresByImobiliaria(formData.imobiliaria)
                        .length === 0 && (
                        <p className="text-sm text-amber-600 mt-1">
                          Nenhum corretor encontrado para esta imobiliária.
                        </p>
                      )}
                  </div>
                </div>
              </div>
            )}

            {isFieldsDisabled && (
              <p className="text-sm text-orange-600 mt-2 font-medium">
                ⚠️ Imóvel vendido - Título, valor e descrição não podem ser
                alterados
              </p>
            )}
          </div>
          {/* Botões de ação */}
          <div className="flex gap-3 pt-4 justify-end">
            <button
              type="button"
              disabled={isSaving}
              className={`px-6 py-2 font-semibold rounded-lg shadow transition-colors duration-200 ${
                isSaving
                  ? "bg-gray-200 cursor-not-allowed text-gray-400"
                  : "bg-gray-300 hover:bg-gray-400 text-gray-700 cursor-pointer"
              }`}
              onClick={onCancel}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`px-6 py-2 font-semibold rounded-lg shadow transition-colors duration-200 flex items-center gap-2 ${
                isSaving
                  ? "bg-gray-400 cursor-not-allowed text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              }`}
            >
              {isSaving && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              {isSaving ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalEditImovel;
