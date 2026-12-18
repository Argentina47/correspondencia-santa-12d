import { NextResponse } from "next/server";
import type { Timestamp } from "@google-cloud/firestore";
import { getFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getFirestore();
    const snapshot = await db
      .collection("cartas")
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const cartas = snapshot.docs.map((doc) => {
      const data = doc.data() as {
        nombre?: unknown;
        ciudad?: unknown;
        respuesta?: unknown;
        createdAt?: Timestamp | Date | string | null;
      };

      let createdAt: string | null = null;
      if (
        data.createdAt &&
        typeof (data.createdAt as Timestamp).toDate === "function"
      ) {
        createdAt = (data.createdAt as Timestamp).toDate().toISOString();
      } else if (data.createdAt instanceof Date) {
        createdAt = data.createdAt.toISOString();
      } else if (typeof data.createdAt === "string") {
        createdAt = data.createdAt;
      }

      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        createdAt,
      };
    });

    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al obtener cartas recientes de Firestore:", error);
    return NextResponse.json(
      { error: "No pudimos obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
