import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Home/Header";
import Footer from "../../components/Home/Footer";
import CrudImoveis from "../../components/Admin/CrudImoveis";
import CrudImobiliarias from "../../components/Admin/CrudImobiliarias";
import CrudCorretores from "../../components/Admin/CrudCorretores";
import CrudUsuarios from "../../components/Admin/CrudUsuarios";

const AdminPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("imoveis");
  const [isLoading, setIsLoading] = useState(true);

  // Força a navegação para admin se o usuário estiver autenticado
  useEffect(() => {
    if (user) {
      // Simula um pequeno delay para mostrar o loader e então marca como carregado
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Se não há usuário, redireciona para login
      navigate("/login");
    }
  }, [user, navigate]);

  // Verificar se o usuário está autenticado
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="px-4 sm:container m-auto py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              Acesso Negado
            </h1>
            <p className="text-gray-600">
              Você precisa estar logado para acessar esta página.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Mostrar loader enquanto está carregando
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="px-4 sm:container m-auto py-12">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
            <h2 className="text-2xl font-semibold text-gray-700 mt-6">
              Carregando Painel de Administração
            </h2>
            <p className="text-gray-500 mt-2">Preparando suas informações...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const tabs = [
    { id: "imoveis", label: "Imóveis", icon: "🏠" },
    { id: "imobiliarias", label: "Imobiliárias", icon: "🏢" },
    { id: "corretores", label: "Corretores", icon: "👤" },
    { id: "usuarios", label: "Usuários", icon: "👥" },
  ];

  const renderActiveComponent = () => {
    switch (activeTab) {
      case "imoveis":
        return <CrudImoveis />;
      case "imobiliarias":
        return <CrudImobiliarias />;
      case "corretores":
        return <CrudCorretores />;
      case "usuarios":
        return <CrudUsuarios />;
      default:
        return <CrudImoveis />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="px-4 sm:container m-auto py-12">
        {/* Header da Administração */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Painel de Administração
              </h1>
              <p className="text-gray-600 mt-2">
                Bem-vindo, {user.nome}! Gerencie o sistema através das abas
                abaixo.
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <span className="font-medium">Email:</span> {user.email}
            </div>
          </div>
        </div>

        {/* Navegação por Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex justify-center sm:justify-start space-x-2 sm:space-x-8 px-2 sm:px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 sm:px-1 border-b-2 font-medium text-sm transition-colors duration-200 hover:cursor-pointer min-w-0 flex-shrink-0 ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                  title={tab.label} // Tooltip para mostrar o nome em telas pequenas
                >
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{tab.icon}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Conteúdo da Tab Ativa */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {renderActiveComponent()}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminPage;
