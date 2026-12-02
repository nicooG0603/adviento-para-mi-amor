# Para mi Amor ✨🎄 — Calendario de Adviento (PWA para iPhone 11)

Calendario de adviento web romántico, 100% responsivo para **iPhone 11** (`414×896 px`), instalable como aplicación en la pantalla de inicio de iOS y alojable **totalmente gratis** (sin servidores ni bases de datos pagas).

---

## Cómo personalizarlo en 2 minutos

Todo el contenido personalizable está en un único archivo: **`data/calendar.js`**.

1. Abre `data/calendar.js` y cambia:
   - `fromName`: tu nombre o apodo (ej. `"Nico"` o `"Tu persona favorita"`).
   - `toName`: el nombre o apodo de tu novia.
   - `totalDays`: `24` (hasta Nochebuena) o `25` (incluye bono especial de Navidad).
   - `whatsappNumber`: (opcional) tu número con código de país sin `+` ni espacios (ej. `"5491112345678"`). Así, cuando ella canjee un cupón, el botón **"Avisarle por WhatsApp"** abre directo tu chat con el mensaje listo.
   - `pin`: (opcional) si pones una fecha como `"1402"`, pedirá esa clave secreta antes de abrir el sobre. Si lo dejas vacío `""`, entra directo.
2. **Para agregar sus fotos reales:**
   - Copia tus fotos dentro de la carpeta `assets/photos/` (por ejemplo: `dia6.jpg`, `dia15.jpg`, `dia23.jpg`).
   - En `data/calendar.js`, busca los días de tipo `"photo"` y pon `image: "./assets/photos/dia6.jpg"`.
3. **Para cambiar canciones, cartas, cupones o notitas del Frasco de Amor:**
   - Edita los textos directamente en `CALENDAR_DAYS` y `LOVE_JAR_NOTES` dentro de `data/calendar.js`.

---

## Cómo probar los 24 días antes de enviárselo

Por defecto, cada casilla se desbloquea en su fecha real de **diciembre de 2026** (hora del celular).

Para probar tú mismo **todas las sorpresas sin esperar**, agrega `?preview=1` al final de la URL:
- En local: `http://localhost:8080/?preview=1`
- Publicada: `https://tu-enlace.github.io/amor/?preview=1`

Cuando le envíes el enlace a tu novia, **envíaselo SIN `?preview=1`** para que se abra una sorpresa por día.

---

## Cómo publicarlo 100% GRATIS con HTTPS

> Importante: iOS exige `https://` para instalar la página como App en el iPhone 11. Ambas opciones siguientes son **gratis de por vida** e incluyen HTTPS automático.

### Opción A: Netlify Drop (la más rápida — 30 segundos, sin comandos)
1. Crea una cuenta gratuita en [app.netlify.com](https://app.netlify.com/).
2. En el panel principal, busca la zona de **arrastrar carpeta** (*Deploy manually* / *Drop*).
3. Arrastra la carpeta completa `amor` dentro de esa zona.
4. En segundos te dará un enlace `https://tu-regalo.netlify.app` (puedes cambiarle el nombre en *Site configuration -> Change site name*).

### Opción B: GitHub Pages (100% gratis para siempre)
1. Crea un repositorio nuevo en [github.com](https://github.com) (por ejemplo, `para-mi-amor`).
2. Sube todos los archivos de esta carpeta (`index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `data/`, `icons/`, `assets/`).
3. Entra a **Settings -> Pages -> Build and deployment -> Source: Deploy from a branch -> `main` / `(root)`** y guarda.
4. En 1 minuto tu calendario quedará online en `https://tu-usuario.github.io/para-mi-amor/`.

---

## Cómo instalarlo como App en el iPhone 11 de tu novia

1. Envíale el enlace `https://...` por WhatsApp.
2. Pídele que lo abra **en Safari** (si se abre dentro de WhatsApp, debe tocar el ícono de **Safari** abajo a la derecha).
3. En Safari, toca el botón **Compartir** (el cuadrado con la flecha hacia arriba ↑ en la barra inferior).
4. Baja un poco y toca **“Agregar a inicio”** (*Add to Home Screen*).
5. Toca **“Agregar”** arriba a la derecha.

¡Listo! Le aparecerá el ícono del sobre con sello de lacre en su pantalla de inicio y, al abrirlo, funcionará en **pantalla completa como una app real** (incluso sin internet).
