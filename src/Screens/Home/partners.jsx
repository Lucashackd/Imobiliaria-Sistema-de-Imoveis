import { useMemo } from "react";
import { useDataReady } from "../../hooks/useDataReady";
import { PartnersFullSkeleton } from "../../components/Partners/PartnersSkeleton";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../components/ui/card";
import {
  FaBuilding,
  FaUserTie,
  FaStar,
  FaHandshake,
  FaMoneyBillWave,
  FaGift,
  FaHeadset,
  FaHome,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { Award, Handshake } from "lucide-react";
import { FormatCurrency } from "../../lib/formatters";

const Partners = () => {
  const { imobiliarias, corretores, imobiliariasLoading, corretoresLoading } =
    useDataReady();

  // Verificar se algum contexto ainda está carregando
  const isLoading = imobiliariasLoading || corretoresLoading;

  // Cálculo da avaliação média incluindo imobiliárias e corretores
  const avaliacaoMedia = useMemo(() => {
    let totalAvaliacao = 0;
    let countAvaliacoes = 0;

    // Incluir avaliações das imobiliárias
    const imobiliariasAvaliadas = imobiliarias.filter(
      (c) => typeof c.avaliacao === "number"
    );
    imobiliariasAvaliadas.forEach((imobiliaria) => {
      totalAvaliacao += imobiliaria.avaliacao;
      countAvaliacoes++;
    });

    // Incluir avaliações dos corretores
    const corretoresAvaliados = corretores.filter(
      (c) => typeof c.avaliacao === "number"
    );
    corretoresAvaliados.forEach((corretor) => {
      totalAvaliacao += corretor.avaliacao;
      countAvaliacoes++;
    });

    if (countAvaliacoes === 0) return "-";
    return (totalAvaliacao / countAvaliacoes).toFixed(1);
  }, [imobiliarias, corretores]);

  const vendasConjuntas = useMemo(() => {
    // Somar vendas das imobiliárias e corretores
    const vendasImobiliarias = imobiliarias.reduce(
      (acc, c) => acc + (c.valorVendas || 0),
      0
    );
    const vendasCorretores = corretores.reduce(
      (acc, c) => acc + (c.valorVendas || 0),
      0
    );
    return vendasImobiliarias + vendasCorretores;
  }, [imobiliarias, corretores]);

  const navigate = useNavigate();

  return (
    <section id="partnerSection" className="w-full py-16">
      <div className="px-4 sm:container m-auto">
        <h2 className="text-3xl font-bold mb-2 text-center">
          Rede de Parceiros
        </h2>
        <p className="text-center text-muted-foreground mb-8">
          Trabalhamos com as melhores imobiliárias e corretores credenciados do
          Rio Grande do Sul
        </p>

        {/* Condicional para mostrar skeleton ou conteúdo */}
        {isLoading || imobiliarias.length === 0 || corretores.length === 0 ? (
          <PartnersFullSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              <Card className="hover:bg-gray-50">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <CardTitle>Imobiliárias Parceiras</CardTitle>
                  <FaBuilding className="text-2xl text-cyan-500" />
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold">
                    {imobiliarias.length}
                  </span>
                </CardContent>
              </Card>
              <Card className="hover:bg-gray-50">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <CardTitle>Corretores Ativos</CardTitle>
                  <FaUserTie className="text-2xl text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold">
                    {corretores.length}
                  </span>
                </CardContent>
              </Card>
              <Card className="hover:bg-gray-50">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <CardTitle>Avaliação Média</CardTitle>
                  <FaStar className="text-2xl text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold">{avaliacaoMedia}</span>
                  <span className="ml-2 text-yellow-500">/ 5</span>
                </CardContent>
              </Card>
              <Card className="hover:bg-gray-50">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <CardTitle>Vendas Conjuntas</CardTitle>
                  <FaHandshake className="text-2xl text-violet-500" />
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold">
                    {FormatCurrency(vendasConjuntas)}
                  </span>
                </CardContent>
              </Card>
            </div>

            {/* Resto do conteúdo */}
            <div className="flex flex-col md:flex-row gap-8">
              {/* Lista de Imobiliárias Parceiras */}
              <Card className="flex-1">
                <CardHeader>
                  <CardTitle className="flex items-center w-full h-fit gap-1">
                    <Award />
                    <h3 className="text-xl font-semibold">
                      Principais Parceiros
                    </h3>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-4 mb-4">
                    {(() => {
                      // Combinar imobiliárias e corretores com avaliação
                      const imobiliariasComAvaliacao = imobiliarias
                        .filter((imob) => typeof imob.avaliacao === "number")
                        .map((imob) => ({ ...imob, tipo: "imobiliaria" }));

                      const corretoresComAvaliacao = corretores
                        .filter(
                          (corretor) => typeof corretor.avaliacao === "number"
                        )
                        .map((corretor) => ({ ...corretor, tipo: "corretor" }));

                      // Mesclar e ordenar por avaliação
                      const parceirosComAvaliacao = [
                        ...imobiliariasComAvaliacao,
                        ...corretoresComAvaliacao,
                      ]
                        .sort((a, b) => b.avaliacao - a.avaliacao) // Ordenar por avaliação (maior primeiro)
                        .slice(0, 4); // Pegar apenas os 4 melhores

                      return parceirosComAvaliacao.map((parceiro, index) => {
                        const avaliacao = parceiro.avaliacao.toFixed(1);
                        const numVendas =
                          typeof parceiro.quantidadeVendas === "number"
                            ? parceiro.quantidadeVendas
                            : 0;
                        const somaVendas =
                          typeof parceiro.valorVendas === "number"
                            ? parceiro.valorVendas
                            : 0;

                        // Definir badge baseado na posição
                        const badges = [
                          {
                            text: "Premium",
                            color: "bg-purple-500 text-white",
                          },
                          { text: "Gold", color: "bg-yellow-500 text-white" },
                          { text: "Silver", color: "bg-gray-400 text-white" },
                          { text: "Bronze", color: "bg-orange-600 text-white" },
                        ];
                        const badge = badges[index] || badges[3];

                        // Função para cor de fundo "aleatória" baseada no nome
                        function stringToColor(str) {
                          let hash = 0;
                          for (let i = 0; i < str.length; i++) {
                            hash = str.charCodeAt(i) + ((hash << 5) - hash);
                          }
                          const color = `hsl(${hash % 360}, 70%, 70%)`;
                          return color;
                        }
                        const bgColor = stringToColor(parceiro.nome || "?");

                        // Definir ícone e informação adicional baseado no tipo
                        const isImobiliaria = parceiro.tipo === "imobiliaria";
                        const tipoIcon = isImobiliaria ? (
                          <FaBuilding className="text-xs text-cyan-500" />
                        ) : (
                          <FaUserTie className="text-xs text-emerald-500" />
                        );
                        const localizacao = isImobiliaria
                          ? `${parceiro.cidade}, ${parceiro.estado}`
                          : parceiro.imobiliaria &&
                            parceiro.imobiliaria !== "autonomo"
                          ? parceiro.imobiliaria
                          : "Corretor Autônomo";

                        return (
                          <Card
                            key={`${parceiro.tipo}-${parceiro.id}`}
                            className="flex flex-row items-center h-fit w-full px-3 py-2 gap-2 sm:gap-4 sm:px-6 sm:py-3 hover:bg-gray-50"
                          >
                            <div
                              className="flex items-center justify-center rounded-2xl w-12 h-12 sm:w-16 sm:h-16 shrink-0"
                              style={{ background: bgColor }}
                            >
                              <span className="text-lg sm:text-2xl font-bold text-white">
                                {(parceiro.nome || "?").charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="flex flex-col justify-center flex-1 ">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-base sm:text-lg">
                                  {parceiro.nome}
                                </span>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-semibold ${badge.color}`}
                                >
                                  {badge.text}
                                </span>
                                {tipoIcon}
                              </div>
                              <div className="text-xs sm:text-sm text-muted-foreground mb-1">
                                {localizacao}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm mt-1">
                                <span className="flex items-center gap-1 text-yellow-500">
                                  <FaStar />{" "}
                                  <span className="font-medium">
                                    {avaliacao}
                                  </span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="font-medium">Vendas:</span>{" "}
                                  {numVendas}
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="font-medium">
                                    Total Vendido:
                                  </span>{" "}
                                  R$ {somaVendas.toLocaleString("pt-BR")}
                                </span>
                              </div>
                            </div>
                          </Card>
                        );
                      });
                    })()}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full hover:cursor-pointer"
                    onClick={() => navigate("/parceiros")}
                  >
                    Ver Todos os Parceiros
                  </Button>
                </CardContent>
              </Card>
              {/* Benefícios da Parceria */}
              <Card className="flex-1 w-full">
                <CardHeader>
                  <CardTitle className="flex items-center w-full h-fit gap-1">
                    <Handshake />
                    <h3 className="text-xl font-semibold">
                      Benefícios da Parceria
                    </h3>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <FaMoneyBillWave className="text-2xl text-green-600 mt-1" />
                      <div>
                        <div className="font-semibold">Comissões Atrativas</div>
                        <div className="text-muted-foreground">
                          Até 6% de comissão sobre vendas efetivadas
                        </div>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <FaGift className="text-2xl text-pink-500 mt-1" />
                      <div>
                        <div className="font-semibold">
                          Programa de Incentivos
                        </div>
                        <div className="text-muted-foreground">
                          Bonificações por performance e metas atingidas
                        </div>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <FaHome className="text-2xl text-blue-500 mt-1" />
                      <div>
                        <div className="font-semibold">Portfólio Exclusivo</div>
                        <div className="text-muted-foreground">
                          Acesso prioritário a imóveis recuperados
                        </div>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <FaHeadset className="text-2xl text-slate-900 mt-1" />
                      <div>
                        <div className="font-semibold">Suporte Completo</div>
                        <div className="text-muted-foreground">
                          Equipe especializada em documentação e processos
                        </div>
                      </div>
                    </li>
                  </ul>
                  <Button className="w-full mt-8 hover:cursor-pointer">
                    <a href="https://wa.me/5553981618825">Tornar-se Parceiro</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Partners;
