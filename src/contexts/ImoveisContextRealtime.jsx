import { useState, useEffect, createContext, useCallback, useRef } from "react";
import { toDate, FormatPercentual, toBrasiliaDate } from "../lib/formatters";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  deleteField,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "../firebase";

export const ImoveisContext = createContext({
  imoveis: [],
  loading: true,
  error: null,
  retryCount: 0,
  retryFetch: () => {},
  addImovel: () => {},
  fetchImoveis: () => {},
  deleteImovel: () => {},
  updateImovel: () => {},
  incrementImovelViews: () => {},
});

export const ImoveisProvider = ({ children }) => {
  // State imoveis
  const [imoveis, setImoveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const unsubscribeRef = useRef(null);

  const saveImoveis = (imoveis) => {
    setImoveis(imoveis);
  };

  // Use real-time listener instead of getDocs to avoid timeouts
  const setupRealtimeListener = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      const unsubscribeFn = onSnapshot(
        collection(db, "imoveis"),
        (querySnapshot) => {
          const data = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          saveImoveis(data);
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
            message: error.message || "Erro ao carregar imóveis",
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
  const fetchImoveis = useCallback(
    async (options = {}) => {
      const { page = 1, limit = 20, searchTerm = "", append = false } = options;

      if (!append) setLoading(true);
      setError(null);

      try {
        const querySnapshot = await getDocs(collection(db, "imoveis"));
        let data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Apply search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          data = data.filter(
            (item) =>
              item.endereco?.toLowerCase().includes(searchLower) ||
              item.cidade?.toLowerCase().includes(searchLower) ||
              item.estado?.toLowerCase().includes(searchLower) ||
              item.tipo?.toLowerCase().includes(searchLower) ||
              item.status?.toLowerCase().includes(searchLower)
          );
        }

        // Apply pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = data.slice(startIndex, endIndex);

        if (append && page > 1) {
          setImoveis((prevImoveis) => [...prevImoveis, ...paginatedData]);
        } else {
          saveImoveis(paginatedData);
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
          message: error.message || "Erro ao carregar imóveis",
          isNetworkError,
          retryCount,
        });

        if (isNetworkError && retryCount < 3) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
            fetchImoveis(options);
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

  // Rest of the CRUD operations remain the same...

  // Image upload helper functions
  const uploadImage = async (imageFile, folder = "imoveis") => {
    try {
      // Cria uma referência para o arquivo no Storage
      const imageName = `${Date.now()}_${imageFile.name}`;
      const imageRef = ref(storage, `${folder}/${imageName}`);

      // Faz upload do arquivo
      const snapshot = await uploadBytes(imageRef, imageFile);

      // Obtém a URL de download
      const downloadURL = await getDownloadURL(snapshot.ref);

      return downloadURL;
    } catch (error) {
      throw error;
    }
  };

  const deleteImage = async (imageUrl) => {
    try {
      if (imageUrl && imageUrl.includes("firebase")) {
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);
      }
    } catch (error) {
      // Não propaga o erro para não falhar a operação principal
    }
  };

  const addImovel = async (imovel, imageFile = null) => {
    try {
      // Filtrar campos undefined antes de enviar para o Firestore
      const cleanedData = Object.entries(imovel).reduce((acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {});

      // Se há um arquivo de imagem, fazer upload
      if (imageFile) {
        const imageUrl = await uploadImage(imageFile);
        cleanedData.imageUrl = imageUrl;
      }

      const docRef = await addDoc(collection(db, "imoveis"), {
        ...cleanedData,
        dataCreated: new Date(),
      });
      return docRef.id;
    } catch (error) {
      return false;
    }
  };

  const updateImovel = async (id, updatedData, imageFile = null) => {
    try {
      // Processar campos para atualização no Firestore
      const cleanedData = Object.entries(updatedData).reduce(
        (acc, [key, value]) => {
          if (value !== undefined) {
            // Se o valor é null, usar deleteField para remover o campo
            if (value === null) {
              acc[key] = deleteField();
            } else {
              acc[key] = value;
            }
          }
          return acc;
        },
        {}
      );

      // Se há um novo arquivo de imagem, fazer upload
      if (imageFile) {
        // Se já havia uma imagem anterior, deletar
        if (updatedData.imageUrl && updatedData.imageUrl !== null) {
          await deleteImage(updatedData.imageUrl);
        }

        // Fazer upload da nova imagem
        const newImageUrl = await uploadImage(imageFile);
        cleanedData.imageUrl = newImageUrl;
      }

      const imovelRef = doc(db, "imoveis", id);
      await updateDoc(imovelRef, cleanedData);
      return true;
    } catch (error) {
      return false;
    }
  };

  const deleteImovel = async (id) => {
    try {
      // Primeiro, buscar o imóvel para obter a URL da imagem
      const imovelToDelete = imoveis.find((imovel) => imovel.id === id);

      // Se há uma imagem, deletar do Storage
      if (imovelToDelete && imovelToDelete.imageUrl) {
        await deleteImage(imovelToDelete.imageUrl);
      }

      // Deletar o documento do Firestore
      await deleteDoc(doc(db, "imoveis", id));
      return true;
    } catch (error) {
      return false;
    }
  };

  // Analytics functions remain the same...
  const getImoveisCount = async () => {
    try {
      return imoveis.length;
    } catch (error) {
      return 0;
    }
  };

  // Função para contar imóveis criados no mês atual
  async function getImoveisCountMesAtual() {
    try {
      const now = toBrasiliaDate(new Date());
      const mesAtual = now.getMonth();
      const anoAtual = now.getFullYear();
      const imoveisMesAtual = imoveis.filter((imovel) => {
        const dataCriacao = toBrasiliaDate(imovel.createdAt);
        return (
          dataCriacao &&
          dataCriacao.getMonth() === mesAtual &&
          dataCriacao.getFullYear() === anoAtual
        );
      });
      return imoveisMesAtual.length;
    } catch (error) {
      return 0;
    }
  }

  // Função para contar imóveis criados no mês anterior
  async function getImoveisCountMesAnterior() {
    try {
      const now = toBrasiliaDate(new Date());
      let mesAnterior = now.getMonth() - 1;
      let anoAnterior = now.getFullYear();
      if (mesAnterior < 0) {
        mesAnterior = 11;
        anoAnterior -= 1;
      }
      const imoveisMesAnterior = imoveis.filter((imovel) => {
        const dataCriacao = toBrasiliaDate(imovel.createdAt);
        return (
          dataCriacao &&
          dataCriacao.getMonth() === mesAnterior &&
          dataCriacao.getFullYear() === anoAnterior
        );
      });
      return imoveisMesAnterior.length;
    } catch (error) {
      return 0;
    }
  }

  // Get imóveis vendidos
  const getImoveisVendidos = async () => {
    try {
      const vendidos = imoveis.filter((imovel) => imovel.status === "vendido");
      return vendidos;
    } catch (error) {
      return 0;
    }
  };

  // Get imóveis vendidos count
  const getImoveisVendidosCount = async () => {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      return imoveisVendidos.length;
    } catch (error) {
      return 0;
    }
  };

  // Get dias até venda
  const getImoveisDiasAteVenda = async () => {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const diasAteVenda = imoveisVendidos.map((imovel) => {
        const createdAt = toDate(imovel.createdAt);
        const dataVenda = toDate(imovel.dataVenda);
        if (
          !createdAt ||
          !dataVenda ||
          isNaN(createdAt.getTime()) ||
          isNaN(dataVenda.getTime())
        )
          return null;
        const diferencaMs = dataVenda.getTime() - createdAt.getTime();
        const diferencaDias = Math.floor(diferencaMs / (1000 * 60 * 60 * 24));
        return Math.abs(diferencaDias);
      });
      return diasAteVenda;
    } catch (error) {
      return false;
    }
  };

  // Get vendas totais
  const getVendasTotal = async () => {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const vendasTotal = imoveisVendidos.reduce((total, imovel) => {
        return total + imovel.valorVenda;
      }, 0);
      return vendasTotal;
    } catch (error) {
      return 0;
    }
  };

  // Funções de vendas do mês atual e anterior
  async function getVendasTotalMesAtual() {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const now = toBrasiliaDate(new Date());
      const mesAtual = now.getMonth();
      const anoAtual = now.getFullYear();
      const vendasTotalMes = imoveisVendidos.reduce((total, imovel) => {
        const dataVenda = toBrasiliaDate(imovel.dataVenda);
        if (
          dataVenda &&
          dataVenda.getMonth() === mesAtual &&
          dataVenda.getFullYear() === anoAtual
        ) {
          return total + imovel.valorVenda;
        }
        return total;
      }, 0);
      return vendasTotalMes;
    } catch (error) {
      return 0;
    }
  }

  // Funções de vendas do mês anterior
  async function getVendasTotalMesAnterior() {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const now = toBrasiliaDate(new Date());
      let mesAnterior = now.getMonth() - 1;
      let anoAnterior = now.getFullYear();
      if (mesAnterior < 0) {
        mesAnterior = 11;
        anoAnterior -= 1;
      }
      const vendasTotalMesAnterior = imoveisVendidos.reduce((total, imovel) => {
        const dataVenda = toBrasiliaDate(imovel.dataVenda);
        if (
          dataVenda &&
          dataVenda.getMonth() === mesAnterior &&
          dataVenda.getFullYear() === anoAnterior
        ) {
          return total + imovel.valorVenda;
        }
        return total;
      }, 0);
      return vendasTotalMesAnterior;
    } catch (error) {
      return 0;
    }
  }

  // Função para contar imóveis vendidos no mês atual
  async function getImoveisVendidosCountMesAtual() {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const now = toBrasiliaDate(new Date());
      const mesAtual = now.getMonth();
      const anoAtual = now.getFullYear();
      const imoveisVendidosMesAtual = imoveisVendidos.filter((imovel) => {
        const dataVenda = toBrasiliaDate(imovel.dataVenda);
        return (
          dataVenda &&
          dataVenda.getMonth() === mesAtual &&
          dataVenda.getFullYear() === anoAtual
        );
      });
      return imoveisVendidosMesAtual.length;
    } catch (error) {
      return 0;
    }
  }

  // Função para contar imóveis vendidos no mês anterior
  async function getImoveisVendidosCountMesAnterior() {
    try {
      const imoveisVendidos = await getImoveisVendidos();
      const now = toBrasiliaDate(new Date());
      let mesAnterior = now.getMonth() - 1;
      let anoAnterior = now.getFullYear();
      if (mesAnterior < 0) {
        mesAnterior = 11;
        anoAnterior -= 1;
      }
      const imoveisVendidosMesAnterior = imoveisVendidos.filter((imovel) => {
        const dataVenda = toBrasiliaDate(imovel.dataVenda);
        return (
          dataVenda &&
          dataVenda.getMonth() === mesAnterior &&
          dataVenda.getFullYear() === anoAnterior
        );
      });
      return imoveisVendidosMesAnterior.length;
    } catch (error) {
      return 0;
    }
  }

  // Comparação percentual entre vendas do mês atual e o total de vendas
  const getComparacaoVendasMesPercentual = async () => {
    try {
      const vendasAtual = await getVendasTotalMesAtual();
      const vendasMesAnterior = await getVendasTotalMesAnterior();
      const vendasTotal = await getVendasTotal();
      if (vendasTotal === 0) {
        // Se não há vendas, retorna 0%
        return 0;
      } else if (vendasMesAnterior === 0) {
        // Se não houve vendas no mês anterior, retorna 100% se houver imóveis no atual
        return FormatPercentual(100);
      }
      const percentual = (vendasAtual * 100) / (vendasTotal - vendasAtual);
      return FormatPercentual(percentual);
    } catch (error) {
      return 0;
    }
  };

  // Comparação percentual entre quantidade de imóveis do mês atual e mês anterior
  const getComparacaoImoveisMesPercentual = async () => {
    try {
      const imoveisAtual = await getImoveisCountMesAtual();
      const imoveisMesAnterior = await getImoveisCountMesAnterior();
      const imoveisTotal = await getImoveisCount();

      if (imoveisTotal === 0) {
        // Se não há imóveis, retorna 0%
        return 0;
      } else if (imoveisMesAnterior === 0) {
        // Se não houve imóveis no mês anterior, retorna 100% se houver imóveis no atual
        return FormatPercentual(100);
      }

      const percentual = (imoveisAtual * 100) / (imoveisTotal - imoveisAtual);
      return FormatPercentual(percentual);
    } catch (error) {
      return 0;
    }
  };

  // Comparação percentual entre vendas concluídas do mês atual e mês anterior
  const getComparacaoVendasConcluidasMesPercentual = async () => {
    try {
      const vendasAtual = await getImoveisVendidosCountMesAtual();
      const vendasMesAnterior = await getImoveisVendidosCountMesAnterior();
      const vendasTotal = await getImoveisVendidosCount();

      if (vendasTotal === 0) {
        // Se não há vendas, retorna 0%
        return 0;
      } else if (vendasMesAnterior === 0) {
        // Se não houve vendas no mês anterior, retorna 100% se houver vendas no atual
        return FormatPercentual(100);
      }

      const percentual = (vendasAtual * 100) / vendasTotal - vendasAtual;
      return FormatPercentual(percentual);
    } catch {
      return 0;
    }
  };

  // Incrementar views do imóvel
  const incrementImovelViews = async (imovelId) => {
    try {
      const imovelRef = doc(db, "imoveis", imovelId);

      // Buscar o imóvel atual para obter o número de views
      const imovelAtual = imoveis.find((imovel) => imovel.id === imovelId);
      const currentViews = imovelAtual?.views || 0;

      // Incrementar +1 nas views
      await updateDoc(imovelRef, {
        views: currentViews + 1,
      });

      return true;
    } catch (error) {
      return false;
    }
  };

  return (
    <ImoveisContext.Provider
      value={{
        addImovel,
        updateImovel,
        deleteImovel,
        fetchImoveis,
        getImoveisCount,
        getImoveisVendidosCount,
        getVendasTotal,
        getComparacaoVendasMesPercentual,
        getComparacaoImoveisMesPercentual,
        getComparacaoVendasConcluidasMesPercentual,
        getImoveisDiasAteVenda,
        incrementImovelViews,
        imoveis,
        loading,
        error,
        retryCount,
        retryFetch,
      }}
    >
      {children}
    </ImoveisContext.Provider>
  );
};
