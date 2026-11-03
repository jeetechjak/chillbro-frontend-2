import Topbar from "./components/layout/Topbar";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Hero from "./components/sections/Hero";
import TrustStrip from "./components/sections/TrustStrip";
import Categories from "./components/sections/Categories";
import BestSellers from "./components/sections/BestSellers";
import BrandBand from "./components/sections/BrandBand";
import Occasions from "./components/sections/Occasions";
import Testimonials from "./components/sections/Testimonials";
import Newsletter from "./components/sections/Newsletter";

export default function App() {
  return (
    <>
      <Topbar />
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Categories />
        <BestSellers />
        <BrandBand />
        <section className="section lower-grid">
          <Occasions />
          <Testimonials />
        </section>
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
