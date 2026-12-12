import {expect,it} from "vitest";
import {anioDeCarpeta} from "@/lib/ugc/carpeta-anual";
it.each([["26","2026"],["2026","2026"],["Año 2027","2027"],["Octubre 2027",null],["",null]])("interpreta %s", (name,year)=>expect(anioDeCarpeta(name!)).toBe(year));
