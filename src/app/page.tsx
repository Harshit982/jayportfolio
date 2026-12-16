import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Expertise, { TechEcosystem } from "@/components/Expertise";
import Journey from "@/components/Journey";
import Impact from "@/components/Impact";
import Contact from "@/components/Contact";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Expertise />
        <Journey />
        <Impact />
        <TechEcosystem />
        <Contact />
      </main>
    </>
  );
}
