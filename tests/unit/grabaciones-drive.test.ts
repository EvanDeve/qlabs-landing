import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { validarCarpetaMensual, ensureFolder, folderId } from "@/lib/ugc/grabaciones-drive";

afterEach(() => vi.unstubAllGlobals());
it("acepta enlaces de carpetas del cliente y rechaza enlaces a archivos", () => {
  expect(
    folderId(
      "https://drive.google.com/drive/u/1/folders/cliente-1?usp=sharing",
    ),
  ).toBe("cliente-1");
  expect(() => folderId("https://drive.google.com/file/d/clip/view")).toThrow();
});
it("crea una sola carpeta cuando llegan dos clips del mismo producto", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ files: [] }))
    .mockResolvedValueOnce(Response.json({ id: "nueva" }));
  vi.stubGlobal("fetch", request);
  expect(
    await Promise.all([
      ensureFolder("test", "raw", "Fatías"),
      ensureFolder("test", "raw", "Fatías"),
    ]),
  ).toEqual(["nueva", "nueva"]);
  expect(request).toHaveBeenCalledTimes(2);
});
it("reutiliza la carpeta existente", async () => {
  const request = vi
    .fn()
    .mockResolvedValue(
      Response.json({
        files: [
          { id: "existente", mimeType: "application/vnd.google-apps.folder" },
        ],
      }),
    );
  vi.stubGlobal("fetch", request);
  expect(await ensureFolder("test", "raw", "Fatías")).toBe("existente");
  expect(request).toHaveBeenCalledTimes(1);
});
it("detiene la carga ante carpetas ambiguas", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(Response.json({ files: [{ id: "a" }, { id: "b" }] })),
  );
  await expect(ensureFolder("test", "raw", "Fatías")).rejects.toThrow(
    "conflicto",
  );
});

it.each([
  ["mes", "cliente", ["cliente"], true],
  ["mes", "cliente", ["anio", "cliente"], true],
  ["mes", "cliente", ["otro", null], false],
  ["cliente", "cliente", [], false],
])("valida la cadena de carpetas %j", async (month, root, parents, valid) => {
  const request = vi.fn();
  for (const parent of parents as (string | null)[]) {
    request.mockResolvedValueOnce(Response.json({mimeType:"application/vnd.google-apps.folder", parents:parent ? [parent] : []}));
  }
  vi.stubGlobal("fetch",request);
  const result = validarCarpetaMensual("test",String(month),String(root));
  if (valid) await expect(result).resolves.toBeUndefined();
  else await expect(result).rejects.toThrow();
});

it("envía un video en bloques y confirma el id final de Drive", async () => {
  const { enviarBloque } = await import("@/lib/ugc/grabaciones-drive");
  const size = 256 * 1024;
  const session = "https://www.googleapis.com/upload/drive/v3/files?upload_id=test";
  const request = vi.fn()
    .mockResolvedValueOnce(new Response(null, {status:308, headers:{range:"bytes=0-262143"}}))
    .mockResolvedValueOnce(Response.json({id:"archivo"}));
  vi.stubGlobal("fetch",request);
  expect(await enviarBloque(session,0,size+1,new Blob([new Uint8Array(size)]))).toEqual({next:size,id:undefined});
  expect(await enviarBloque(session,size,size+1,new Blob(["x"]))).toEqual({next:size+1,id:"archivo"});
  expect(request.mock.calls[1][1].headers["Content-Range"]).toBe("bytes 262144-262144/262145");
});
