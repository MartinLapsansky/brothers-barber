// src/app/page.tsx
import Home from "../components/Sections/Home";
import Barbers from "../components/Sections/Barbers";
import Gallery from "../components/Sections/Gallery";
import Services from "../components/Sections/Services";
import Contact from "../components/Sections/Contact";

export default function HomePage() {
    return (
        <div>
            <section id="home"><Home /></section>
            <section id="barbers"><Barbers /></section>
            <section id="gallery"><Gallery /></section>
            <section id="services"><Services /></section>
            <section id="contact"><Contact /></section>
        </div>
    );
}