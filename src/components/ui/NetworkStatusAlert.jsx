import { useNetworkStatus } from "../../hooks/useNetworkStatus";
import { AlertTriangle, Wifi, WifiOff } from "lucide-react";

export function NetworkStatusAlert() {
  const { isOnline, wasOffline } = useNetworkStatus();

  if (isOnline && !wasOffline) {
    return null; // Não mostrar nada se está online e nunca ficou offline
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {!isOnline ? (
        // Alerta de offline
        <div className="bg-red-600 text-white px-4 py-3">
          <div className="flex items-center justify-center gap-2">
            <WifiOff className="h-5 w-5" />
            <span className="font-medium">
              Sem conexão com a internet. Os dados podem estar desatualizados.
            </span>
          </div>
        </div>
      ) : wasOffline ? (
        // Alerta de reconexão
        <div className="bg-green-600 text-white px-4 py-3">
          <div className="flex items-center justify-center gap-2">
            <Wifi className="h-5 w-5" />
            <span className="font-medium">
              Conexão restaurada! Recarregando dados...
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function FirestoreErrorAlert({ error, onRetry }) {
  if (!error) return null;

  const isNetworkError =
    error.message.includes("backend") ||
    error.message.includes("network") ||
    error.message.includes("timeout") ||
    error.code === "unavailable";

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-yellow-800">
            {isNetworkError ? "Problema de Conexão" : "Erro ao Carregar Dados"}
          </h3>
          <p className="text-sm text-yellow-700 mt-1">
            {isNetworkError
              ? "Não foi possível conectar com o servidor. Verifique sua conexão com a internet."
              : "Ocorreu um erro ao carregar os dados. Tente novamente em alguns instantes."}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-yellow-700 transition-colors"
            >
              Tentar Novamente
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
