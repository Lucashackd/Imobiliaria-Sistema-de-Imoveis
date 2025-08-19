export function StarRating({ rating, maxStars = 5, size = "sm" }) {
  const sizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return "text-green-600";
    if (rating >= 4.0) return "text-blue-600";
    if (rating >= 3.5) return "text-yellow-600";
    return "text-orange-600";
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    // Estrelas cheias
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={`full-${i}`} className="text-yellow-400">
          ⭐
        </span>
      );
    }

    // Meia estrela
    if (hasHalfStar) {
      stars.push(
        <span key="half" className="text-yellow-400">
          ⭐
        </span>
      );
    }

    // Estrelas vazias
    const emptyStars = maxStars - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="text-gray-300">
          ⭐
        </span>
      );
    }

    return stars;
  };

  return (
    <div className={`flex items-center gap-1 ${sizeClasses[size]}`}>
      <div className="flex">{renderStars()}</div>
      <span className={`text-sm font-medium ml-1 ${getRatingColor(rating)}`}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
