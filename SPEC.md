# Especificación — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña donde cualquier persona puede escribir su carta a Santa Claus indicando su nombre, ciudad y mensaje, y recibir de inmediato una postal personalizada desde el Polo Norte. Además, permite consultar las cartas enviadas recientemente desde un buzón compartido.

---

## 2. Stack técnico

- **Framework**: Next.js `^15.1.6` (App Router, `output: "standalone"`)
- **Lenguaje**: TypeScript `^5.7.3` (modo estricto)
- **UI y Estilos**: React `^19.0.0`, Tailwind CSS `^3.4.17`, PostCSS, Autoprefixer
- **IA Generativa**: `@google/genai` (`^3.11.1`, modelo `gemini-3.8-flash` en `POST /api/carta`)
- **Base de datos**: `@google-cloud/firestore` (`^9.4.1`) mediante Application Default Credentials (ADC)
- **Runtime / Contenedor**: Node.js 22 (`node:22-alpine` en `Dockerfile`), puerto `8080`, host `0.0.0.0`
- **Despliegue objetivo**: Google Cloud Run (con Cloud Build y Artifact Registry)

---

## 3. Funcionalidades

### Formulario de envío (`src/app/page.tsx`)
- Panel izquierdo responsivo con 3 campos obligatorios:
  - **Tu nombre** (`nombre`)
  - **Tu ciudad** (`ciudad`)
  - **Tu carta para Santa** (`carta`, límite de `500` caracteres con contador en tiempo real)
- **Chips de sugerencias rápidas**: botones que permiten rellenar o complementar el texto de la carta con un clic.
- Validación en cliente y en servidor (`POST /api/carta`) para evitar campos vacíos o mensajes que superen los `500` caracteres.
- Botón **"Enviar carta al Polo Norte"** con estado de envío deshabilitado mientras se procesa la solicitud.

### Postal de Santa (`src/app/page.tsx`, `src/app/api/carta/route.ts`)
- Pestaña **"Postal de Santa"** en el panel derecho.
- Durante la petición `POST /api/carta`, muestra el estado de carga `"Los elfos están entregando tu carta..."`.
- Al recibir la respuesta, renderiza una tarjeta con estética de postal navideña viva: borde tricolor `.postal-borde`, filete y detalles en dorado cálido, sello postal del Polo Norte, destinatario, ciudad y respuesta personalizada de Santa.
- El bloque **"Tu carta enviada"** se muestra únicamente cuando existe `postalActual.carta`.

### Cartas recientes (`src/app/page.tsx`, `src/app/api/cartas/route.ts`)
- Pestaña **"Cartas recientes"** con contador de cartas almacenadas.
- Consulta `GET /api/cartas` al cargar la página y al abrir la pestaña, y se actualiza automáticamente al enviar una nueva carta.
- Muestra remitente, ciudad, fecha/hora y extracto de respuesta de cada carta, con un botón **"Ver postal de respuesta →"** para abrir su postal en la pestaña principal.

---

## 4. Diseño visual y paleta navideña

La interfaz utiliza una **paleta navideña viva** pensada para ofrecer una estética festiva y lectura cómoda tanto en móvil como en escritorio, cumpliendo contraste **WCAG AA** en formularios y textos:

- **Rojo navideño saturado (`carmesi`)**: `#C81E2B` (principal), `#99121D` (oscuro para encabezados y estados activos), `#E12D39` (claro para acentos y bordes).
- **Verde pino / esmeralda intenso (`pino`)**: `#0F6B46` (principal), `#094A30` (oscuro para títulos y chips), `#168A5B` (claro para acentos y bordes).
- **Dorado cálido (`dorado`)**: `#D49B1A` (principal para marcos y sellos), `#9A6B06` (oscuro accesible para etiquetas), `#F3C85A` (claro para brillos y filetes) y `#FEF7E2` (tinte suave).
- **Fondos claros / crema de alto contraste**: `#FFFBF4` (`crema`), `#F6ECDA` (`pergamino`) y tarjetas `#FFFDF9` con texto principal `#1D1714` y secundario `#4B3D35`.

---

## 5. Estructura de archivos

```text
correspondencia_santa/
├── .dockerignore              # Excluye node_modules, .next, .git, .env* y archivos de config de contenedor
├── .gcloudignore              # Excluye node_modules, .next, .git, .gitignore y .env* al desplegar con gcloud
├── .gitignore                 # Reglas estándar de Next.js + exclusión de .env*
├── Dockerfile                 # Build multi-etapa (deps, builder, runner) escuchando en 0.0.0.0:8080
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs         # Configuración de PostCSS para Tailwind
├── SPEC.md                    # Especificación técnica y funcional del proyecto
├── tailwind.config.ts         # Paleta navideña viva (crema, pergamino, carmesi, pino, dorado)
├── tsconfig.json              # Configuración de TypeScript con alias @/* -> ./src/*
└── src/
    ├── lib/
    │   ├── firestore.ts       # Cliente singleton de Firestore con ADC
    │   └── santa.ts           # Tipos, constantes (MAX_CARTA_LENGTH) y utilidades de respaldo
    └── app/
        ├── globals.css        # Directivas Tailwind, tipografía festiva y clase .postal-borde
        ├── layout.tsx         # Layout raíz en español (lang="es") y metadatos
        ├── page.tsx           # Interfaz principal en dos paneles (formulario + buzón con pestañas)
        └── api/
            ├── carta/
            │   └── route.ts   # Endpoint POST /api/carta (Gemini + guardado en Firestore)
            └── cartas/
                └── route.ts   # Endpoint GET /api/cartas (últimas 20 cartas desde Firestore)
```

---

## 6. Cómo correr en local

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible en `http://localhost:3000`.

3. **Probar build de producción en local**:
   ```bash
   npm run build
   npm run start
   ```

---

## 7. Cómo desplegar en Cloud Run

### Requisitos previos
- Tener instalado y autenticado Google Cloud CLI (`gcloud auth login`).
- Tener un proyecto de Google Cloud seleccionado (`gcloud config set project TU_PROJECT_ID`) con facturación habilitada.
- Habilitar las APIs necesarias:
  ```bash
  gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
  ```

### Despliegue desde el código fuente
Desde la raíz del proyecto (`d:\correspondencia_santa`):
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```
Cloud Build construirá la imagen usando el `Dockerfile` multi-etapa (que compila Next.js en modo `standalone` y expone el puerto `8080` en `0.0.0.0`) y la desplegará en Cloud Run.

---

## 8. Decisiones tomadas

- **Generación de respuestas con Gemini (`@google/genai`)**: El endpoint `POST /api/carta` utiliza `gemini-3.8-flash` con instrucciones de sistema para responder en español de forma cálida y personalizada según nombre, ciudad y contenido de la carta.
- **Persistencia en Cloud Firestore**: Las cartas y sus respuestas se almacenan en la colección `cartas` mediante `src/lib/firestore.ts` (ADC), y `GET /api/cartas` consulta las 20 más recientes ordenadas por `createdAt` descendente.
- **Tipografías del sistema**: Se utilizan pilas de fuentes nativas (`Georgia`/`serif` para títulos festivos y fuentes sans-serif del sistema para el cuerpo) en lugar de `next/font/google` para evitar fallos de compilación en entornos sin acceso a internet durante el `docker build`.
- **Salida `standalone` y usuario no-root en Docker**: Se configuró `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa ejecutado con el usuario `nextjs` para reducir el tamaño final de la imagen y mejorar la seguridad en producción.
