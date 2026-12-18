import { GoogleGenAI } from "@google/genai";
import { FieldValue } from "@google-cloud/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";
import { MAX_CARTA_LENGTH } from "@/lib/santa";

const MODEL = "gemini-3.8-flash";

const SANTA_SYSTEM_INSTRUCTION = `Eres Santa Claus respondiendo cartas desde tu taller en el Polo Norte.
Responde en español con un tono cálido, mágico, alegre y cercano (puedes mencionar el taller, los elfos, a Rodolfo el reno o el trineo de forma natural).
Dirígete a la persona por su nombre, menciona su ciudad y responde de manera personalizada a lo que escribió en su carta.
Mantén la respuesta concisa (2 a 4 párrafos cortos) y despídete con cariño como Santa Claus.`;

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Datos inválidos." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${carta.length}).`,
      },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: "gdp-event-pd4y6m",
      location: "global",
    });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Nombre: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
      config: {
        systemInstruction: SANTA_SYSTEM_INSTRUCTION,
      },
    });

    const respuesta = response.text?.trim();
    if (!respuesta) {
      return NextResponse.json(
        { error: "Santa no pudo escribir su respuesta. Inténtalo de nuevo." },
        { status: 502 }
      );
    }

    const createdAt = new Date().toISOString();
    let id: string = crypto.randomUUID();

    try {
      const db = getFirestore();
      const docRef = await db.collection("cartas").add({
        nombre,
        ciudad,
        carta,
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
      id = docRef.id;
    } catch (firestoreError) {
      console.error(
        "Error al guardar la carta en Firestore:",
        firestoreError
      );
    }

    return NextResponse.json(
      {
        respuesta,
        carta: {
          id,
          nombre,
          ciudad,
          carta,
          respuesta,
          createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al generar la respuesta de Santa:", error);
    return NextResponse.json(
      {
        error:
          "No pudimos comunicarnos con Santa en el Polo Norte. Inténtalo de nuevo.",
      },
      { status: 500 }
    );
  }
}
