import type { CSSProperties } from "react";

interface CopoConfig {
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  soloEscritorio?: boolean;
}

const COPOS: CopoConfig[] = [
  { left: "6%", size: 7, duration: "13s", delay: "-2s", drift: "18px", opacity: 0.65 },
  { left: "14%", size: 5, duration: "16s", delay: "-9s", drift: "-14px", opacity: 0.5, soloEscritorio: true },
  { left: "22%", size: 8, duration: "14s", delay: "-5s", drift: "22px", opacity: 0.7 },
  { left: "31%", size: 6, duration: "18s", delay: "-12s", drift: "-18px", opacity: 0.55, soloEscritorio: true },
  { left: "39%", size: 7, duration: "15s", delay: "-4s", drift: "16px", opacity: 0.6 },
  { left: "48%", size: 5, duration: "17s", delay: "-10s", drift: "-12px", opacity: 0.48, soloEscritorio: true },
  { left: "56%", size: 8, duration: "12.5s", delay: "-7s", drift: "20px", opacity: 0.68 },
  { left: "64%", size: 6, duration: "16.5s", delay: "-3s", drift: "-20px", opacity: 0.52, soloEscritorio: true },
  { left: "72%", size: 7, duration: "14.5s", delay: "-11s", drift: "14px", opacity: 0.62 },
  { left: "80%", size: 5, duration: "15.5s", delay: "-6s", drift: "-16px", opacity: 0.5, soloEscritorio: true },
  { left: "88%", size: 8, duration: "13.5s", delay: "-8s", drift: "18px", opacity: 0.66 },
  { left: "94%", size: 6, duration: "17.5s", delay: "-1s", drift: "-14px", opacity: 0.54, soloEscritorio: true },
  { left: "10%", size: 6, duration: "19s", delay: "-14s", drift: "12px", opacity: 0.45, soloEscritorio: true },
  { left: "84%", size: 6, duration: "18.5s", delay: "-13s", drift: "-15px", opacity: 0.48 },
];

export function NieveSutil() {
  return (
    <div
      aria-hidden="true"
      className="nieve-capa pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {COPOS.map((copo, idx) => {
        const estilo = {
          left: copo.left,
          width: `${copo.size}px`,
          height: `${copo.size}px`,
          animationDuration: copo.duration,
          animationDelay: copo.delay,
          "--nieve-drift": copo.drift,
          "--nieve-opacity": copo.opacity,
        } as CSSProperties;

        return (
          <span
            key={idx}
            style={estilo}
            className={`nieve-copo ${copo.soloEscritorio ? "hidden sm:block" : "block"}`}
          />
        );
      })}
    </div>
  );
}
