"use client";
import { useState } from "react";
import { AuthDialog } from "./workspace/auth-dialog";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Portfolio } from "@/components/sections/Portfolio";
import { Services } from "@/components/sections/Services";
import { Team } from "@/components/sections/Team";
import { Testimonials } from "@/components/sections/Testimonials";
import { Clients } from "@/components/sections/Clients";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Interactions } from "@/components/Interactions";
export default function PrescribeLanding() {
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  return <>
    <div className="original-landing body-wrapper" onClickCapture={event => {
      const anchor = (event.target as HTMLElement).closest("a");
      const destination = anchor?.getAttribute("href");
      if (destination === "#login" || destination === "#register") {
        event.preventDefault();
        event.stopPropagation();
        setAuthMode(destination === "#login" ? "login" : "register");
      }
    }}>
      <Interactions>
        <Header />
        <main id="main">
          <Hero />
          <About />
          <Portfolio />
          <Services />
          <Team />
          <Testimonials />
          <Clients />
        </main>
        <Footer />
      </Interactions>
    </div>
    <AuthDialog mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode}/>
  </>;
}
