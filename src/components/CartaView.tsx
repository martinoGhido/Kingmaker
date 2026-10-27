import type { Carta } from '../game/types';
import { etichettaValore, nomeCarta, SIMBOLI } from '../game/nomi';

interface Props {
  carta: Carta;
  selezionata: boolean;
  onToggle: () => void;
}

export function CartaView({ carta, selezionata, onToggle }: Props) {
  const rossa = carta.seme === 'cuori' || carta.seme === 'quadri';
  return (
    <button
      type="button"
      className={`carta ${rossa ? 'rossa' : ''} ${selezionata ? 'selezionata' : ''}`}
      aria-label={nomeCarta(carta)}
      aria-pressed={selezionata}
      onClick={onToggle}
    >
      <span aria-hidden="true">{etichettaValore(carta.valore)}</span>
      <span aria-hidden="true">{SIMBOLI[carta.seme]}</span>
    </button>
  );
}