import localFont from "next/font/local";
import s from "@/components/inicio/inicio.module.css";

// Inicio v2: Montserrat, servida desde el repo como el resto de las fuentes
// (ver el comentario en src/app/layout.tsx). Solo la carga esta ruta.
const montserrat = localFont({
  variable: "--font-montserrat",
  src: [{ path: "../fuentes/montserrat.woff2", weight: "400 900", style: "normal" }],
});

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className={`${montserrat.variable} ${s.raiz}`}>{children}</div>;
}
