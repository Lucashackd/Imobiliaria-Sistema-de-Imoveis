import { useState, useContext, useEffect } from "react";
import { CorretoresContext } from "../contexts/corretoresContextRealtime";
import { ImobiliariasContext } from "../contexts/ImobiliariasContextRealtime";
import { FormatPhone, CleanPhone } from "../lib/formatters";

const ModalEditCorretor = ({ selectedCorretor, onSave, onCancel }) => {
  const { updateCorretor } = useContext(CorretoresContext);
  const { imobiliarias } = useContext(ImobiliariasContext);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome: selectedCorretor ? selectedCorretor.nome : "",
    email: selectedCorretor ? selectedCorretor.email : "",
    telefone: selectedCorretor ? FormatPhone(selectedCorretor.telefone) : "",
    imobiliaria: selectedCorretor ? selectedCorretor.imobiliaria : "",
    avaliacao: selectedCorretor ? selectedCorretor.avaliacao || "" : "",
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
      // Validação específica para avaliação (0-5)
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
        // Preserva os campos de vendas existentes
        quantidadeVendas: selectedCorretor.quantidadeVendas || 0,
        valorVendas: selectedCorretor.valorVendas || 0,
        avaliacao:
          Math.round((parseFloat(formData.avaliacao) || 0) * 100) / 100, // Arredonda para 2 casas decimais
      };
      await updateCorretor(selectedCorretor.id, formDataToSubmit);
      onSave();
    } catch {
      alert("Erro ao atualizar corretor");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-400/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">
          Editar Corretor
        </h2>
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
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder={formData.nome}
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
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder={formData.email}
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">
              Telefone:
            </label>
            <input
              name="telefone"
              value={formData.telefone}
              onChange={handleInputChange}
              disabled={isSaving}
              type="tel"
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder="(11) 99999-9999"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">
              Imobiliária:
            </label>
            <select
              name="imobiliaria"
              value={formData.imobiliaria}
              onChange={handleInputChange}
              disabled={isSaving}
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder={formData.imobiliaria}
            >
              <option value="" defaultValue={true}>
                Autônomo
              </option>
              {imobiliarias &&
                imobiliarias.map((imobiliaria) => (
                  <option key={imobiliaria.id} value={imobiliaria.nome}>
                    {imobiliaria.nome}
                  </option>
                ))}
            </select>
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
              className={`w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder="0.0"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className={`flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold rounded-lg shadow transition-colors duration-200 flex items-center justify-center gap-2 ${
                isSaving ? "bg-gray-100 text-gray-600 cursor-not-allowed" : ""
              }`}
            >
              {isSaving && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              {isSaving ? "Salvando..." : "Salvar"}
            </button>
            <button
              type="button"
              disabled={isSaving}
              className={`flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 cursor-pointer font-semibold rounded-lg shadow transition-colors duration-200 ${
                isSaving ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              onClick={onCancel}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalEditCorretor;
