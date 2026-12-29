# FonoAventura Kids

App Android de conciencia fonológica (WebView + HTML local). Funciona sin internet.

## Micrófono
Pide el permiso al abrir y de nuevo al grabar si falta. Si se denegó para siempre, ofrece abrir los ajustes.

## Compilar el APK
- **GitHub:** pestaña Actions > "Compilar APK" > descargar el artefacto `FonoAventuraKids-apk`.
- **Android Studio:** abrir la carpeta y ejecutar.

Requiere Android 10 o superior. Para la voz, el dispositivo necesita un motor de texto a voz en español.

## Editar la app
Todo está en `app/src/main/assets/index.html`. Los estilos de `tailwind.css` están precompilados:
si agregas clases nuevas, regenera el archivo:

    npx tailwindcss@3.4.17 -i entrada.css --content app/src/main/assets/index.html -o app/src/main/assets/tailwind.css --minify

(`entrada.css` contiene las tres líneas `@tailwind base; @tailwind components; @tailwind utilities;`)
