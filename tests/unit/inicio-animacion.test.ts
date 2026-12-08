import { describe, it, expect } from "vitest";
import {
  conPuntoDeMiles,
  frenarAlFinal,
  rellenoDeLaLinea,
  valorDelContador,
} from "@/lib/inicio/animacion";

describe("animaciones del inicio", () => {
  it("pone punto de miles como en Costa Rica", () => {
    expect(conPuntoDeMiles(1600)).toBe("1.600");
    expect(conPuntoDeMiles(11000)).toBe("11.000");
    expect(conPuntoDeMiles(80)).toBe("80");
    expect(conPuntoDeMiles(1234567.4)).toBe("1.234.567");
  });

  it("el ritmo empieza en 0, termina en 1 y no se sale del rango", () => {
    expect(frenarAlFinal(0)).toBe(0);
    expect(frenarAlFinal(1)).toBe(1);
    expect(frenarAlFinal(-3)).toBe(0);
    expect(frenarAlFinal(7)).toBe(1);
    // frena al final: a mitad de camino ya va bastante más de la mitad
    expect(frenarAlFinal(0.5)).toBeGreaterThan(0.5);
  });

  it("el contador de seguidores va de 1.600 a 11.000", () => {
    expect(valorDelContador(1600, 11000, 0)).toBe(1600);
    expect(valorDelContador(1600, 11000, 1)).toBe(11000);
  });

  it("la línea llega al centro del último paso, no al borde", () => {
    expect(rellenoDeLaLinea(0, 6)).toBe(0);
    expect(rellenoDeLaLinea(5, 6)).toBeCloseTo(83.333, 2);
    expect(rellenoDeLaLinea(9, 6)).toBeCloseTo(83.333, 2);
    expect(rellenoDeLaLinea(0, 1)).toBe(0);
  });
});
