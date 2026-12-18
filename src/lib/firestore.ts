import { Firestore } from "@google-cloud/firestore";

const globalForFirestore = globalThis as typeof globalThis & {
  __firestore?: Firestore;
};

/**
 * Devuelve una instancia única de Firestore configurada mediante
 * Application Default Credentials (ADC). Uso exclusivo en el servidor.
 */
export function getFirestore(): Firestore {
  if (!globalForFirestore.__firestore) {
    globalForFirestore.__firestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-pd4y6m",
    });
  }
  return globalForFirestore.__firestore;
}