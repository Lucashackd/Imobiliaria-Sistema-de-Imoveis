import { useContext } from "react";
import { ImoveisContext } from "../contexts/ImoveisContextRealtime";
import { CorretoresContext } from "../contexts/corretoresContextRealtime";
import { ImobiliariasContext } from "../contexts/ImobiliariasContextRealtime";

export const useDataReady = () => {
  const {
    loading: imoveisLoading,
    imoveis,
    error: imoveisError,
    retryFetch: retryImoveisData,
    // Exponho todas as funções de analytics
    getImoveisVendidosCount,
    getImoveisCount,
    getVendasTotal,
    getComparacaoVendasMesPercentual,
    getComparacaoImoveisMesPercentual,
    getComparacaoVendasConcluidasMesPercentual,
    getImoveisDiasAteVenda,
  } = useContext(ImoveisContext);

  const {
    loading: corretoresLoading,
    corretores,
    error: corretoresError,
    retryFetch: retryCorretoresData,
    fetchCorretores,
  } = useContext(CorretoresContext);

  const {
    loading: imobiliariasLoading,
    imobiliarias,
    error: imobiliariasError,
    retryFetch: retryImobiliariasData,
    fetchImobiliarias,
    // Exponho as funções de imobiliárias
    getImobiliariasCount,
    getComparacaoImobiliariasMesPercentual,
  } = useContext(ImobiliariasContext);

  // Check if any context is still loading
  const anyLoading = imoveisLoading || corretoresLoading || imobiliariasLoading;

  // Check if data is ready (not loading and has data)
  const imoveisReady = !imoveisLoading && Array.isArray(imoveis);
  const corretoresReady = !corretoresLoading && Array.isArray(corretores);
  const imobiliariasReady = !imobiliariasLoading && Array.isArray(imobiliarias);

  // All data ready
  const allDataReady = imoveisReady && corretoresReady && imobiliariasReady;

  // Check for any errors
  const anyError = imoveisError || corretoresError || imobiliariasError;
  const hasNetworkError =
    imoveisError?.isNetworkError ||
    corretoresError?.isNetworkError ||
    imobiliariasError?.isNetworkError;

  // Retry functions
  const retryAllData = () => {
    if (imoveisError) retryImoveisData();
    if (corretoresError) retryCorretoresData();
    if (imobiliariasError) retryImobiliariasData();
  };

  return {
    // Loading states
    anyLoading,
    imoveisLoading,
    corretoresLoading,
    imobiliariasLoading,

    // Ready states
    allDataReady,
    imoveisReady,
    corretoresReady,
    imobiliariasReady,

    // Data
    imoveis,
    corretores,
    imobiliarias,

    // Error states
    anyError,
    hasNetworkError,
    imoveisError,
    corretoresError,
    imobiliariasError,

    // Retry functions
    retryAllData,
    retryImoveisData,
    retryCorretoresData,
    retryImobiliariasData,

    // Analytics functions from ImoveisContext
    getImoveisVendidosCount,
    getImoveisCount,
    getVendasTotal,
    getComparacaoVendasMesPercentual,
    getComparacaoImoveisMesPercentual,
    getComparacaoVendasConcluidasMesPercentual,
    getImoveisDiasAteVenda,

    // Analytics functions from ImobiliariasContext
    getImobiliariasCount,
    getComparacaoImobiliariasMesPercentual,

    // Fetch functions
    fetchCorretores,
    fetchImobiliarias,
  };
};
