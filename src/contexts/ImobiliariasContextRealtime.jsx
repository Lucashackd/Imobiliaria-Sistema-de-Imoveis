import { useState, useEffect, createContext, useCallback, useRef } from "react";
import { FormatPercentual, toBrasiliaDate } from "../lib/formatters";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebase";

export const ImobiliariasContext = createContext({
  imobiliarias: [],
  loading: true,
  error: null,
  retryCount: 0,
  retryFetch: () => {},
  addImobiliaria: () => {},
  updateImobiliaria: () => {},
  deleteImobiliaria: () => {},
  fetchImobiliarias: () => {},
  getImobiliariasCount: () => {},
  getImobiliariasCountMesAtual: () => {},
  getImobiliariasCountMesAnterior: () => {},
  getComparacaoImobiliariasMesPercentual: () => {},
});

export const ImobiliariasProvider = ({ children }) => {
  // State imobiliarias
  const [imobiliarias, setImobiliarias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const unsubscribeRef = useRef(null);

  const saveImobiliarias = (imobiliarias) => {
    setImobiliarias(imobiliarias);
  };

  // Use real-time listener instead of getDocs to avoid timeouts
  const setupRealtimeListener = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      const unsubscribeFn = onSnapshot(
        collection(db, "imobiliarias"),
        (querySnapshot) => {
          const data = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          saveImobiliarias(data);
          setLoading(false);
          setError(null);
          setRetryCount(0);
        },
        (error) => {
          // Melhor detecção de erros de rede/timeout
          const isNetworkError =
            error.code === "unavailable" ||
            error.message?.includes("backend") ||
            error.message?.includes("timeout") ||
            error.message?.includes("network") ||
            error.message?.includes("Cloud Firestore backend") ||
            error.message?.includes("Backend didn't respond") ||
            error.name === "FirebaseError";

          setError({
            message: error.message || "Erro ao carregar imobiliárias",
            isNetworkError,
            retryCount,
          });

          setLoading(false);

          // Auto retry logic for network errors
          if (isNetworkError && retryCount < 3) {
            setTimeout(() => {
              setRetryCount((prev) => prev + 1);
              setupRealtimeListener();
            }, 3000);
          }
        }
      );

      unsubscribeRef.current = unsubscribeFn;
    } catch (error) {
      setError({
        message: error.message || "Erro ao configurar conexão",
        isNetworkError: true,
        retryCount,
      });
      setLoading(false);
    }
  }, [retryCount]);

  // Manual retry function
  const retryFetch = useCallback(() => {
    setRetryCount(0);
    setError(null);
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }
    setupRealtimeListener();
  }, [setupRealtimeListener]);

  // Setup listener on mount
  useEffect(() => {
    setupRealtimeListener();

    // Cleanup on unmount
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [setupRealtimeListener]);

  // Fallback to getDocs if real-time fails
  const fetchImobiliarias = useCallback(
    async (options = {}) => {
      const { page = 1, limit = 20, searchTerm = "", append = false } = options;

      if (!append) setLoading(true);
      setError(null);

      try {
        const querySnapshot = await getDocs(collection(db, "imobiliarias"));
        let data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Apply search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          data = data.filter(
            (item) =>
              item.nome?.toLowerCase().includes(searchLower) ||
              item.cidade?.toLowerCase().includes(searchLower) ||
              item.estado?.toLowerCase().includes(searchLower) ||
              item.email?.toLowerCase().includes(searchLower)
          );
        }

        // Apply pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = data.slice(startIndex, endIndex);

        if (append && page > 1) {
          setImobiliarias((prevImobiliarias) => [
            ...prevImobiliarias,
            ...paginatedData,
          ]);
        } else {
          saveImobiliarias(paginatedData);
        }

        setError(null);
        setRetryCount(0);
        setLoading(false);

        return {
          data: paginatedData,
          hasMore: endIndex < data.length,
          total: data.length,
          currentPage: page,
        };
      } catch (error) {
        const isNetworkError =
          error.code === "unavailable" ||
          error.message?.includes("backend") ||
          error.message?.includes("timeout") ||
          error.message?.includes("network") ||
          error.message?.includes("Cloud Firestore backend") ||
          error.message?.includes("Backend didn't respond") ||
          error.name === "FirebaseError";

        setError({
          message: error.message || "Erro ao carregar imobiliárias",
          isNetworkError,
          retryCount,
        });

        if (isNetworkError && retryCount < 3) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
            fetchImobiliarias(options);
          }, 2000);
        } else {
          setLoading(false);
        }

        return {
          data: [],
          hasMore: false,
          total: 0,
          currentPage: page,
        };
      } finally {
        setLoading(false);
      }
    },
    [retryCount]
  );

  // Get imobiliarias count
  const getImobiliariasCount = async () => {
    try {
      return imobiliarias.length;
    } catch (error) {
      return 0;
    }
  };

  // Função para contar imobiliárias criadas no mês atual
  async function getImobiliariasCountMesAtual() {
    try {
      const now = toBrasiliaDate(new Date());
      const mesAtual = now.getMonth();
      const anoAtual = now.getFullYear();
      const imobiliariasMesAtual = imobiliarias.filter((imobiliaria) => {
        const dataCriacao = toBrasiliaDate(imobiliaria.createdAt);
        return (
          dataCriacao &&
          dataCriacao.getMonth() === mesAtual &&
          dataCriacao.getFullYear() === anoAtual
        );
      });
      return imobiliariasMesAtual.length;
    } catch (error) {
      return 0;
    }
  }

  // Função para contar imobiliárias criadas no mês anterior
  async function getImobiliariasCountMesAnterior() {
    try {
      const now = toBrasiliaDate(new Date());
      let mesAnterior = now.getMonth() - 1;
      let anoAnterior = now.getFullYear();
      if (mesAnterior < 0) {
        mesAnterior = 11;
        anoAnterior -= 1;
      }
      const imobiliariasMesAnterior = imobiliarias.filter((imobiliaria) => {
        const dataCriacao = toBrasiliaDate(imobiliaria.createdAt);
        return (
          dataCriacao &&
          dataCriacao.getMonth() === mesAnterior &&
          dataCriacao.getFullYear() === anoAnterior
        );
      });
      return imobiliariasMesAnterior.length;
    } catch (error) {
      return 0;
    }
  }

  // Comparação percentual entre quantidade de imobiliárias do mês atual e mês anterior
  const getComparacaoImobiliariasMesPercentual = async () => {
    try {
      const imobiliariasAtual = await getImobiliariasCountMesAtual();
      const imobiliariasAnterior = await getImobiliariasCountMesAnterior();
      const imobiliariasTotal = await getImobiliariasCount();

      if (imobiliariasTotal === 0) {
        // Se não houve imobiliárias no mês anterior, retorna 100% se houver imobiliárias no atual
        return 0;
      } else if (imobiliariasAnterior === 0) {
        // Se não houve imobiliárias no mês anterior, retorna 0% se houver imobiliárias no atual
        return FormatPercentual(100);
      }

      const percentual =
        (imobiliariasAtual * 100) / imobiliariasTotal - imobiliariasAtual;
      return FormatPercentual(percentual);
    } catch {
      return 0;
    }
  };

  // Add imobiliaria
  const addImobiliaria = async (imobiliaria) => {
    try {
      const docRef = await addDoc(collection(db, "imobiliarias"), {
        ...imobiliaria,
      });
      await fetchImobiliarias();
      return docRef.id;
    } catch (error) {
      return false;
    }
  };

  // Update imobiliaria
  const updateImobiliaria = async (id, updatedData, oldName = null) => {
    try {
      // Verifica se o nome da imobiliária foi alterado
      const nomeAlterado =
        oldName && updatedData.nome && oldName !== updatedData.nome;

      // Atualiza a imobiliária
      await updateDoc(doc(db, "imobiliarias", id), { ...updatedData });

      // Se o nome foi alterado, atualiza todos os corretores que pertencem a esta imobiliária
      if (nomeAlterado) {
        const corretoresSnapshot = await getDocs(collection(db, "corretores"));
        const corretoresParaAtualizar = corretoresSnapshot.docs.filter(
          (doc) => doc.data().imobiliaria === oldName
        );

        // Atualiza cada corretor com o novo nome da imobiliária
        const updatePromises = corretoresParaAtualizar.map((corretorDoc) =>
          updateDoc(doc(db, "corretores", corretorDoc.id), {
            imobiliaria: updatedData.nome,
          })
        );

        await Promise.all(updatePromises);
      }

      await fetchImobiliarias();
      return true;
    } catch (error) {
      return false;
    }
  };

  // Delete imobiliaria
  const deleteImobiliaria = async (id) => {
    try {
      await deleteDoc(doc(db, "imobiliarias", id));
      return true;
    } catch (error) {
      return false;
    }
  };

  return (
    <ImobiliariasContext.Provider
      value={{
        addImobiliaria,
        updateImobiliaria,
        deleteImobiliaria,
        fetchImobiliarias,
        getImobiliariasCount,
        getImobiliariasCountMesAtual,
        getImobiliariasCountMesAnterior,
        getComparacaoImobiliariasMesPercentual,
        imobiliarias,
        loading,
        error,
        retryCount,
        retryFetch,
      }}
    >
      {children}
    </ImobiliariasContext.Provider>
  );
};
