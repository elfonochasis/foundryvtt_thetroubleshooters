# Traducir

Todo el texto de la interfaz está en `lang/es.json`.

1. Copia `lang/es.json` a `lang/<idioma>.json` y traduce los valores, sin tocar las claves ni lo que va entre llaves (`{n}`).
2. En `system.json`, cambia la ruta del idioma o añade el tuyo en `languages`.
3. Los compendios se generan desde `tools/contenido/`; sus textos son resúmenes propios y se traducen ahí.

El inglés está declarado y apunta al archivo español hasta que haya traducción. Si haces una, mándala con un *pull request*.
