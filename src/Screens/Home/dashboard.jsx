import { useEffect, useState } from "react";
import { useDataReady } from "../../hooks/useDataReady";
import MiniCards from "../../components/Home/MiniCards";
import { MiniCardsSkeletonGrid } from "../../components/Home/MiniCardSkeleton";
import {
  DashboardStatsSkeleton,
  DashboardImovelListSkeleton,
} from "../../components/Home/DashboardSkeleton";
import { Progress } from "../../components/ui/progress";
import { toDate } from "../../lib/formatters";
import { FirestoreErrorAlert } from "../../components/ui/NetworkStatusAlert";
import {
  BadgeCheck,
  Building2,
  DollarSign,
  House,
  TrendingUp,
  Users,
} from "lucide-react";

const Dashboard = () => {
  const {
    anyLoading,
    imoveis,
    imobiliarias,
    corretores,
    anyError,
    retryAllData,
    // Analytics functions
    getImoveisVendidosCount,
    getImoveisCount,
    getVendasTotal,
    getComparacaoVendasMesPercentual,
    getComparacaoImoveisMesPercentual,
    getComparacaoVendasConcluidasMesPercentual,
    getImoveisDiasAteVenda,
    getImobiliariasCount,
    getComparacaoImobiliariasMesPercentual,
  } = useDataReady();

  // Função para determinar a cor da badge baseada no status
  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case "disponível":
      case "disponivel":
        return "bg-green-500";
      case "vendido":
        return "bg-red-500";
      case "reservado":
        return "bg-yellow-500";
      case "em negociação":
      case "em negociacao":
        return "bg-orange-500";
      case "indisponível":
      case "indisponivel":
        return "bg-gray-500";
      default:
        return "bg-blue-500";
    }
  };
  const [vendasConcluidas, setVendasConcluidas] = useState(0);
  const [vendasTotal, setVendasTotal] = useState(0);
  const [comparacaoVendasMesPercentual, setComparacaoVendasMesPercentual] =
    useState(0);
  const [comparacaoImoveisMesPercentual, setComparacaoImoveisMesPercentual] =
    useState(0);
  const [imobiliariasCount, setImobiliariasCount] = useState(0);
  const [imoveisCount, setImoveisCount] = useState(0);
  const [
    comparacaoVendasConcluidasMesPercentual,
    setComparacaoVendasConcluidasMesPercentual,
  ] = useState(0);
  const [
    comparacaoImobiliariasMesPercentual,
    setComparacaoImobiliariasMesPercentual,
  ] = useState(0);

  // Estados para as estatísticas
  const [conversionRate, setConversionRate] = useState(0);
  const [averageSaleTime, setAverageSaleTime] = useState(0);
  const [partnerSatisfaction, setPartnerSatisfaction] = useState(0);

  useEffect(() => {
    const calculateStatistics = () => {
      // Taxa de Conversão
      if (imoveis.length > 0) {
        const vendidos = imoveis.filter(
          (imovel) => imovel.status === "vendido"
        );
        const taxaConversao = (vendidos.length * 100) / imoveis.length;
        setConversionRate(taxaConversao);

        // Tempo Médio de Venda
        if (vendidos.length > 0) {
          let totalDays = 0;
          let validSales = 0;

          vendidos.forEach((imovel) => {
            // Usar a função toDate para converter datas do Firestore
            const dataVenda = toDate(imovel.dataVenda);
            const dataAdicao = toDate(imovel.createdAt);

            if (
              dataVenda &&
              dataAdicao &&
              !isNaN(dataVenda.getTime()) &&
              !isNaN(dataAdicao.getTime())
            ) {
              const diffTime = dataVenda.getTime() - dataAdicao.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

              if (diffDays >= 0) {
                totalDays += diffDays;
                validSales++;
              }
            }
          });

          if (validSales > 0) {
            setAverageSaleTime(totalDays / validSales);
          } else {
            setAverageSaleTime(0);
          }
        } else {
          setAverageSaleTime(0);
        }
      }

      // Satisfação dos Parceiros (incluindo imobiliárias e corretores)
      let totalAvaliacao = 0;
      let countAvaliacoes = 0;

      // Incluir avaliações das imobiliárias
      if (imobiliarias.length > 0) {
        imobiliarias.forEach((imobiliaria) => {
          // Incluir todas as avaliações, incluindo 0 (que é uma avaliação válida)
          if (
            imobiliaria.avaliacao !== undefined &&
            imobiliaria.avaliacao !== null
          ) {
            totalAvaliacao += imobiliaria.avaliacao;
            countAvaliacoes++;
          }
        });
      }

      // Incluir avaliações dos corretores
      if (corretores.length > 0) {
        corretores.forEach((corretor) => {
          // Incluir todas as avaliações, incluindo 0 (que é uma avaliação válida)
          if (corretor.avaliacao !== undefined && corretor.avaliacao !== null) {
            totalAvaliacao += corretor.avaliacao;
            countAvaliacoes++;
          }
        });
      }

      if (countAvaliacoes > 0) {
        const mediaAvaliacao = totalAvaliacao / countAvaliacoes;
        // Considerando que a avaliação é de 0 a 5, convertemos para percentual (0-100)
        setPartnerSatisfaction((mediaAvaliacao / 5) * 100);
      } else {
        setPartnerSatisfaction(0);
      }
    };

    async function fetchAllDashboardData() {
      try {
        const [
          vendas,
          imoveis,
          vendasTotalValue,
          percentualVendas,
          percentualImoveis,
          imobiliarias,
          percentualVendasConcluidas,
          percentualImobiliarias,
        ] = await Promise.all([
          getImoveisVendidosCount(),
          getImoveisCount(),
          getVendasTotal(),
          getComparacaoVendasMesPercentual(),
          getComparacaoImoveisMesPercentual(),
          getImobiliariasCount(),
          getComparacaoVendasConcluidasMesPercentual(),
          getComparacaoImobiliariasMesPercentual(),
        ]);

        setVendasConcluidas(vendas);
        setImoveisCount(imoveis);
        setVendasTotal(vendasTotalValue);
        setComparacaoVendasMesPercentual(percentualVendas);
        setComparacaoImoveisMesPercentual(percentualImoveis);
        setImobiliariasCount(imobiliarias);
        setComparacaoVendasConcluidasMesPercentual(percentualVendasConcluidas);
        setComparacaoImobiliariasMesPercentual(percentualImobiliarias);

        // Calcular estatísticas
        calculateStatistics();
      } catch (error) {
      }
    }

    fetchAllDashboardData();
  }, [
    getImoveisVendidosCount,
    getImoveisCount,
    getVendasTotal,
    getComparacaoVendasMesPercentual,
    getComparacaoImoveisMesPercentual,
    getImobiliariasCount,
    getComparacaoVendasConcluidasMesPercentual,
    getComparacaoImobiliariasMesPercentual,
    getImoveisDiasAteVenda,
    imoveis,
    imobiliarias,
    corretores,
  ]);

  const formatDays = (days) => {
    if (isNaN(days)) return "N/A";
    if (days === 1) return "1 dia";
    return `${Math.round(days)} dias`;
  };

  return (
    <section id="dashboardSection" className="w-full py-16">
      <div className="px-4 sm:container m-auto">
        {/* <h2 className="text-3xl font-bold mb-2 text-center">
          Dashboard em Tempo Real
        </h2>
        <p className="text-center text-muted-foreground mb-8">
          Acompanhe métricas, performance e status de todos os imóveis em
          recuperação.
        </p> */}

        {/* Alerta de erro de rede */}
        {anyError && (
          <div className="mb-6">
            <FirestoreErrorAlert error={anyError} onRetry={retryAllData} />
          </div>
        )}

        {/* Condicional para mostrar skeleton ou conteúdo */}
        {anyLoading ? (
          <div className="space-y-10">
            <MiniCardsSkeletonGrid count={4} />
            <DashboardStatsSkeleton />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DashboardImovelListSkeleton />
              <DashboardImovelListSkeleton />
            </div>
          </div>
        ) : (
          <>
            {/* <div
              id="miniCards"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
            >
              <MiniCards
                name="Imóveis Recuperados"
                data={imoveisCount}
                svg={<Building2 className="h-6 w-6 text-primary" />}
                bonus={`+${comparacaoImoveisMesPercentual} vs mês anterior`}
              />
              <MiniCards
                name={"Vendas Concluídas"}
                data={vendasConcluidas}
                svg={<BadgeCheck className="h-6 w-6 text-green-500" />}
                bonus={`+${comparacaoVendasConcluidasMesPercentual} vs mês anterior`}
              />
              <MiniCards
                name={"Faturamento"}
                data={vendasTotal}
                svg={<DollarSign className="h-6 w-6 text-green-500" />}
                bonus={`+${comparacaoVendasMesPercentual} vs mês anterior`}
              />
              <MiniCards
                name={"Parceiros Ativos"}
                data={imobiliariasCount}
                svg={<Users className="h-6 w-6 text-black-500" />}
                bonus={`+${comparacaoImobiliariasMesPercentual} vs mês anterior`}
              />
            </div> */}

            {/* Seções de estatísticas e listas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm transition-colors">
                <div className="flex flex-col space-y-1.5 p-6">
                  <h3 className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                    <House className="h-6 w-6 text-gray-500" />
                    Imóveis Recentes
                  </h3>
                  <p className="text-sm text-muted-foreground text-start">
                    Últimos imóveis adicionados e ainda não vendidos.
                  </p>
                </div>
                <div className="p-6 pt-0">
                  <div className="space-y-4">
                    {imoveis
                      .filter((imovel) => imovel.status !== "vendido")
                      .slice(0, 3)
                      .map((imovel) => (
                        <div
                          className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-gray-50 transition-colors"
                          key={imovel.id}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-foreground">
                                {imovel.title}
                              </h3>
                            </div>
                            <p className="text-sm text-muted-foreground text-start">
                              {imovel.cidade} - {imovel.estado}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-blue-600">
                                R$ {imovel.valorAtual.toLocaleString("pt-BR")}
                              </span>
                              <span
                                className={`${getStatusBadgeColor(
                                  imovel.status
                                )} text-white px-2 py-1 rounded-full text-xs font-medium`}
                              >
                                {imovel.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm hover:bg-gray-50 transition-colors">
                <div className="flex flex-col space-y-1.5 p-6">
                  <h3 className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-green-500" />
                    Painel de Resultados
                  </h3>
                  <p className="text-sm text-muted-foreground text-start">
                    Indicadores de performance e vendas.
                  </p>
                </div>
                <div className="p-6 pt-0">
                  <div className="space-y-6">
                    {/* Taxa de Conversão */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-700">
                          Taxa de Conversão
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {conversionRate.toFixed(1)}%
                        </span>
                      </div>
                      <Progress
                        value={conversionRate}
                        className="h-3"
                        aria-label={`Taxa de conversão: ${conversionRate.toFixed(
                          1
                        )}%`}
                      />
                    </div>

                    {/* Tempo Médio de Venda */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-700">
                          Tempo Médio de Venda
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {formatDays(averageSaleTime)}
                        </span>
                      </div>
                      <Progress
                        value={
                          averageSaleTime > 0
                            ? Math.min((averageSaleTime / 90) * 100, 100)
                            : 0
                        }
                        className="h-3"
                        aria-label={`Tempo médio de venda: ${formatDays(
                          averageSaleTime
                        )}`}
                      />
                    </div>

                    {/* Satisfação dos Parceiros */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-700">
                          Satisfação dos Parceiros
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {(partnerSatisfaction / 20).toFixed(1)}/5
                        </span>
                      </div>
                      <Progress
                        value={partnerSatisfaction}
                        className="h-3"
                        aria-label={`Satisfação dos parceiros: ${(
                          partnerSatisfaction / 20
                        ).toFixed(1)} de 5 estrelas`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
