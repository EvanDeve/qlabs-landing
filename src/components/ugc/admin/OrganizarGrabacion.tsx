"use client";
import { anioDeCarpeta } from "@/lib/ugc/carpeta-anual";
import { useRef, useState } from "react";
import {
  analizarClip,
  prepararCarga,
  subirBloque,
  listarDestino,
} from "@/lib/actions/grabaciones";
import styles from "./OrganizarGrabacion.module.css";

type Clip = {
  file: File;
  product: string;
  reference?: string;
  analysis?: string;
  message: string;
  uploaded?: string;
  done?: boolean;
};
type Folder = {id:string;name:string};
function waitVideo(video: HTMLVideoElement, event: string) {
  return new Promise<void>((resolve, reject) => {
    const clean = () => {
      clearTimeout(timer);
      video.removeEventListener(event, ok);
      video.removeEventListener("error", fail);
    };
    const ok = () => {
      clean();
      resolve();
    };
    const fail = () => {
      clean();
      reject(
        Error(
          "El navegador no pudo leer el video. Podés clasificarlo manualmente.",
        ),
      );
    };
    const timer = setTimeout(fail, 12000);
    video.addEventListener(event, ok);
    video.addEventListener("error", fail);
  });
}
async function frames(file: File) {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  try {
    video.muted = true;
    video.preload = "auto";
    const ready = waitVideo(video, "loadeddata");
    video.src = url;
    await ready;
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      640 / Math.max(video.videoWidth, video.videoHeight),
    );
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx || !Number.isFinite(video.duration) || !video.duration)
      throw Error("Video ilegible.");
    const result: string[] = [];
    for (const fraction of [0.08, 0.24, 0.42, 0.60, 0.76, 0.93]) {
      const seek = waitVideo(video, "seeked");
      video.currentTime = video.duration * fraction;
      await seek;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      result.push(canvas.toDataURL("image/jpeg", 0.76).split(",")[1]);
    }
    return result;
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}

export default function OrganizarGrabacion({
  hero,
  month,
  clientName, monthName, driveConfigured,
}: { hero:string; month:string; clientName:string; monthName:string; driveConfigured:boolean }) {
  const [rows,setRows] = useState<Clip[]>([]);
  const [busy,setBusy] = useState(false);
  const [folder,setFolder] = useState<Folder | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const [savedPath,setSavedPath] = useState<Folder[]>([]);

  const [options,setOptions] = useState<Folder[] | null>(null);
  const [trail,setTrail] = useState<Folder[]>([]);
  const [notice,setNotice] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const ready = rows.filter(r=>!r.done && r.product.trim()).length;
  const names = Array.from(new Set(rows.map(r=>r.product.trim()).filter(Boolean)));
  async function browse(path:Folder[]) {
    const version=++request.current;
    setOptions(null);setNotice("");setTrail(path);
    try {
      const children=await listarDestino(hero,month,path.at(-1)?.id);
      if(version===request.current) setOptions(children.filter(f=>!["raw","terminados"].includes(f.name.trim().toLowerCase())));
    } catch(e) { if(version===request.current) setNotice(e instanceof Error?e.message:"No se pudo leer Drive."); }
  }
  function choose(path:Folder[]) {
    setSavedPath(path);setFolder(path.at(-1) || null);dialog.current?.close();
  }
  function patch(index: number, values: Partial<Clip>) {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, ...values } : r)),
    );
  }
  async function run(publish: boolean) {
    setBusy(true);
    try {
      const refs = new Map<string,string>();
      for (const r of rows) if (r.product && r.reference) refs.set(r.product,r.reference);
      for (const [i, r] of rows.entries()) {
        if (r.done || (!publish && r.uploaded)) continue;
        try {
          if (!publish) {
            patch(i, { analysis: "Analizando…", message: "" });
            const samples = await frames(r.file);
            const proposal = await analizarClip(hero,month,samples,Array.from(refs).slice(-8).map(([nombre,imagen])=>({nombre,imagen})));
            const sameName = [...refs.keys()].find(n=>n.localeCompare(proposal.product,"es",{sensitivity:"base"})===0);
            const product = sameName || proposal.product || r.product;
            if (product) refs.set(product,samples[2]);
            patch(i,{product,reference:samples[2],analysis:proposal.product ? "Sugerido por McLovin" : "Revisá el producto",message:""});
            continue;
          }
          if (!r.product.trim()) {
            patch(i, { message: "Pendiente de clasificación." });
            continue;
          }
          let id = r.uploaded;
          if (!id) {
            const mime =
              r.file.type ||
              (/\.mov$/i.test(r.file.name) ? "video/quicktime" : "");
            const session = await prepararCarga(
              hero,
              month,
              folder?.id || "",
              r.product,
              r.file.name,
              mime,
              r.file.size,
            );
            patch(i, { message: "Subiendo a Drive…" });
            let offset = 0;
            while (offset < r.file.size) {
              const block = r.file.slice(offset, offset + 2 * 1024 * 1024, mime);
              const data = new FormData();
              data.set("block", block, "clip");
              const result = await subirBloque(session, offset, r.file.size, data);
              offset = result.next;
              id = result.id;
              patch(i, { message: "Subiendo a Drive… " + Math.floor(100 * offset / r.file.size) + "%" });
            }
            if (!id) throw Error("Drive no devolvió el identificador.");
            patch(i, { uploaded: id });
          }
          patch(i, { done: true, message: "Guardado en Drive." });
        } catch (e) {
          patch(i, {
            [publish ? "message" : "analysis"]: e instanceof Error ? e.message : "Falló la operación.",
          });
        }
      }
    } finally {
      setBusy(false);
    }
  }
  const monthLabel = monthName[0].toUpperCase()+monthName.slice(1);
  const currentYear = anioDeCarpeta(trail.at(-1)?.name || "");
  const wrongYear = !!currentYear && currentYear !== month.slice(0,4);
  function destination(path:Folder[]) {
    const names = path.map(f=>f.name);
    if (!names.length || anioDeCarpeta(names[names.length-1])) names.push(monthLabel);
    return [clientName,...names,"Raw"].join(" / ");
  }
  return <details className={styles.card}>
    <summary>Organizar grabación con McLovin</summary>
    <fieldset disabled={busy} className={styles.body}>
      <div className={styles.destination}><div><small>Destino en Drive</small><strong>{destination(savedPath)}</strong></div>
        <button className={styles.secondary} disabled={!driveConfigured || rows.some(r=>r.done)} onClick={()=>{dialog.current?.showModal();void browse(savedPath);}}>Elegir carpeta del mes</button></div>
      <dialog ref={dialog} className={styles.dialog} aria-label="Elegir carpeta del mes" onClose={()=>{request.current++;}}>
        <div className={styles.bar}><strong>Elegir carpeta del mes</strong><button aria-label="Cerrar ventana" onClick={()=>dialog.current?.close()}>×</button></div>
        <nav aria-label="Ruta de la carpeta" className={styles.crumbs}>
          <button onClick={()=>browse([])}>{clientName}</button>
          {trail.map((f,i)=><span key={f.id}> › <button onClick={()=>browse(trail.slice(0,i+1))}>{f.name}</button></span>)}
        </nav>
        <div className={styles.files}>
          {notice ? <p role="alert">{notice} <button onClick={()=>browse(trail)}>Reintentar</button></p>
            : !options ? <p role="status">Cargando carpetas…</p>
            : !options.length ? <p>Sin subcarpetas disponibles.</p>
            : options.map(f=><div key={f.id} className={styles.fileRow}>
              <button type="button" aria-label={"Abrir "+f.name} onClick={()=>browse([...trail,f])}>
                <span aria-hidden="true">📁</span> {f.name}<span style={{float:"right"}} aria-hidden="true">›</span>
              </button>
            </div>)}
        </div>
        <footer className={styles.dialogFoot}>
          <small>{wrongYear ? "El año de esta carpeta no coincide con el cronograma." : "Destino: "+destination(trail)}</small>
          <div className={styles.actions}><button className={styles.secondary} disabled={!trail.length} onClick={()=>browse(trail.slice(0,-1))}>← Volver</button>
            <button className={styles.secondary} onClick={()=>dialog.current?.close()}>Cancelar</button>
            <button className={styles.primary} disabled={!options || wrongYear} onClick={()=>choose(trail)}>{currentYear || !trail.length ? "Usar "+monthLabel+" aquí" : "Usar esta carpeta"}</button></div>
        </footer>
      </dialog>
      <div className={styles.actions}>
        <input hidden ref={picker} type="file" multiple accept="video/*,.mov" onChange={e=>{
          const files=Array.from(e.target.files || []);e.target.value="";
          setRows(prev=>[...prev,...files.filter(f=>!prev.some(r=>r.file.name===f.name && r.file.size===f.size && r.file.lastModified===f.lastModified)).map(file=>({file,product:"",message:""}))]);
        }}/>
        <button className={styles.secondary} onClick={()=>picker.current?.click()}>Elegir videos</button>
        <button className={styles.secondary} disabled={!rows.some(r=>!r.done)} onClick={()=>run(false)}>Analizar y agrupar clips</button>
      </div>
      <datalist id="productos-grabacion">{names.map(n=><option key={n} value={n}/>)}</datalist>
      {[...names,""].map(product=>{
        const group=rows.map((r,i)=>({r,i})).filter(({r})=>r.product.trim()===product);
        if (!group.length) return null;
        return <section className={styles.panel} key={product}><header><strong>{product || "Sin clasificar"}</strong><small>{group.length} {group.length===1?"clip":"clips"}</small></header>
          <label className={styles.label}>Carpeta para todo el grupo
            <input key={product} defaultValue={product} list="productos-grabacion" placeholder="Nombre del producto" disabled={group.every(({r})=>r.done)}
              onKeyDown={e=>{if(e.key==="Enter") e.currentTarget.blur();}}
              onBlur={e=>{const value=e.target.value.trim();if(value && value!==product) setRows(prev=>prev.map(r=>!r.done && r.product.trim()===product?{...r,product:value}:r));}}/></label>
          {group.map(({r,i})=><div className={styles.clip} key={i}><div><strong>{r.file.name}</strong><small aria-live="polite">{r.message || r.analysis}</small></div>
            {!r.done && <details><summary>Cambiar producto</summary><input aria-label={"Producto de "+r.file.name} list="productos-grabacion" defaultValue={r.product} placeholder="Nombre del producto" onKeyDown={e=>{if(e.key==="Enter") e.currentTarget.blur();}} onBlur={e=>patch(i,{product:e.target.value.trim()})}/></details>}
          </div>)}</section>;
      })}
      {!driveConfigured && <small>Conectá Drive para subir los archivos.</small>}
      {rows.length>0 && <div className={styles.actions}><button className={styles.primary} disabled={!ready || !driveConfigured} onClick={()=>run(true)}>Confirmar y subir {ready} {ready===1?"clip":"clips"} a Raw</button>
      {busy && <span role="status">Procesando…</span>}</div>}
    </fieldset>
  </details>;
}
