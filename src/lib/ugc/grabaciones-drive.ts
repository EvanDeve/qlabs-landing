import "server-only";

const api = "https://www.googleapis.com/drive/v3/files";
const folderType = "application/vnd.google-apps.folder";

export async function driveToken() {
  const client_id = process.env.QOS_DRIVE_CLIENT_ID;
  const client_secret = process.env.QOS_DRIVE_CLIENT_SECRET;
  const refresh_token = process.env.QOS_DRIVE_REFRESH_TOKEN;
  if (!client_id || !client_secret || !refresh_token)
    throw Error("Falta conectar la cuenta de Drive de la agencia.");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id,
      client_secret,
      refresh_token,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw Error("Drive rechazó la autorización.");
  return (await res.json()).access_token as string;
}

export async function driveRequest(
  token: string,
  url: string,
  init: RequestInit = {},
) {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: { Authorization: "Bearer " + token, ...init.headers },
  });
  if (!res.ok)
    throw Error(
      "Drive no pudo completar la operación (" +
        res.status +
        "). Revisá la carpeta y los permisos.",
    );
  return res;
}

function literal(s: string) {
  return "'" + s.replaceAll("\\", "\\\\").replaceAll("'", "\\'") + "'";
}
export function folderId(url: string) {
  const match =
    /^https:\/\/drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?folders\/)([\w-]+)(?:[/?#]|$)/.exec(
      url,
    );
  if (!match) throw Error("Ingresá un enlace de carpeta de Google Drive.");
  return match[1];
}
export async function metadata(token: string, id: string) {
  return (
    await driveRequest(
      token,
      api +
        "/" +
        encodeURIComponent(id) +
        "?supportsAllDrives=true&fields=id,name,parents,mimeType,trashed,size,appProperties",
    )
  ).json();
}
export async function validarCarpetaMensual(token: string, month: string, root: string) {
  if (month === root) throw Error("Pegaste la carpeta principal del cliente. Abrí la carpeta del mes y copiá ese enlace.");
  const visited = new Set<string>();
  let id = month;
  while (id && !visited.has(id)) {
    visited.add(id);
    const folder = await metadata(token, id);
    if (folder.trashed || folder.mimeType !== folderType)
      throw Error("Elegí una carpeta de Drive activa. Si es un acceso directo, abrí la carpeta original.");
    if (["raw", "terminados"].includes(String(folder.name).trim().toLowerCase()))
      throw Error("Elegí la carpeta del mes que contiene Raw y Terminados.");
    const parent = folder.parents?.[0];
    if (parent === root) return;
    id = parent;
  }
  throw Error("Drive no pudo vincular esta carpeta con la carpeta principal guardada en Clientes. Revisá ambos enlaces y el acceso de la cuenta de la agencia.");
}
export async function children(token: string, parent: string, name: string) {
  const params = new URLSearchParams({
    q:
      literal(parent) +
      " in parents and trashed=false and name=" +
      literal(name),
    fields: "files(id,mimeType,appProperties,size),nextPageToken",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
    pageSize: "2",
  });
  return (await (await driveRequest(token, api + "?" + params)).json())
    .files as { id: string; mimeType: string }[];
}
const pending = new Map<string, Promise<string>>();
export function ensureFolder(token: string, parent: string, name: string) {
  const key = JSON.stringify([parent, name]);
  const current = pending.get(key);
  if (current) return current;
  const job = (async () => {
    const matches = await children(token, parent, name);
    if (matches.length === 1 && matches[0].mimeType === folderType)
      return matches[0].id;
    if (matches.length)
      throw Error("Hay un conflicto de nombres en Drive: " + name);
    const res = await driveRequest(token, api + "?supportsAllDrives=true", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, mimeType: folderType, parents: [parent] }),
    });
    return (await res.json()).id as string;
  })().finally(() => pending.delete(key));
  pending.set(key, job);
  return job;
}

export async function enviarBloque(session: string, offset: number, total: number, block: Blob) {
  const url = new URL(session);
  if (url.origin !== "https://www.googleapis.com" || url.username || url.password ||
      url.pathname !== "/upload/drive/v3/files" || !url.searchParams.has("upload_id"))
    throw Error("La sesión de carga de Drive es inválida.");
  const next = offset + block.size;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(total) || offset < 0 ||
      !block.size || block.size > 2 * 1024 * 1024 || next > total ||
      (next < total && block.size % (256 * 1024) !== 0))
    throw Error("El fragmento del clip tiene un tamaño inválido.");
  let res: Response;
  try {
    res = await fetch(url, { method: "PUT", redirect: "manual", headers: {
      "Content-Range": `bytes ${offset}-${next - 1}/${total}`,
      "Content-Type": block.type || "application/octet-stream",
    }, body: block });
  } catch {
    throw Error("QLabs perdió la conexión con Drive durante la transferencia. Revisá si el archivo llegó antes de reintentar.");
  }
  if (res.status === 308) {
    const range = /^bytes=0-(\d+)$/.exec(res.headers.get("range") || "");
    const confirmed = range ? Number(range[1]) + 1 : 0;
    if (confirmed <= offset || confirmed > next || confirmed >= total)
      throw Error("Drive no confirmó el avance de la carga.");
    return {next: confirmed, id: undefined};
  }
  if (!res.ok) throw Error("Drive rechazó el fragmento del video (HTTP " + res.status + "). Revisá la carpeta antes de reintentar.");
  const {id} = await res.json();
  if (next !== total || typeof id !== "string" || !id) throw Error("Drive no confirmó el archivo final.");
  return {next, id};
}

export async function carpetasHijas(token: string, parent: string) {
  const result: {id:string; name:string}[] = [];
  let page = "";
  do {
    const params = new URLSearchParams({q: literal(parent)+" in parents and trashed=false and mimeType="+literal(folderType), fields:"nextPageToken,files(id,name)",orderBy:"name",pageSize:"1000",supportsAllDrives:"true",includeItemsFromAllDrives:"true"});
    if (page) params.set("pageToken",page);
    const data = await (await driveRequest(token,api+"?"+params)).json();
    result.push(...data.files);
    page = data.nextPageToken;
  } while (page);
  return result;
}
