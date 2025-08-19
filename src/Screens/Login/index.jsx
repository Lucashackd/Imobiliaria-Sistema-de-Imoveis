import Footer from "../../components/Home/Footer";
import Header from "../../components/Home/Header";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { userService } from "../../services/firebase-users";

const Login = () => {
  const { login, isLoading, error, sendPasswordResetEmail } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccess(false);

    if (!form.email || !form.senha) {
      setFormError("Preencha todos os campos.");
      return;
    }

    const result = await login(form.email, form.senha);
    if (result) {
      setSuccess(true);
      // Redirecionar para a área de administração após login bem-sucedido
      setTimeout(() => {
        navigate("/admin");
      }, 1000);
    } else {
      setFormError(error || "Email ou senha inválidos.");
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");
    setIsResetting(true);

    if (!resetEmail) {
      setResetError("Por favor, digite seu email.");
      setIsResetting(false);
      return;
    }

    // Normalizar o email (remover espaços e converter para lowercase)
    const normalizedEmail = resetEmail.trim().toLowerCase();

    try {
      // Verificar se o email existe na coleção usuarios_externo
      const firestoreUser = await userService.getUserByEmail(normalizedEmail);

      if (!firestoreUser) {
        setResetError("Email não encontrado no sistema.");
        setIsResetting(false);
        return;
      }

      // Verificar se o usuário está ativo
      if (!firestoreUser.status) {
        setResetError(
          "Esta conta está desabilitada. Entre em contato com o administrador."
        );
        setIsResetting(false);
        return;
      }

      // Se tudo estiver OK, enviar o email de recuperação
      const result = await sendPasswordResetEmail(normalizedEmail);

      if (result.success) {
        setResetMessage(
          "Email de recuperação enviado! Verifique sua caixa de entrada."
        );
        setResetEmail("");
        setTimeout(() => {
          setShowForgotPassword(false);
          setResetMessage("");
        }, 3000);
      } else {
        setResetError(result.error || "Erro ao enviar email de recuperação.");
      }
    } catch (error) {
      setResetError("Erro interno. Tente novamente mais tarde.");
    }

    setIsResetting(false);
  };

  const openForgotPasswordModal = () => {
    setShowForgotPassword(true);
    setResetError("");
    setResetMessage("");
    setResetEmail("");
  };

  const closeForgotPasswordModal = () => {
    setShowForgotPassword(false);
    setResetError("");
    setResetMessage("");
    setResetEmail("");
  };

  return (
    <div>
      <Header />
      <div className="flex flex-col container mx-auto px-6 py-12">
        <div
          id="modalForm"
          className="bg-gray-200 rounded-lg shadow-md p-8 w-full max-w-2xl mx-auto"
        >
          <div id="formTitle" className="text-center  space-y-4">
            <h1 className="text-3xl font-bold text-gray-800">Login</h1>
            <p className="text-gray-600">Faça login para acessar sua conta</p>
          </div>
          <div id="formContent" className="mt-6">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  E-mail
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border bg-white border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Digite seu e-mail"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Senha
                </label>
                <input
                  type="password"
                  name="senha"
                  value={form.senha}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border bg-white border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Digite sua senha"
                />
              </div>
              {formError && (
                <div className="text-red-600 text-sm text-center pt-2">
                  {formError}
                </div>
              )}
              {success && (
                <div className="text-green-600 text-sm text-center pt-2">
                  Login realizado com sucesso!
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                disabled={isLoading}
              >
                {isLoading ? "Entrando..." : "Entrar"}
              </button>
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={openForgotPasswordModal}
                  className="text-blue-600 hover:text-blue-800 text-sm underline hover:cursor-pointer"
                >
                  Esqueceu sua senha?
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Modal Esqueceu sua senha */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Recuperar Senha
              </h2>
              <button
                onClick={closeForgotPasswordModal}
                className="text-gray-500 hover:text-gray-700 text-2xl hover:cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleForgotPassword}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Digite seu email para receber o link de recuperação:
                </label>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="seu-email@exemplo.com"
                  required
                />
              </div>

              {resetError && (
                <div className="text-red-600 text-sm text-center mb-4">
                  {resetError}
                </div>
              )}

              {resetMessage && (
                <div className="text-green-600 text-sm text-center mb-4">
                  {resetMessage}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeForgotPasswordModal}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 hover:cursor-pointer text-gray-800 font-medium py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 hover:cursor-pointer text-white font-medium py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  disabled={isResetting}
                >
                  {isResetting ? "Enviando..." : "Enviar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Login;
