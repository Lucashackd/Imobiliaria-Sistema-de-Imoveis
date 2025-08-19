export function LoadingSpinner({ size = "medium", className = "" }) {
  const sizeClasses = {
    small: "w-4 h-4",
    medium: "w-8 h-8",
    large: "w-12 h-12",
  };

  return (
    <div
      className={`animate-spin rounded-full border-b-2 border-blue-600 ${sizeClasses[size]} ${className}`}
    ></div>
  );
}

export function LoadingOverlay({ message = "Carregando..." }) {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="text-center">
        <LoadingSpinner size="large" className="mx-auto mb-4" />
        <p className="text-lg font-medium text-gray-700">{message}</p>
      </div>
    </div>
  );
}

export function InlineLoader({ message = "Carregando...", className = "" }) {
  return (
    <div
      className={`flex items-center justify-center space-x-3 py-8 ${className}`}
    >
      <LoadingSpinner size="medium" />
      <span className="text-gray-600">{message}</span>
    </div>
  );
}
