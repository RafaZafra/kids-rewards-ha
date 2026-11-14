/** Registra las tarjetas de Kids Rewards. La integración sirve este fichero y lo carga en el frontend. */

import { TarjetaHijo } from "./tarjeta-hijo";
import { TarjetaPanel } from "./tarjeta-panel";
import { TecladoPin } from "./teclado-pin";

const definir = (nombre: string, clase: CustomElementConstructor) => {
  if (!customElements.get(nombre)) customElements.define(nombre, clase);
};

definir("kr-teclado-pin", TecladoPin);
definir("kids-rewards-panel-card", TarjetaPanel);
definir("kids-rewards-hijo-card", TarjetaHijo);

interface TarjetaPersonalizada {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
}

const w = window as unknown as { customCards?: TarjetaPersonalizada[] };
w.customCards = w.customCards ?? [];
for (const tarjeta of [
  { type: "kids-rewards-panel-card", name: "Kids Rewards: panel familiar", description: "Las tareas de hoy de cada hijo, para marcarlas desde el panel." },
  { type: "kids-rewards-hijo-card", name: "Kids Rewards: un hijo", description: "Saldos, racha y tareas de hoy de un hijo, en pequeño." },
]) {
  if (!w.customCards.some((c) => c.type === tarjeta.type)) w.customCards.push({ ...tarjeta, preview: true });
}
