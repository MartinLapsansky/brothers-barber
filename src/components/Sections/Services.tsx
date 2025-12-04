import React from "react";
import Image from "next/image";
import spaces from "../../app/assets/spaces.jpg"; // Import the background image from assets

const Services = () => {
    const services = [
        {
            name: "Pánsky strih",
            price: "16€",
            description: "Strih v trojkom a holenie, fade, umytie hlavy, styling",
        },
        {
            name: "Junior strih",
            price: "12€",
            description: "Strih do 12 rokov (trojkom, nožnicami, fade, umytie hlavy, styling)",
        },
        {
            name: "Úprava brady",
            price: "10€",
            description: "Úprava brady (brada, úprava nosa, úprava obočia, depilácia)",
        },
        {
            name: "Senior strih",
            price: "13€",
            description: "Klasický pánsky strih s nožnicami, najčastejšie úprava",
        },
        {
            name: "Brada - Vlasy",
            price: "23€",
            description: "Úprava brady (trojkom, nožnicami a britvou), fade, úprava vlasov, depilácia, styling",
        },
        {
            name: "Farbenie vlasov",
            price: "15€",
            description: "Farbenie vlasov, strihanie vlasov, umývanie, depilácia",
        },
        {
            name: "Farbenie brady",
            price: "15€",
            description: "Farbenie brady (brada, úprava brady, depilácia)",
        },
        {
            name: "Barber Combo",
            price: "28€",
            description: "Strihanie vlasov, úprava brady, depilácia, umývanie vlasov a brady, styling",
        },
        // Add any additional services from the image if needed (e.g., if there are more like "Kondičný na vlasy")
    ];

    return (
        <div className="relative min-h-[600px] py-16 overflow-hidden">
            <Image
                src={spaces}
                alt="Barber shop background"
                fill
                className="object-cover grayscale"
                priority
            />
            <div className="absolute inset-0 bg-black/60 z-0"/>
            <div className="relative z-10 container mx-auto px-4 text-white">
                <h2 className="text-center text-5xl font-bold mb-12">SLUŽBY</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-50"> {/* Increased horizontal gap (gap-x-16) for more separation between columns, while keeping vertical gap (gap-y-8) the same */}
                    {services.map((service, index) => (
                        <div key={index}>
                            <div className="flex justify-between items-center mb-2 text-[var(--highlight)]">
                                <span className="text-4xl font-semibold">{service.name}</span>
                                <span className="text-3xl font-bold">{service.price}</span>
                            </div>
                            <p className="text-xl">{service.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
export default Services;