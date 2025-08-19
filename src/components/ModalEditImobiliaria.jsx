import { useState, useContext, useEffect } from "react";
import { ImobiliariasContext } from "../contexts/ImobiliariasContextRealtime";
import { FormatPhone, CleanPhone } from "../lib/formatters";

const ModalEditImobiliaria = ({ selectedImobiliaria, onSave, onCancel }) => {
  const { updateImobiliaria } = useContext(ImobiliariasContext);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome: selectedImobiliaria ? selectedImobiliaria.nome : "",
    cidade: selectedImobiliaria ? selectedImobiliaria.cidade : "",
    estado: "RS", // Fixado como RS
    avaliacao: selectedImobiliaria ? selectedImobiliaria.avaliacao : 0,
    email: selectedImobiliaria ? selectedImobiliaria.email : "",
    telefone: selectedImobiliaria
      ? FormatPhone(selectedImobiliaria.telefone)
      : "",
  });

  useEffect(() => {
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "telefone") {
      // Permite apenas números e formata automaticamente
      const formattedPhone = FormatPhone(value);
      setFormData((prev) => ({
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
        setFormData((prev) => ({
          ...prev,
          [name]: "5",
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Limpa o telefone antes de enviar (remove formatação)
      const formDataToSubmit = {
        ...formData,
        telefone: CleanPhone(formData.telefone),
        avaliacao:
          Math.round((parseFloat(formData.avaliacao) || 0) * 100) / 100, // Arredonda para 2 casas decimais
        // Preserva os valores de vendas existentes
        quantidadeVendas: selectedImobiliaria.quantidadeVendas || 0,
        valorVendas: selectedImobiliaria.valorVendas || 0,
      };

      // Passa o nome antigo da imobiliária para atualizar os corretores se necessário
      await updateImobiliaria(
        selectedImobiliaria.id,
        formDataToSubmit,
        selectedImobiliaria.nome
      );
      onSave();
    } catch {
      alert("Erro ao atualizar imobiliária");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-400/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center p-6 pb-0">
          Editar Imobiliária
        </h2>

        {/* Área com scroll para os inputs */}
        <div className="flex-1 overflow-y-auto px-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Nome:
              </label>
              <input
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                disabled={isSaving}
                type="text"
                className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Digite o nome da imobiliária"
              />
            </div>
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Cidade:
              </label>
              <input
                name="cidade"
                value={formData.cidade}
                onChange={handleInputChange}
                disabled={isSaving}
                type="text"
                className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Digite a cidade"
              />
            </div>
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Estado:
              </label>
              <input
                name="estado"
                value="RS"
                readOnly
                type="text"
                className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                placeholder="Rio Grande do Sul"
              />
            </div>
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Avaliação:
              </label>
              <input
                name="avaliacao"
                value={formData.avaliacao}
                onChange={handleInputChange}
                disabled={isSaving}
                type="number"
                step="0.1"
                min="0"
                max="5"
                onInput={(e) => {
                  // Garante que o valor está entre 0 e 5
                  const value = parseFloat(e.target.value);
                  if (value > 5) e.target.value = 5;
                  if (value < 0) e.target.value = 0;
                }}
                className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="0.0"
              />
            </div>
            <div>
              <label className="block text-blue-900 font-medium mb-2">
                Email:
              </label>
              <input
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isSaving}
                type="email"
                className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="exemplo@email.com"
              />
            </div>
            <div className="pb-4">
              <label className="block text-blue-900 font-medium mb-2">
                Telefone:
              </label>
              <input
                name="telefone"
                value={formData.telefone}
                onChange={handleInputChange}
                disabled={isSaving}
                type="tel"
                className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="(11) 99999-9999"
              />
            </div>
          </form>
        </div>

        {/* Botões fixos na parte inferior */}
        <div className="p-6 pt-0">
          <div className="flex gap-3">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold rounded-lg shadow transition-colors duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Salvando...
                </>
              ) : (
                "Salvar"
              )}
            </button>
            <button
              type="button"
              className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 cursor-pointer font-semibold rounded-lg shadow transition-colors duration-200 disabled:bg-gray-200 disabled:cursor-not-allowed"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalEditImobiliaria;
