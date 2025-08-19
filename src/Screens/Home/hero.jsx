import { ArrowRight, Shield, TrendingUp, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const Hero = () => {
  return (
    <div className="relative w-full h-fit flex items-center justify-center overflow-hidden">
      {/* Background Image + Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "linear-gradient(to bottom right, rgba(15,23,42,.75),rgba(21,94,117,.75)), url('/hero2.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      ></div>

      {/* Content */}
      <div className="relative z-10 container m-auto py-20">
        <div className="px-4 sm:container m-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-100 mb-6">
            Sistema Imobiliário
          </h1>
          <h2 className="text-2xl md:text-3xl text-gray-50 mb-8">
            Plataforma Completa para Gestão Imobiliária
          </h2>
          <p className="text-lg text-white mb-12 max-w-2xl mx-auto leading-relaxed">
            Sistema moderno e eficiente para gestão completa de imóveis,
            imobiliárias e corretores, com interface intuitiva e recursos
            avançados.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button
              asChild
              size="lg"
              className="bg-slate-900 text-slate-900-foreground hover:bg-slate-900/80 text-lg text-white p-8 hover:cursor-pointer"
            >
              <a href="#dashboard">
                Acessar Sistema <ArrowRight className="h-5 w-5" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-slate-900 text-slate-900-foreground bg-white/80 hover:bg-white/60 text-lg p-8 hover:cursor-pointer"
            >
              <a href="#portifolio">Ver Portfólio</a>
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card className="bg-white/10 backdrop-blur border-black/0 shadow-[0_0_6px_rgba(255,255,255,.4)] hover:shadow-teal-700 transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="inline-flex p-3 rounded-full mb-4">
                  <Shield className="h-10 w-10 text-teal-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Segurança Jurídica
                </h3>
                <p className="text-gray-100">
                  Validação completa da documentação e regularização jurídica
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur border-white/0 shadow-[0_0_6px_rgba(255,255,255,.4)] hover:shadow-teal-700 transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="inline-flex p-3 rounded-full mb-4">
                  <TrendingUp className="h-10 w-10 text-teal-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Resultados Rápidos
                </h3>
                <p className="text-gray-100">
                  Acelere a venda com nossa rede de parceiros credenciados
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur border-black/0 shadow-[0_0_6px_rgba(255,255,255,.4)] hover:shadow-teal-700 transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="inline-flex p-3 rounded-full mb-4">
                  <BarChart3 className="h-10 w-10 text-teal-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Gestão Completa
                </h3>
                <p className="text-gray-100">
                  Dashboard em tempo real com controle total do processo
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
