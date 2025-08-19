import { createContext, useState, useEffect } from "react";
import { authService } from "../services/firebase-auth";
import { userService } from "../services/firebase-users";

export const AuthContext = createContext({
  user: null,
  isLoading: true,
  error: null,
  login: () => {},
  logout: () => {},
  register: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Observer para mudanças no estado de autenticação do Firebase
  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe; // Cleanup
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.login(email, password);

      if (result.success && result.user) {
        setUser(result.user);
        return true;
      } else {
        setError(result.error || "Erro desconhecido no login");
        return false;
      }
    } catch (error) {
      setError("Erro inesperado. Tente novamente.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();
      setUser(null);
    } catch (error) {
      setError("Erro ao fazer logout");
      // Mesmo com erro, limpar o estado local
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const refreshUser = async () => {
    try {
      const currentFirebaseUser = authService.getCurrentFirebaseUser();
      if (currentFirebaseUser) {
        // Buscar dados atualizados do Firestore
        const updatedUser = await userService.getUserById(
          currentFirebaseUser.uid
        );
        setUser(updatedUser);
      }
    } catch (error) {
    }
  };

  const sendPasswordResetEmail = async (email) => {
    return await authService.sendPasswordResetEmail(email);
  };

  const checkEmailExists = async (email) => {
    return await authService.checkEmailExists(email);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    logout,
    clearError,
    refreshUser,
    sendPasswordResetEmail,
    checkEmailExists,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
