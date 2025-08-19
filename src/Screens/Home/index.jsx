import Dashboard from "./dashboard";
import Footer from "../../components/Home/Footer";
import Hero from "./hero";
import Header from "../../components/Home/Header";
import Partners from "./partners";
import Portifolio from "./portifolio";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <header>
        <Header />
      </header>

      <main className="flex-grow">
        <section>
          <Hero />
        </section>

        <section>
          <Dashboard />
        </section>

        <section>
          <Portifolio />
        </section>

        <section>
          <Partners />
        </section>
      </main>

      <footer>
        <Footer />
      </footer>
    </div>
  );
};

export default Index;
