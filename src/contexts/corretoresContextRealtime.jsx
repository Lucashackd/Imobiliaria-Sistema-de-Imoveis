import { useState, useEffect, createContext, useCallback, useRef } from "react";
import { FormatPercentual } from "../lib/formatters";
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

export const CorretoresContext = createContext({
  corretores: [],
  loading: true,
  error: null,
  retryCount: 0,
  retryFetch: () => {},
  addCorretor: () => {},
  updateCorretor: () => {},
  deleteCorretor: () => {},
  fetchCorretores: () => {},
});

export const CorretoresProvider = ({ children }) => {
  // State corretores
  const [corretores, setCorretores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const unsubscribeRef = useRef(null);

  const saveCorretores = (corretores) => {
    setCorretores(corretores);
  };

  // Use real-time listener instead of getDocs to avoid timeouts
  const setupRealtimeListener = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      const unsubscribeFn = onSnapshot(
        collection(db, "corretores"),
        (querySnapshot) => {

          const data = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          saveCorretores(data);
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
            message: error.message || "Erro ao carregar corretores",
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
  const fetchCorretores = useCallback(
    async (options = {}) => {
      const { page = 1, limit = 20, searchTerm = "", append = false } = options;

      if (!append) setLoading(true);
      setError(null);

      try {
        const querySnapshot = await getDocs(collection(db, "corretores"));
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
          setCorretores((prevCorretores) => [
            ...prevCorretores,
            ...paginatedData,
          ]);
        } else {
          saveCorretores(paginatedData);
        }

        setRetryCount(0);
        setError(null);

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
          message: error.message || "Erro ao carregar corretores",
          isNetworkError,
          retryCount,
        });

        if (isNetworkError && retryCount < 3) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
            fetchCorretores(options);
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

  // Add corretor
  const addCorretor = async (corretor) => {
    try {
      const docRef = await addDoc(collection(db, "corretores"), {
        ...corretor,
      });
      await fetchCorretores();
      return docRef.id;
    } catch (error) {
      return false;
    }
  };

  // Update corretor
  const updateCorretor = async (id, updatedData) => {
    try {
      await updateDoc(doc(db, "corretores", id), { ...updatedData });
      await fetchCorretores();
      return true;
    } catch (error) {
      return false;
    }
  };

  // Delete corretor
  const deleteCorretor = async (id) => {
    try {
      await deleteDoc(doc(db, "corretores", id));
      await fetchCorretores();
      return true;
    } catch (error) {
      return false;
    }
  };

  return (
    <CorretoresContext.Provider
      value={{
        addCorretor,
        updateCorretor,
        deleteCorretor,
        fetchCorretores,
        corretores,
        loading,
        error,
        retryCount,
        retryFetch,
      }}
    >
      {children}
    </CorretoresContext.Provider>
  );
};
