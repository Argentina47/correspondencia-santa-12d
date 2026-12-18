# La Correspondencia de Santa

Aplicación web navideña donde cualquier persona puede escribir su carta a Santa Claus indicando su nombre, ciudad y mensaje, recibir de inmediato una postal personalizada generada con Gemini desde el Polo Norte y consultar las cartas recientes en un buzón compartido.

- **URL en producción**: https://correspondencia-santa-843355208636.us-central1.run.app

---

## Stack técnico

- **Framework**: Next.js `^15.1.6` (App Router, `output: "standalone"`)
- **Lenguaje**: TypeScript `^5.7.3`
- **UI y Estilos**: React `^19.0.0`, Tailwind CSS `^3.4.17`
- **IA Generativa**: `@google/genai` (`^3.11.1`, modelo `gemini-3.8-flash` en `POST /api/carta`)
- **Base de datos**: Cloud Firestore (`@google-cloud/firestore` `^9.4.1`) con Application Default Credentials (ADC)
- **Despliegue**: Docker (`node:22-alpine`, puerto `8080`) en Google Cloud Run (`us-central1`)

---

## Base de datos (Cloud Firestore)

- **Modo**: Cloud Firestore en modo **Native**
- **Colección**: `cartas`
- **Autenticación**: Application Default Credentials (ADC) configurada en `src/lib/firestore.ts`.
- **Operaciones**:
  - `POST /api/carta`: valida los campos (`nombre`, `ciudad`, `carta` de hasta `500` caracteres), genera la respuesta con Gemini y guarda el documento en la colección `cartas`.
  - `GET /api/cartas`: obtiene las 20 cartas más recientes ordenadas por `createdAt` descendente.

---

## Instrucción de sistema (`SANTA_SYSTEM_INSTRUCTION`)

Definida en `src/app/api/carta/route.ts`:

```text
Eres Santa Claus respondiendo cartas desde tu taller en el Polo Norte.
Responde en español con un tono cálido, mágico, alegre y cercano (puedes mencionar el taller, los elfos, a Rodolfo el reno o el trineo de forma natural).
Dirígete a la persona por su nombre, menciona su ciudad y responde de manera personalizada a lo que escribió en su carta.
Mantén la respuesta concisa (2 a 4 párrafos cortos) y despídete con cariño como Santa Claus.
```

---

## Ejecución en local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Ejecutar en modo desarrollo:
   ```bash
   npm run dev
   ```
   Disponible en `http://localhost:3000`.

3. Compilar y ejecutar en modo producción:
   ```bash
   npm run build
   npm run start
   ```

---

## Despliegue en Google Cloud Run

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

Para más detalles funcionales y de diseño, consulta [SPEC.md](./SPEC.md).
