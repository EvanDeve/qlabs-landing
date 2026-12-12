# Prueba local de grabaciones

Desde esta carpeta, ejecutá `npm run dev` y abrí la dirección que indica Next. Iniciá sesión con una cuenta del equipo. En **Cronogramas → cliente → mes → Organizar grabación con McLovin** podés seleccionar varios clips y revisar las propuestas antes de subirlos.

Para analizar, configurá `GEMINI_API_KEY` en `.env.development.local`. Para subir, habilitá Google Drive API y configurá en ese archivo `QOS_DRIVE_CLIENT_ID`, `QOS_DRIVE_CLIENT_SECRET` y `QOS_DRIVE_REFRESH_TOKEN` de la cuenta autorizada por la agencia. El token necesita permiso para leer y escribir en las carpetas existentes (scope https://www.googleapis.com/auth/drive). Reiniciá Next después de cambiar la configuración. Mantené estas credenciales en el servidor.

La ruta estándar de la agencia es `Cliente / Mes Año / Raw / Producto / archivo original`. Por ejemplo, `Dulce Chilena / Octubre 2027 / Raw / Torta chilena / clip1.mp4`. La ficha de cada cliente debe apuntar a su carpeta principal. Al crear el cronograma se prepara el mes con Raw cuando Drive está configurado. Si falla ese paso o el cronograma ya existía, la primera carga vuelve a prepararlo.

Para material histórico que ya tenga otra estructura, elegí la carpeta mensual existente en el organizador. Esa elección vale para el lote actual. La revisión permite cambiar el producto de un clip o renombrar todo un grupo. Gemini compara seis fotogramas por clip con referencias visuales del lote; conviene revisar productos parecidos antes de confirmar. Los archivos se suben en bloques a través de QLabs.
