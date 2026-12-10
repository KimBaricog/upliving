import { useState } from "react";
import TopBar from "./components/TopBar";
import Header from "./components/Header";
import Hero from "./components/Hero";
import HelpOptions from "./components/HelpOptions";
import Services from "./components/Services";
import VisionMission from "./components/VisionMission";
import Ndis from "./components/Ndis";
import Values from "./components/Values";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import ChatWidget from "./components/ChatWidget";
import "./upliving.css";

export default function App() {
  const [chat, setChat] = useState(false);
  return (
    <>
      <TopBar />
      <Header />
      <main>
        <Hero onChat={() => setChat(true)} />
        <HelpOptions />
        <Services />
        <VisionMission />
        <Ndis />
        <Values />
        <Faq onChat={() => setChat(true)} />
      </main>
      <Footer />
      <ChatWidget open={chat} setOpen={setChat} />
    </>
  );
}
