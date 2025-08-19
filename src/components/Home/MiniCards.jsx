import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const MiniCards = ({ name, data, bonus, svg }) => {
  // Função para formatar os dados baseado no tipo
  const formatData = (data, name) => {
    if (name === "Faturamento") {
      // Se for faturamento, formatar como moeda
      return typeof data === "number"
        ? data.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          })
        : "R$ 0";
    }

    // Para outros tipos, exibir apenas o número
    return typeof data === "number" ? data.toLocaleString("pt-BR") : data;
  };

  return (
    <Card className="hover:bg-gray-50 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>{name}</CardTitle>
        {svg && <div className="shrink-0">{svg}</div>}
      </CardHeader>
      <CardContent className="text-center">
        <div className="text-2xl font-bold mb-1">{formatData(data, name)}</div>
        <p className="text-xs text-gray-500 font-medium">{bonus}</p>
      </CardContent>
    </Card>
  );
};

export default MiniCards;
