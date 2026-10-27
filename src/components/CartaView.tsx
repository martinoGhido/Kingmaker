import type { Carta } from '../game/types';
import { etichettaValore, nomeCarta, SIMBOLI } from '../game/nomi';

interface Props {
  carta: Carta;
  selezionata: boolean;
  tabIndex: 0 | -1;
  onToggle: () => void;
  onFocus: () => void;
  registraRef: (el: HTMLButtonElement | null) => void;
}

export function CartaView({ carta, selezionata, tabIndex, onToggle, onFocus, registraRef }: Props) {
  const rossa = carta.seme === 'cuori' || carta.seme === 'quadri';
  const nome = nomeCarta(carta) + (selezionata ? ', selezionata' : '');

  return (
    <button
      type="button"
      ref={registraRef}
      tabIndex={tabIndex}
      className={`carta ${rossa ? 'rossa' : ''} ${selezionata ? 'selezionata' : ''}`}
      aria-label={nome}
      onClick={onToggle}
      onFocus={onFocus}
    >
      <span aria-hidden="true">{etichettaValore(carta.valore)}</span>
      <span aria-hidden="true">{SIMBOLI[carta.seme]}</span>
    </button>
  );
}