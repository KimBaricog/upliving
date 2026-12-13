import { lazy, Suspense, useEffect, useState } from "react";

import Header from "./components/Header";
import Hero from "./components/Hero";
import HelpOptions from "./components/HelpOptions";
import Services from "./components/Services";
import VisionMission from "./components/VisionMission";
import Ndis from "./components/Ndis";
import Values from "./components/Values";
import Gallery from "./components/Gallery";
import CtaBand from "./components/CtaBand";
import Booking from "./components/Booking";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import ChatWidget from "./components/ChatWidget";
import "./upliving.css";

// The admin area is only downloaded when someone visits #/admin.
const Admin = lazy(() => import("./admin/Admin"));

const isAdminRoute = () => window.location.hash.startsWith("#/admin");

function Site() {
  const [chat, setChat] = useState(false);
  const [area, setArea] = useState("Home and living");
  const [service, setService] = useState("");

  const book = (name = "") => {
    if (name) setService(name);
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };
  const explore = (name) => {
    if (name) setArea(name);
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero onChat={() => setChat(true)} />
        <HelpOptions setArea={setArea} />
        <Services area={area} setArea={setArea} onBook={book} />
        <VisionMission />
        <Ndis />
        <Values />
        <Gallery />
        <CtaBand onChat={() => setChat(true)} />
        <Booking service={service} setService={setService} />
        <Faq onChat={() => setChat(true)} />
      </main>
      <Footer />
      <ChatWidget open={chat} setOpen={setChat} onBook={book} onExplore={explore} />
    </>
  );
}

export default function App() {
  const [admin, setAdmin] = useState(isAdminRoute);
  useEffect(() => {
    const onHash = () => setAdmin(isAdminRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (admin) {
    return (
      <Suspense fallback={<p className="admin-loading">Loading…</p>}>
        <Admin />
      </Suspense>
    );
  }
  return <Site />;
}
