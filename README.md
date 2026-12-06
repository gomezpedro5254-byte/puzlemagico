# PuzleMágico

PWA offline-first con 7 minijuegos a partir de fotos (React + Vite + Tailwind + Framer Motion + Three.js).

```powershell
npm install
npm run dev        # desarrollo
npm run build      # genera dist/ con service worker (100% offline)
npm run preview    # prueba la build instalable
```

- Fotos: se recortan a 1:1 y se guardan solo en este dispositivo (IndexedDB).
- Ajustes para adultos: mantener presionado 2 segundos el candado (arriba a la izquierda en el inicio).
- Para instalar en tablet/celular, servir `dist/` por HTTPS (o `localhost`) y usar "Agregar a pantalla de inicio".
