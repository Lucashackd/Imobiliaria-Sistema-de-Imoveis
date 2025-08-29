import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const companyLogo = import.meta.env.VITE_PUBLIC_LOGO_DARK_URL;
  const companyLogoMobile = import.meta.env.VITE_PUBLIC_LOGO_MOBILE_URL;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
  };

  const handleAdminNavigation = () => {
    setIsMenuOpen(false);
    navigate("/admin");
  };

  return (
    <div className="bg-slate-800 text-white shadow-lg border-b border-slate-600">
      {/* Header principal */}
      <div className="flex items-center p-4 relative lg:grid lg:grid-cols-3 lg:gap-4 justify-center">
        {/* Botão hamburger - visível apenas no mobile - posicionado à esquerda */}
        <button
          onClick={toggleMenu}
          className="lg:hidden flex flex-col items-center justify-center w-8 h-8 space-y-1 focus:outline-none absolute left-4"
          aria-label="Toggle menu"
        >
          <span
            className={`block w-6 h-0.5 bg-white transition-transform duration-300 ${
              isMenuOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-white transition-opacity duration-300 ${
              isMenuOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-white transition-transform duration-300 ${
              isMenuOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>

        {/* Logo - centralizado no mobile, à esquerda no desktop com largura fixa */}
        <div className="flex-shrink-0 lg:flex lg:justify-start">
          <Link id="Logo" to={{ pathname: "/" }}>
            <img
              src={companyLogo}
              alt="Logo"
              className="h-10 sm:h-12 hidden sm:block"
            />
            <img
              src={companyLogoMobile}
              alt="Logo"
              className="h-10 sm:h-12 block sm:hidden"
            />
          </Link>
        </div>

        {/* Menu desktop centralizado - oculto no mobile */}
        <div id="Menu" className="hidden lg:flex lg:justify-center">
          <ul className="flex space-x-6 text-white font-semibold">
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

        {/* Botões desktop - posição fixa à direita */}
        <div
          id="login_register"
          className="hidden lg:flex lg:justify-end items-center"
        >
          {user ? (
            <div className="flex items-center space-x-3">
              <span className="text-white text-sm">Olá, {user.nome}</span>
              <button
                onClick={handleAdminNavigation}
                className="text-white hover:bg-blue-600 text-sm hover:text-white px-4 py-2 cursor-pointer rounded-lg font-bold transition-colors duration-300 border border-slate-600 hover:border-blue-400"
              >
                Administração
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-500 text-sm text-white px-4 py-2 font-bold rounded-lg cursor-pointer transition-colors duration-300 shadow-md"
              >
                Sair
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-white hover:bg-blue-600 text-sm hover:text-white px-4 py-2 cursor-pointer rounded-lg font-bold mr-3.5 transition-colors duration-300 border border-slate-600 hover:border-blue-400"
                onClick={() => setIsMenuOpen(false)}
              >
                Entrar
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Menu mobile - expandível */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          isMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 py-4 bg-slate-700 border-t border-slate-600">
          {/* Menu items mobile */}
          <ul className="space-y-3 mb-6">
            <li>
              <button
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
                  setIsMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-renova transition-colors duration-200 py-2 font-semibold"
              >
                Dashboard
              </button>
            </li>
            <li>
              <button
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
                  setIsMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-renova transition-colors duration-200 py-2 font-semibold"
              >
                Imóveis
              </button>
            </li>
            <li>
              <button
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
                  setIsMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-renova transition-colors duration-200 py-2 font-semibold"
              >
                Parceiros
              </button>
            </li>
            <li>
              <button className="block w-full text-left text-white hover:text-renova transition-colors duration-200 py-2 font-semibold">
                Relatórios
              </button>
            </li>
          </ul>

          {/* Botões mobile */}
          <div className="space-y-2 pt-3 border-t border-slate-600">
            {user ? (
              <>
                <div className="text-white text-center py-2 text-sm">
                  Olá, {user.nome}
                </div>
                <button
                  onClick={handleAdminNavigation}
                  className="block w-full text-center text-white hover:bg-blue-600 px-3 py-2.5 text-sm rounded-lg font-bold transition-colors duration-300 border border-slate-500 hover:border-blue-400"
                >
                  Administração
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full text-center bg-red-600 hover:bg-red-500 text-white px-3 py-2.5 text-sm font-bold rounded-lg transition-colors duration-300 shadow-md"
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block w-full text-center text-white hover:bg-blue-600 px-3 py-2.5 text-sm rounded-lg font-bold transition-colors duration-300 border border-slate-500 hover:border-blue-400"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Entrar
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
