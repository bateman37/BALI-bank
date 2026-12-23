# Bali Bank 0.9

Una aplicación familiar para convertir tareas en tiempo de pantalla. Se usa desde un solo dispositivo. Cada perfil empieza con 0 Bali Coins (BC) y 1 BC equivale a 1 minuto.

## Publicación en GitHub Pages

1. Crea un repositorio llamado `bali-bank` en [GitHub](https://github.com/new). En GitHub Free elige **Public**. Déjalo vacío al crearlo.
2. En el repositorio vacío, pulsa **uploading an existing file**. Si ya hay archivos, pulsa **Add file → Upload files**.
3. En tu ordenador, abre la carpeta `PARA_GITHUB` del ZIP descomprimido. Selecciona su contenido y arrástralo a GitHub. Confirma con **Commit changes** en `main`.
4. Comprueba que `index.html`, `app.js`, `sw.js` y `manifest.webmanifest` aparecen en el primer nivel del repositorio. Mantén juntos todos los archivos de la aplicación.
5. En **Settings → Pages**, elige **Deploy from a branch**. Selecciona **main** y **/(root)** y pulsa **Save**.
6. Espera a que aparezca **Visit site**. La publicación puede tardar hasta 10 minutos. Usa la dirección HTTPS de la web publicada, normalmente `https://TU-USUARIO.github.io/bali-bank/`.

El sitio y los archivos subidos pueden verse públicamente. El archivo de nombres de esta carpeta contiene una lista vacía. Las copias JSON con movimientos son privadas. Nunca las subas al repositorio.

## Instalación en el teléfono del adulto

- **Android**. Abre la dirección de Pages en Chrome, en una pestaña normal. Pulsa **⋮ → Instalar y crear acceso directo → Instalar**. El texto puede variar. Si el navegador lo permite, también aparecerá **Instalar Bali Bank** en los ajustes de la aplicación.
- **iPhone**. Abre la misma dirección en Safari. Pulsa **Compartir → Añadir a pantalla de inicio**. Activa **Abrir como app web** si aparece y toca **Añadir**.

Abre la aplicación desde el icono con conexión. Configura los tres nombres o apodos en orden de mayor a menor. El tercer perfil tiene las tareas de la pequeña. Si cerraste el formulario, pulsa el engranaje y edita los perfiles. Comprueba en **Ajustes → Aplicación** que aparece **Lista para usar sin conexión**. Después puedes cerrar la aplicación, activar el modo avión y volver a abrirla para probar.

Introduce los movimientos reales desde el icono instalado. Usa el mismo teléfono, navegador, perfil de navegador y dirección. El modo privado o incógnito puede perder los datos. No hay registro de usuario ni sincronización. Cualquier persona que utilice la app en ese dispositivo puede administrar los monederos.

## Primera prueba

1. Pulsa **Ganar** en el tercer monedero y confirma **Vaciar el lavavajillas**. El saldo pasa de 0 a 20 BC.
2. Vuelve a **Ganar**. La tarea queda marcada como completada hoy solo en ese perfil.
3. Pulsa **Gastar → 15 min → Descontar 15 BC**. Quedarán 5 BC.
4. Si solo era una prueba, abre **Historial** y deshaz primero el consumo y después el premio. Los movimientos anulados se conservan para consulta y no cuentan para el saldo ni los gráficos.

## Reglas y controles

- El saldo familiar es la suma informativa de los tres monederos. Cada uno tiene su propio saldo, acumulable sin caducidad. No hay transferencias, penalizaciones, saldo negativo ni un tope diario de gasto.
- Cada tarea se puede cobrar una vez por perfil y día, según el calendario local del dispositivo. Las duraciones de una misma tarea comparten ese límite. Selecciona la duración total. Si te equivocas, anula ese movimiento y registra el correcto.
- Para descontar el uso de pantallas, elige **Gastar** o **Relojes**. Usa una sola opción para cada sesión. La primera admite cantidades rápidas, el saldo completo o un número entero de minutos.
- Los tres relojes pueden funcionar a la vez. Pausa y reanuda cada uno por separado. El coste visible se redondea al minuto iniciado al finalizar la sesión. Por ejemplo, 7 minutos y 10 segundos cuestan 8 BC. El botón **Cancelar sin gastar** descarta un inicio accidental.
- Mientras un reloj está en marcha o en pausa, el saldo muestra el importe previo al cobro. El gasto manual de ese perfil queda desactivado. El límite de la sesión es el saldo al arrancar. Si se gana más durante la sesión, el nuevo premio se conserva al alcanzar ese límite.
- Si se cierra la aplicación o el móvil suspende el navegador, al volver se calcula el tiempo con el reloj del dispositivo. El cargo se limita al saldo inicial. Mantén la fecha y la hora automáticas. La app no bloquea otros dispositivos ni garantiza avisos en segundo plano.
- En **Ajustes → Gestionar tareas** puedes añadir, cambiar y desactivar tareas, asignarlas a perfiles y editar su recompensa. En una tarea sin duraciones, 0 significa que podrás fijar la cantidad al concederla. El historial conserva cada importe original.
- En **Resumen** puedes consultar ganancias, gastos y ahorro neto de los últimos 7 o 30 días, además del saldo al final de cada día. En **Ajustes** puedes cambiar sonidos, animaciones, avatares y nombres.

## Copias de seguridad y cambio de teléfono

1. Abre **Ajustes → Descargar copia**. Conserva el JSON en una ubicación privada, preferiblemente fuera del teléfono. Incluye nombres, avatares, tareas, historial, opciones y sesiones pausadas.
2. En el nuevo teléfono, instala Bali Bank y abre **Ajustes → Restaurar copia**. Elige el JSON, comprueba los tres saldos y confirma. La restauración sustituye los datos locales. Puedes guardar antes una copia del estado actual.
3. Comprueba los saldos y el historial antes de borrar nada en el móvil anterior. Los relojes restaurados quedan en pausa.

Los datos se guardan en IndexedDB bajo la dirección de la aplicación. Borrar datos del navegador, perder el dispositivo o cambiar la URL puede dejarte sin acceso a los movimientos. Haz copias periódicas y antes de actualizar la app.

## Si algo falla

- **Página 404**. Revisa la rama de publicación, la ubicación de `index.html` y el estado de **Actions**. Abre la URL que ofrece **Visit site**.
- **No aparece Instalar**. Comprueba que estás en la web HTTPS de Pages, en Chrome o en Safari y fuera del navegador integrado de otra app. Comprueba el estado de conexión en Ajustes.
- **La aplicación aparece a cero**. Antes de registrar nada, comprueba si estás usando otro navegador, acceso directo o URL. Abre el icono original o restaura tu copia.
- **Actualización**. Conserva el repositorio y la ruta. Actualiza los archivos conjuntamente. Al cambiar recursos de la app, incrementa la revisión de caché en `sw.js`, abre con Internet y vuelve a entrar tras cerrar las pestañas de la versión anterior.

## Información técnica

Aplicación estática sin compilación. Todos los recursos de ejecución se incluyen aquí. El código usa un manifiesto web, un service worker, IndexedDB y rutas relativas. El icono y las ilustraciones son propios. La tipografía Nunito se distribuye con su [licencia OFL](OFL.txt).

[Publicación desde una rama](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Instalación en Chrome](https://support.google.com/chrome/answer/9658361?hl=es&co=GENIE.Platform%3DAndroid) · [Instalación en Safari](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios)
