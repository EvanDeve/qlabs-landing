// Destinos del inicio. Las páginas que todavía no existen en código
// (Negocios, Academia, Comunidad Nodo, Laboratorio, Blog) quedan en "#"
// hasta que se pasen del lienzo a código.

export const CALENDLY = "https://calendly.com/puravidarepublic/aas-pov";
export const WHATSAPP = "https://wa.me/50688881086";
export const WHATSAPP_TEXTO = "+506 8888 1086";
export const SIN_DESTINO = "#";

export const MENU = [
  { etiqueta: "Negocios", href: SIN_DESTINO },
  { etiqueta: "Creadores", href: "/ugc" },
  { etiqueta: "Academia", href: SIN_DESTINO },
  { etiqueta: "Comunidad Nodo", href: SIN_DESTINO },
  { etiqueta: "Laboratorio", href: SIN_DESTINO },
] as const;
