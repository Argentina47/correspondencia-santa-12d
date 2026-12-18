"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { NieveSutil } from "@/components/NieveSutil";

interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
  carta?: string;
}

const MAX_CARTA = 500;

const SUGERENCIAS_RAPIDAS = [
  "Deseo mucha salud, paz y alegría para toda mi familia esta Navidad.",
  "Este año me esforcé mucho y quiero agradecerte por toda la magia.",
  "Dile a Rodolfo y a los elfos que les dejaremos galletas y zanahorias.",
  "Me gustaría recibir un libro de aventuras para leer en las noches de invierno.",
  "Quiero pedir un abrazo enorme para mis abuelos y amigos cercanos.",
  "Prometo compartir mis juguetes y ayudar en casa durante todo el año.",
  "Ojalá nieve suave en Nochebuena para ver brillar las luces del árbol.",
];

type TabActiva = "postal" | "recientes";

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<CartaReciente | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [copiado, setCopiado] = useState(false);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaReciente[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial; se reintenta al enviar o abrir la pestaña
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  useEffect(() => {
    setCopiado(false);
  }, [postalActual?.id]);

  useEffect(() => {
    if (!copiado) return;
    const timer = window.setTimeout(() => setCopiado(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copiado]);

  async function copiarPostal() {
    if (!postalActual?.respuesta) return;
    try {
      await navigator.clipboard.writeText(postalActual.respuesta);
      setCopiado(true);
    } catch {
      setError("No se pudo copiar la postal al portapapeles.");
    }
  }

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((actual) => {
      const limpio = actual.trim();
      if (!limpio) return texto.slice(0, MAX_CARTA);
      const combinado = `${limpio} ${texto}`;
      return combinado.slice(0, MAX_CARTA);
    });
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA) {
      setError(`Tu carta no puede superar los ${MAX_CARTA} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaReciente;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      const postalRecibida: CartaReciente = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: data.respuesta,
        createdAt: new Date().toISOString(),
      };

      setPostalActual(postalRecibida);
      setCartasRecientes((prev) => [postalRecibida, ...prev].slice(0, 20));
      setCarta("");
    } catch {
      setError(
        "Hubo un problema de conexión con el Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,_#fffdf9_0%,_#fff6e6_55%,_#f6ecda_100%)] text-[#1d1714]">
      <NieveSutil />
      {/* Barra superior decorativa */}
      <div
        className="h-2.5 w-full border-b border-dorado/60 postal-borde"
        aria-hidden="true"
      />

      <header className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-dorado bg-dorado-soft px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-pino-dark shadow-sm">
            <span className="text-dorado-dark" aria-hidden="true">
              ✦
            </span>{" "}
            Servicio Postal del Polo Norte
          </span>
          <h1 className="font-festive mt-4 text-3xl font-bold tracking-tight text-carmesi-dark sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#4b3d35] sm:text-lg">
            Escribe tu carta con ilusión y envíala directo al taller navideño.
            Santa y sus elfos te responderán con una postal especial.
          </p>
          <div
            aria-live="polite"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-pino/30 bg-[#fffdf9] px-4 py-1.5 text-sm font-semibold text-pino-dark shadow-sm"
          >
            <span aria-hidden="true">📬</span>
            {cargandoRecientes ? (
              <span>Sincronizando cartas recibidas...</span>
            ) : (
              <span>
                Cartas recibidas:{" "}
                <strong className="font-bold text-carmesi-dark">
                  {cartasRecientes.length}
                </strong>
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border-2 border-pino/25 bg-[#fffdf9] p-6 shadow-lg shadow-pino/5 sm:p-8 lg:col-span-5"
          >
            <div className="mb-6 flex items-center justify-between border-b border-dorado/35 pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-festive text-xl font-bold text-pino-dark sm:text-2xl"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-1 text-sm text-[#4b3d35]">
                  Completa tus datos para que Santa sepa dónde encontrarte.
                </p>
              </div>
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-carmesi text-xl text-white shadow-sm ring-2 ring-dorado/50"
                aria-hidden="true"
              >
                ✉️
              </span>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#1d1714]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Sofía Martínez"
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#c9b59c] bg-crema px-4 py-2.5 text-base text-[#1d1714] placeholder:text-[#736156] focus:border-pino focus:bg-white focus:outline-none focus:ring-2 focus:ring-pino/25"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#1d1714]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Buenos Aires, Madrid, Bogotá..."
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#c9b59c] bg-crema px-4 py-2.5 text-base text-[#1d1714] placeholder:text-[#736156] focus:border-pino focus:bg-white focus:outline-none focus:ring-2 focus:ring-pino/25"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#1d1714]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${
                      carta.length >= MAX_CARTA
                        ? "text-carmesi-dark font-semibold"
                        : "text-[#57473e]"
                    }`}
                  >
                    {carta.length}/{MAX_CARTA}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value.slice(0, MAX_CARTA));
                    if (error) setError(null);
                  }}
                  placeholder="Querido Santa, este año..."
                  maxLength={MAX_CARTA}
                  required
                  className="w-full resize-y rounded-xl border border-[#c9b59c] bg-crema px-4 py-3 text-base leading-relaxed text-[#1d1714] placeholder:text-[#736156] focus:border-pino focus:bg-white focus:outline-none focus:ring-2 focus:ring-pino/25"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-pino-dark">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-pino/35 bg-pino/10 px-3 py-1.5 text-left text-xs font-semibold text-pino-dark transition hover:border-pino hover:bg-pino hover:text-white focus:outline-none focus:ring-2 focus:ring-pino/40"
                    >
                      + {sugerencia.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-carmesi/40 bg-carmesi/10 px-4 py-3 text-sm font-medium text-carmesi-dark"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dorado-light/40 bg-carmesi px-5 py-3.5 text-base font-semibold text-white shadow-md shadow-carmesi/20 transition hover:bg-carmesi-dark focus:outline-none focus:ring-2 focus:ring-carmesi focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {enviando ? (
                  <>
                    <span
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                      aria-hidden="true"
                    />
                    Enviando al Polo Norte...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛷</span>
                    Enviar carta al Polo Norte
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="rounded-2xl border-2 border-carmesi/20 bg-[#fffdf9] shadow-lg shadow-carmesi/5 lg:col-span-7"
          >
            {/* Pestañas */}
            <div
              role="tablist"
              aria-label="Vistas del buzón"
              className="flex border-b border-dorado/35 px-4 pt-3 sm:px-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tabActiva === "postal"}
                onClick={() => setTabActiva("postal")}
                className={`relative px-4 py-3 text-sm font-semibold transition sm:text-base ${
                  tabActiva === "postal"
                    ? "text-carmesi-dark"
                    : "text-[#4b3d35] hover:text-pino-dark"
                }`}
              >
                Postal de Santa
                {tabActiva === "postal" && (
                  <span className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-carmesi" />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tabActiva === "recientes"}
                onClick={() => {
                  setTabActiva("recientes");
                  void cargarCartasRecientes();
                }}
                className={`relative flex items-center gap-2 px-4 py-3 text-sm font-semibold transition sm:text-base ${
                  tabActiva === "recientes"
                    ? "text-carmesi-dark"
                    : "text-[#4b3d35] hover:text-pino-dark"
                }`}
              >
                Cartas recientes
                {cartasRecientes.length > 0 && (
                  <span className="rounded-full bg-pino px-2 py-0.5 text-xs font-bold text-white">
                    {cartasRecientes.length}
                  </span>
                )}
                {tabActiva === "recientes" && (
                  <span className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-carmesi" />
                )}
              </button>
            </div>

            {/* Contenido de pestañas */}
            <div className="p-6 sm:p-8">
              {tabActiva === "postal" ? (
                enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-dorado bg-dorado-soft/60 p-8 text-center">
                    <div className="mb-4 text-4xl animate-bounce" aria-hidden="true">
                      🧝‍♂️📬
                    </div>
                    <p className="font-festive text-xl font-semibold text-pino-dark">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#4b3d35]">
                      Nuestro trineo expreso cruza los cielos nevados hacia el
                      escritorio de Santa.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postal-sello rounded-sm p-3 shadow-md sm:p-3.5">
                    <div className="rounded-lg border-2 border-dorado/75 bg-[#fffdf9] p-5 sm:p-8">
                      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-dorado/30 pb-5">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pino-dark">
                            <span className="text-dorado-dark" aria-hidden="true">
                              ★
                            </span>{" "}
                            Correo Oficial del Polo Norte
                          </p>
                          <h3 className="font-festive mt-1.5 text-2xl font-bold leading-tight tracking-tight text-carmesi-dark sm:text-3xl">
                            Postal para {postalActual.nombre}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#4b3d35]">
                            <span className="font-semibold">
                              Destino: {postalActual.ciudad}
                            </span>
                            {postalActual.createdAt && (
                              <>
                                <span
                                  className="text-dorado-dark"
                                  aria-hidden="true"
                                >
                                  •
                                </span>
                                <time
                                  dateTime={postalActual.createdAt}
                                  className="text-xs font-medium text-[#57473e]"
                                >
                                  {new Date(
                                    postalActual.createdAt
                                  ).toLocaleDateString("es-ES", {
                                    day: "2-digit",
                                    month: "long",
                                  })}
                                </time>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Sello postal */}
                        <div className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-md border-2 border-dashed border-dorado bg-dorado-soft p-2 text-center shadow-sm ring-1 ring-carmesi/25">
                          <span
                            className="pointer-events-none absolute -left-3 -top-2 h-9 w-9 rounded-full border border-carmesi/30"
                            aria-hidden="true"
                          />
                          <span className="text-xl leading-none" aria-hidden="true">
                            🎅
                          </span>
                          <span className="mt-1.5 text-[10px] font-bold uppercase leading-tight tracking-wider text-carmesi-dark">
                            Polo Norte
                            <br />
                            25 DIC
                          </span>
                        </div>
                      </header>

                      <div className="mt-6 max-w-prose whitespace-pre-line text-base leading-7 text-[#1d1714] sm:text-[1.0625rem]">
                        {postalActual.respuesta}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => void copiarPostal()}
                          aria-live="polite"
                          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                            copiado
                              ? "border-pino bg-pino text-white focus:ring-pino"
                              : "border-dorado bg-dorado-soft text-pino-dark hover:border-pino hover:bg-pino hover:text-white focus:ring-pino/40"
                          }`}
                        >
                          <span aria-hidden="true">
                            {copiado ? "✓" : "📋"}
                          </span>
                          {copiado ? "¡Postal copiada!" : "Copiar postal"}
                        </button>
                      </div>

                      {postalActual.carta && (
                        <aside
                          aria-label="Tu carta enviada"
                          className="mt-7 rounded-xl border border-pino/25 border-l-4 border-l-pino/60 bg-crema p-4"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wider text-pino-dark">
                            Tu carta enviada
                          </p>
                          <p className="mt-1.5 text-sm italic leading-relaxed text-[#3b2f29]">
                            &ldquo;{postalActual.carta}&rdquo;
                          </p>
                        </aside>
                      )}
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-pino/30 bg-crema p-8 text-center">
                    <div className="mb-3 text-4xl" aria-hidden="true">
                      🎄
                    </div>
                    <h3 className="font-festive text-xl font-bold text-pino-dark">
                      Tu buzón está listo
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4b3d35]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="text-carmesi-dark">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </strong>{" "}
                      para recibir aquí la postal personalizada de Santa Claus.
                    </p>
                  </div>
                )
              ) : cargandoRecientes ? (
                <div className="flex min-h-[300px] items-center justify-center text-sm font-medium text-[#4b3d35]">
                  Revisando el saco de correspondencia...
                </div>
              ) : cartasRecientes.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-pino/30 bg-crema p-8 text-center">
                  <div className="mb-3 text-3xl" aria-hidden="true">
                    📭
                  </div>
                  <p className="font-festive text-lg font-bold text-pino-dark">
                    Aún no hay cartas en el buzón
                  </p>
                  <p className="mt-1 text-sm text-[#4b3d35]">
                    ¡Sé el primero en enviar una carta a Santa hoy!
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cartasRecientes.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-dorado/40 bg-crema p-4 transition hover:border-pino/50 hover:bg-white hover:shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-festive text-base font-bold text-carmesi-dark">
                            {item.nombre}
                          </span>
                          <span className="text-xs font-medium text-[#4b3d35]">
                            • {item.ciudad}
                          </span>
                        </div>
                        {item.createdAt && (
                          <time
                            dateTime={item.createdAt}
                            className="text-xs font-medium text-[#57473e]"
                          >
                            {new Date(item.createdAt).toLocaleString("es-ES", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </time>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#1d1714]">
                        {item.respuesta}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPostalActual(item);
                          setTabActiva("postal");
                        }}
                        className="mt-3 text-xs font-bold text-pino-dark transition hover:text-carmesi-dark hover:underline"
                      >
                        Ver postal de respuesta →
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
