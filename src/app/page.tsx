// src/app/page.tsx
import Home from "../components/Sections/Home";
import Barbers from "../components/Sections/Barbers";
import Gallery from "../components/Sections/Gallery";
import Services from "../components/Sections/Services";
import Contact from "../components/Sections/Contact";


export default function HomePage() {
    return (
        <div>
            <section id="domov"><Home /></section>
            <section id="barberi"><Barbers /></section>
            <section id="galéria" className="bg-[#bda589]"><Gallery /></section>
            <section id="služby"><Services /></section>
            <section id="kontakt"><Contact /></section>
        </div>
    );
}