import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  const companyLogo = import.meta.env.VITE_PUBLIC_LOGO_DARK_URL;

  return (
    <div className="bg-slate-800 text-white py-12">
      <div className="px-4 sm:container m-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4 col-span-2">
            <img src={companyLogo} alt="Logo da Empresa" className="h-12" />
            <p className="text-gray-300 text-sm leading-relaxed">
              Sistema completo para gestão imobiliária. Oferecemos soluções
              modernas e eficientes para imobiliárias, corretores e gestão de
              imóveis.
            </p>
            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <span>📞</span>
                <span>(00) 00000-0000</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📧</span>
                <span>contato@sistema-imobiliario.com.br</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📍</span>
                <span>Sua Cidade, Estado</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Links Rápidos</h3>
            <ul className="space-y-2 text-gray-300">
              <li
                onClick={() => {
                  const element = document.getElementById("dashboardSection");
                  if (element) {
                    window.scrollTo({
                      top: element.offsetTop,
                      behavior: "smooth",
                    });
                  } else {
                    navigate("/home");
                  }
                }}
                className="hover:text-renova transition-colors duration-200 cursor-pointer"
              >
                Dashboard
              </li>
              <li
                onClick={() => {
                  const element = document.getElementById("imoveisSection");
                  if (element) {
                    window.scrollTo({
                      top: element.offsetTop,
                      behavior: "smooth",
                    });
                  } else {
                    navigate("/home");
                  }
                }}
                className="hover:text-renova transition-colors duration-200 cursor-pointer"
              >
                Imóveis
              </li>
              <li
                onClick={() => {
                  const element = document.getElementById("partnerSection");
                  if (element) {
                    window.scrollTo({
                      top: element.offsetTop,
                      behavior: "smooth",
                    });
                  } else {
                    navigate("/home");
                  }
                }}
                className="hover:text-renova transition-colors duration-200 cursor-pointer"
              >
                Parceiros
              </li>
            </ul>
          </div>

          {/* Serviços */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Serviços</h3>
            <ul className="space-y-2 text-gray-300 select-none">
              <li>
                <span>Recuperação de Imóveis</span>
              </li>
              <li>
                <span>Gestão de Vendas</span>
              </li>
              <li>
                <span>Consultoria Jurídica</span>
              </li>
              <li>
                <span>Crédito Associativo</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Linha divisória e copyright */}
        <div className="border-t border-slate-600 mt-8 pt-6">
          <div className="text-center text-gray-400 text-sm">
            <p>
              © {new Date().getFullYear()} Sistema Imobiliário. Todos os
              direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
