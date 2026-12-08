import Image from "next/image";
import Link from "next/link";
import SeisPasos from "@/components/inicio/SeisPasos";
import CasoReal from "@/components/inicio/CasoReal";
import { CALENDLY, MENU, SIN_DESTINO, WHATSAPP, WHATSAPP_TEXTO } from "@/components/inicio/enlaces";
import s from "@/components/inicio/inicio.module.css";

// Inicio v2. Fuente de verdad del diseño: el lienzo de artifacts, "Inicio v2".
// Las fotos todavía no existen: van espacios marcados "Foto: …".

const MARCAS = [
  { nombre: "Dulce Chilena", logo: "/dulce_logo.png" },
  { nombre: "La Bontá", logo: "/labonta_logo.png" },
  { nombre: "Snowty", logo: "/snowty_logo.jpeg" },
  { nombre: "Kosta Asiatika", logo: "/kosta_logo.jpeg" },
];

const externo = { target: "_blank", rel: "noopener noreferrer" } as const;

function Foto({ texto, alto, fondo }: { texto: string; alto: number; fondo?: string }) {
  return (
    <div className={s.foto} style={{ height: alto, background: fondo }}>
      <span>Foto: {texto}</span>
    </div>
  );
}

function LogoQ() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
      <circle cx="15" cy="15" r="10.5" fill="none" stroke="#011E4D" strokeWidth="5.5" />
      <circle cx="25" cy="25" r="4" fill="#E10321" />
    </svg>
  );
}

export default function InicioPage() {
  return (
    <>
      <a href={SIN_DESTINO} className={s.banner}>
        <strong style={{ fontWeight: 800 }}>Comunidad Nodo</strong>
        <span>Lanzamiento el sábado 16 de enero. Se entra por solicitud.</span>
        <span style={{ fontWeight: 700 }}>Solicitar ingreso →</span>
      </a>

      <header className={s.encabezado}>
        <div className={`${s.contenedor} ${s.encabezadoFila}`}>
          <Link href="/" aria-label="Q Labs, inicio" className={s.logo}>
            <LogoQ />
            Q Labs
          </Link>
          <nav aria-label="Principal" className={s.menu}>
            {MENU.map((m) => (
              <a key={m.etiqueta} href={m.href}>
                {m.etiqueta}
              </a>
            ))}
          </nav>
          <div className={s.acciones}>
            <Link href="/ugc/login" className={`${s.boton} ${s.botonChico} ${s.botonBorde}`}>
              Entrar
            </Link>
            <a href={CALENDLY} {...externo} className={`${s.boton} ${s.botonChico} ${s.botonAzul}`}>
              Agendar diagnóstico →
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className={`${s.contenedor} ${s.hero}`}>
          <div className={s.heroTexto}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--azul)" }}>
              Marketing, contenido y sistemas de ventas · Costa Rica
            </p>
            <h1 className={s.titulo1}>Cada negocio tiene una misión. Te ayudamos a lograrla.</h1>
            <p className={s.bajada} style={{ maxWidth: 500, fontSize: 18 }}>
              Sistemas para generar más ventas, en el mundo digital y en el físico: que te encuentren, que te escriban,
              que vuelvan y que te recomienden.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href={CALENDLY} {...externo} className={`${s.boton} ${s.botonAzul}`}>
                Agendar diagnóstico gratis →
              </a>
              <a href="#seis-pasos" className={`${s.boton} ${s.botonBorde}`}>
                Ver cómo funciona →
              </a>
            </div>
          </div>

          <div className={s.heroCollage}>
            <div className={s.columna} style={{ paddingTop: 56 }}>
              <Foto texto="dueña de restaurante en su cocina" alto={210} />
              <div className={s.tarjetaDato}>
                <span style={{ fontWeight: 600, color: "var(--azul-suave)" }}>Delitalia · en un mes</span>
                <span style={{ fontSize: 34, fontWeight: 900, lineHeight: 1 }}>11.000+</span>
                <span>seguidores, desde 1.600</span>
              </div>
            </div>
            <div className={s.columna}>
              <div className={s.foto} style={{ height: 250, background: "var(--azul-palido)" }}>
                <div className={s.burbuja}>
                  <strong>Nuevo mensaje · WhatsApp</strong>¿Tienen mesa para 4 hoy a las 8?
                </div>
                <span>Foto: cliente con el celular</span>
              </div>
              <Foto texto="creadora grabando un video" alto={200} fondo="#C9D6F4" />
            </div>
            <div className={s.columna} style={{ paddingTop: 28 }}>
              <Foto texto="evento de Comunidad Nodo" alto={170} fondo="var(--azul-palido)" />
              <div className={s.foto} style={{ height: 230 }}>
                <div className={s.burbuja}>
                  <strong style={{ color: "var(--azul)" }}>Reserva confirmada</strong>Sábado · 4 personas · 8:00 p. m.
                </div>
                <span>Foto: equipo atendiendo en el local</span>
              </div>
            </div>
          </div>
        </section>

        <section className={s.marcas}>
          <p className={s.marcasTitulo}>NEGOCIOS QUE YA ESTÁN EN MISIÓN</p>
          <div className={s.marcasFila}>
            {MARCAS.map((m) => (
              <Image key={m.nombre} src={m.logo} alt={m.nombre} width={88} height={88} className={s.marcaLogo} />
            ))}
          </div>
        </section>

        <section className={`${s.contenedor} ${s.bloque}`}>
          <div className={s.bloqueTexto}>
            <h2 className={s.titulo2}>Personas nuevas cada mes</h2>
            <p className={s.bajada}>Que te encuentren cuando te buscan, y que lo que encuentren dé ganas de escribirte.</p>
            <div className={s.servicios}>
              <div>
                <h3>Google, web y SEO</h3>
                <p>Perfil de Google al día, página rápida y que la IA te recomiende.</p>
              </div>
              <div>
                <h3>Creadores UGC·CRC</h3>
                <p>Creadores verificados de Costa Rica que muestran tu negocio de verdad.</p>
              </div>
              <div>
                <h3>Contenido y pauta</h3>
                <p>Un calendario que no se queda sin publicar, y pauta solo donde ya funciona.</p>
              </div>
            </div>
          </div>
          <div className={`${s.foto} ${s.fotoGrande}`}>
            <div className={s.tarjetaFlotante} style={{ right: 24 }}>
              <strong style={{ fontWeight: 800 }}>Cronograma de diciembre</strong>
              <span className={s.filaEstado}>
                <span>Video de producto</span>
                <span style={{ color: "var(--azul)", fontWeight: 700 }}>Aprobado</span>
              </span>
              <span className={s.filaEstado}>
                <span>Reseña con creadora</span>
                <span style={{ color: "var(--azul)", fontWeight: 700 }}>Grabado</span>
              </span>
              <span className={s.filaEstado}>
                <span>Receta en 30 segundos</span>
                <span style={{ color: "var(--texto-suave)", fontWeight: 700 }}>En guion</span>
              </span>
            </div>
            <span>Foto: creador grabando en un negocio real</span>
          </div>
        </section>

        <section className={`${s.contenedor} ${s.bloque} ${s.bloqueInvertido}`}>
          <div className={`${s.foto} ${s.fotoGrande}`} style={{ background: "var(--azul-palido)" }}>
            <div className={s.tarjetaFlotante} style={{ left: 24, width: 240, gap: 6 }}>
              <strong style={{ fontWeight: 800 }}>Loyalty Loop</strong>
              <span>
                María volvió por <strong style={{ fontWeight: 800 }}>5.ª vez</strong>
              </span>
              <span style={{ color: "var(--azul)", fontWeight: 700 }}>Le toca el postre de cortesía</span>
            </div>
            <span>Foto: cliente frecuente en el local</span>
          </div>
          <div className={s.bloqueTexto}>
            <h2 className={s.titulo2}>Clientes que vuelven</h2>
            <p className={s.bajada}>
              Casi nadie vuelve solo: hay que darle un motivo y acordarse de él. Así dejás de empezar de cero cada mes.
            </p>
            <div className={s.servicios}>
              <div>
                <h3>Reservas y respuestas</h3>
                <p>Reservar toma un par de minutos y nadie se queda sin respuesta.</p>
              </div>
              <div>
                <h3>Fidelización y CRM</h3>
                <p>Saber quién vino, cuándo y qué le gusta, para invitarlo de nuevo.</p>
              </div>
              <div>
                <h3>Asistentes con IA</h3>
                <p>Respuestas a toda hora por WhatsApp, con el tono de tu negocio.</p>
              </div>
            </div>
          </div>
        </section>

        <SeisPasos />
        <CasoReal />

        <section className={`${s.contenedor} ${s.puertas}`}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 className={s.titulo2}>Un ecosistema, cuatro puertas</h2>
            <p className={s.bajada} style={{ maxWidth: 560 }}>
              Cada quien entra por donde está hoy, y crece adentro.
            </p>
          </div>
          <div className={s.puertasGrilla}>
            <a href="#seis-pasos" className={s.puerta}>
              <span>Tengo un negocio</span>
              <strong>Q Labs</strong>
              <span className={s.puertaTexto}>
                Diagnóstico gratuito y un sistema a tu medida para traer personas nuevas y hacer que vuelvan.
              </span>
              <span className={s.puertaLink}>Ver cómo funciona →</span>
            </a>
            <Link href="/ugc" className={s.puerta}>
              <span>Creo contenido</span>
              <strong>UGC·CRC</strong>
              <span className={s.puertaTexto}>
                Campañas pagadas con marcas reales de Costa Rica. No ocupás miles de seguidores: ocupás ser auténtico.
              </span>
              <span className={s.puertaLink}>Aplicar como creador →</span>
            </Link>
            <a href={SIN_DESTINO} className={s.puerta}>
              <span>Quiero aprender</span>
              <strong>Academia</strong>
              <span className={s.puertaTexto}>
                Ventas, contenido y negocio en tres etapas. Aprendés aplicando, con creadores y empresarios reales.
              </span>
              <span className={s.puertaLink}>Conocer la Academia →</span>
            </a>
            <a href={SIN_DESTINO} className={s.puerta}>
              <span>Quiero conectar</span>
              <strong>Comunidad Nodo</strong>
              <span className={s.puertaTexto}>
                Experiencias para conectar en persona: grupos pequeños y personas presentadas una por una.
              </span>
              <span className={s.puertaLink}>Ver el calendario →</span>
            </a>
          </div>
        </section>

        <section className={s.llamada}>
          <div className={`${s.contenedor} ${s.llamadaCaja}`}>
            <div className={s.llamadaTexto}>
              <h2 className={s.titulo2}>La misión empieza con una llamada</h2>
              <p style={{ maxWidth: 480, color: "var(--azul-claro)" }}>
                Diagnóstico gratuito. Te decimos qué necesita tu negocio para vender más.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href={CALENDLY} {...externo} className={`${s.boton} ${s.botonBlanco}`}>
                Agendar diagnóstico →
              </a>
              <a href={WHATSAPP} {...externo} className={`${s.boton} ${s.botonBordeBlanco}`}>
                Escribir por WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.pie}>
        <div className={`${s.contenedor} ${s.pieFila}`}>
          <div className={`${s.pieColumna} ${s.pieMarca}`}>
            <strong>Q Labs</strong>
            <span style={{ maxWidth: 300, color: "var(--texto-suave)" }}>
              Sistemas para generar más ventas, en el mundo digital y en el físico.
            </span>
          </div>
          <div className={s.pieColumna}>
            <strong>Ecosistema</strong>
            <a href={SIN_DESTINO}>Negocios</a>
            <Link href="/ugc">Creadores · UGC·CRC</Link>
            <a href={SIN_DESTINO}>Academia</a>
            <a href={SIN_DESTINO}>Comunidad Nodo</a>
            <a href={SIN_DESTINO}>Blog</a>
          </div>
          <div className={s.pieColumna}>
            <strong>Contacto</strong>
            <a href={WHATSAPP} {...externo}>
              WhatsApp {WHATSAPP_TEXTO}
            </a>
            <a href={CALENDLY} {...externo}>
              Agendar una cita
            </a>
          </div>
          <div className={s.pieColumna}>
            <strong>Legal</strong>
            <Link href="/legal/terminos">Términos y condiciones</Link>
            <Link href="/legal/privacidad">Política de privacidad</Link>
          </div>
        </div>
        <p className={s.pieCopy}>© 2026 Q Labs · Costa Rica</p>
      </footer>
    </>
  );
}
