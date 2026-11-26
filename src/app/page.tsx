import { Navbar } from '@/components/nav/Navbar';
import { ScrollSequence } from '@/components/scroll/ScrollSequence';
import { MenuSection } from '@/components/sections/MenuSection';
import { BeansSection } from '@/components/sections/BeansSection';
import { RoasterySection } from '@/components/sections/RoasterySection';
import { VisitSection } from '@/components/sections/VisitSection';
import { Footer } from '@/components/sections/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <ScrollSequence />
        <MenuSection />
        <BeansSection />
        <RoasterySection />
        <VisitSection />
      </main>
      <Footer />
    </>
  );
}
