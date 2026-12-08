"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { conPuntoDeMiles, frenarAlFinal, valorDelContador } from "@/lib/inicio/animacion";
import s from "./inicio.module.css";

const DURACION_MS = 2200;
// Altura de la barra "Antes": 1.600 de 11.000.
const BARRA_ANTES = (1600 / 11000) * 100;

/**
 * Caso Delitalia con los números animados. Arranca al entrar en pantalla y se
 * reinicia si la sección sale y vuelve a entrar.
 */
export default function CasoReal() {
  const [avance, setAvance] = useState(0);
  const seccion = useRef<HTMLElement>(null);
  const cuadro = useRef<number>(0);

  const correr = useCallback(() => {
    cancelAnimationFrame(cuadro.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAvance(1);
      return;
    }
    const inicio = performance.now();
    const paso = (ahora: number) => {
      const x = Math.min(1, (ahora - inicio) / DURACION_MS);
      setAvance(x);
      if (x < 1) cuadro.current = requestAnimationFrame(paso);
    };
    setAvance(0);
    cuadro.current = requestAnimationFrame(paso);
  }, []);

  useEffect(() => {
    const el = seccion.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) correr();
          else {
            cancelAnimationFrame(cuadro.current);
            setAvance(0);
          }
        }
      },
      { threshold: 0.3 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro.current);
    };
  }, [correr]);

  const fin = avance >= 1;
  const seguidores = conPuntoDeMiles(valorDelContador(1600, 11000, avance));
  const mensajes = conPuntoDeMiles(valorDelContador(0, 80, avance));
  const barraDespues = BARRA_ANTES + (100 - BARRA_ANTES) * frenarAlFinal(avance);

  return (
    <section ref={seccion} aria-labelledby="caso-real" className={s.caso}>
      <div className={`${s.contenedor} ${s.casoInterior}`}>
        <div className={s.casoArriba}>
          <div className={s.casoTexto}>
            <p className={s.ceja} style={{ color: "var(--azul-suave)", letterSpacing: "0.08em" }}>
              <span aria-hidden className={s.punto} />
              CASO REAL · DELITALIA
            </p>
            <h2 id="caso-real" className={s.casoTitulo}>
              De 1.600 a más de 11.000 seguidores en un mes
            </h2>
            <p style={{ maxWidth: 460, fontSize: 17, color: "#D6DEF0" }}>
              Videos de producto bien pensados. Llegaron tantos pedidos que tuvieron que sumar a una persona para responder.
            </p>
            <button type="button" onClick={correr} className={s.repetir}>
              ↻ Ver los números de nuevo
            </button>
          </div>

          <div className={s.casoTarjeta}>
            <div className={s.casoGrande}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--azul-suave)" }}>Seguidores</span>
              <strong className={s.numeroGigante} aria-label="Más de 11.000 seguidores">
                {seguidores}
                <span className={s.rojo}>{fin ? "+" : ""}</span>
              </strong>
              <span className={`${s.chipRojo} ${s.aparece} ${fin ? s.aparecio : ""}`}>Casi 7 veces más, en un mes</span>
            </div>
            <div aria-hidden className={s.barras}>
              <div className={s.barra}>
                <strong style={{ color: "#D6DEF0" }}>1.600</strong>
                <span className={s.barraRelleno} style={{ height: `${BARRA_ANTES}%`, background: "#1E3F7D" }} />
                <span>Antes</span>
              </div>
              <div className={s.barra}>
                <strong>{seguidores}</strong>
                <span className={s.barraRelleno} style={{ height: `${barraDespues}%`, background: "var(--rojo)" }} />
                <span>Un mes después</span>
              </div>
            </div>
          </div>
        </div>

        <div className={s.casoNumeros}>
          <div className={s.casoNumero}>
            <strong aria-label="Más de 80">
              {mensajes}
              <span className={s.rojo}>{fin ? "+" : ""}</span>
            </strong>
            <span>mensajes diarios por WhatsApp</span>
          </div>
          <div className={s.casoNumero}>
            <strong className={`${s.cero} ${avance > 0.45 ? s.ceroVisible : ""}`}>₡0</strong>
            <span>en pauta para lograrlo</span>
          </div>
          <div className={s.casoNumero}>
            <strong className={`${s.aparece} ${fin ? s.aparecio : ""}`}>
              <span className={s.rojo}>+</span>1
            </strong>
            <span>persona sumada solo para responder pedidos</span>
          </div>
        </div>
      </div>
    </section>
  );
}
