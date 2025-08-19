import { useNavigate } from "react-router-dom";
import { useDataReady } from "../../hooks/useDataReady";
import PropertyCard from "../../components/Home/PropertyCard";
import { PropertyCardSkeletonGrid } from "../../components/Home/PropertyCardSkeleton";
import { ArrowRight } from "lucide-react";

const Portifolio = () => {
  const { imoveis, imoveisLoading } = useDataReady();
  const navigate = useNavigate();

  // Mostrar apenas os primeiros 6 imóveis
  const imoveisLimitados = imoveis.slice(0, 8);

  const handleVerTodos = () => {
    navigate("/imoveis");
  };

  return (
    <section id="imoveisSection" className="w-full py-16 bg-gray-50">
      <div className="px-4 sm:container m-auto">
        <h2 className="text-3xl font-bold mb-2 text-center">
          Portifólio de Imóveis
        </h2>
        <p className="text-center text-muted-foreground mb-8">
          Explore nossa carteira completa de imóveis em recuperação e
          disponíveis para revenda
        </p>

        {/* Condicional para mostrar skeleton ou conteúdo */}
        {imoveisLoading || imoveis.length === 0 ? (
          <PropertyCardSkeletonGrid count={8} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-10">
            {imoveisLimitados.map((imovel) => (
              <PropertyCard key={imovel.id} imovel={imovel} />
            ))}
          </div>
        )}

        {/* Botão para ver todos os imóveis */}
        <div className="flex justify-center">
          <button
            onClick={handleVerTodos}
            className="bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-700 transition-colors duration-200 flex items-center gap-2 hover:cursor-pointer"
          >
            Ver Todos os Imóveis
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Portifolio;
