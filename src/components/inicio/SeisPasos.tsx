"use client";

import { useEffect, useState } from "react";
import { rellenoDeLaLinea } from "@/lib/inicio/animacion";
import { CALENDLY } from "./enlaces";
import s from "./inicio.module.css";

const PASOS = [
  { titulo: "Te buscan", medio: "Google, mapas e IA", texto: "Te encuentran en Google, en mapas o se lo preguntan a una IA." },
  { titulo: "Te miran", medio: "Redes y página web", texto: "Revisan tus redes y tu web antes de decidir si te escriben." },
  { titulo: "Te escriben", medio: "WhatsApp, reservas y citas", texto: "Preguntan precio u horario y quieren la respuesta ya." },
  { titulo: "Te visitan", medio: "Atención y experiencia", texto: "Llegan al local o reciben el pedido: acá se cumple lo prometido." },
  { titulo: "Vuelven", medio: "Fidelización de clientes", texto: "Les das un motivo para regresar y te acordás de ellos." },
  { titulo: "Te recomiendan", medio: "Comunidad y eventos", texto: "Lo cuentan, lo comparten y vuelven acompañados." },
];

const CADA_MS = 2200;

/** Línea de tiempo de los seis pasos: se enciende sola, se pausa con el mouse encima. */
export default function SeisPasos() {
  const [activo, setActivo] = useState(0);
  const [encima, setEncima] = useState(false);

  useEffect(() => {
    if (encima) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setInterval(() => setActivo((a) => (a + 1) % PASOS.length), CADA_MS);
    return () => clearInterval(reloj);
  }, [encima]);

  return (
    <section id="seis-pasos" aria-labelledby="seis-pasos-titulo" className={s.pasos}>
      <div className={`${s.contenedor} ${s.pasosInterior}`}>
        <div className={s.centrado}>
          <h2 id="seis-pasos-titulo" className={s.titulo2} style={{ maxWidth: 720 }}>
            Hoy una venta se gana en seis pasos
          </h2>
          <p className={s.bajada} style={{ maxWidth: 520 }}>
            Si un paso falla, los otros cinco pierden fuerza. Primero diagnosticamos tu paso más débil y empezamos por ahí.
          </p>
        </div>
        <div
          className={s.pasosScroll}
          onMouseEnter={() => setEncima(true)}
          onMouseLeave={() => setEncima(false)}
        >
          <div className={s.pasosPista}>
            <span aria-hidden className={s.lineaBase} />
            <span
              aria-hidden
              className={s.lineaRelleno}
              style={{ width: `${rellenoDeLaLinea(activo, PASOS.length)}%` }}
            />
            <ol className={s.pasosLista}>
              {PASOS.map((p, i) => (
                <li key={p.titulo}>
                  <button
                    type="button"
                    onClick={() => setActivo(i)}
                    aria-current={i === activo ? "step" : undefined}
                    className={`${s.paso} ${i === activo ? s.pasoActivo : i < activo ? s.pasoHecho : ""}`}
                  >
                    <span className={s.pasoCirculo}>{i + 1}</span>
                    <strong className={s.pasoTitulo}>{p.titulo}</strong>
                    <span className={s.pasoTexto}>{p.texto}</span>
                    <span className={s.pasoChip}>{p.medio}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className={s.centrado}>
          <a href={CALENDLY} target="_blank" rel="noopener noreferrer" className={`${s.boton} ${s.botonNoche}`}>
            ¿Cuál es tu paso más débil? Lo vemos gratis →
          </a>
        </div>
      </div>
    </section>
  );
}
