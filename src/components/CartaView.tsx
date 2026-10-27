import type { CSSProperties } from 'react';
import type { Carta } from '../game/types';
import { etichettaValore, nomeCarta, SIMBOLI } from '../game/nomi';

interface Props {
  carta: Carta;
  indice: number;
  selezionata: boolean;
  inUscita: boolean;
  tabIndex: 0 | -1;
  onToggle: () => void;
  onFocus: () => void;
  registraRef: (el: HTMLButtonElement | null) => void;
}

export function CartaView({
  carta, indice, selezionata, inUscita, tabIndex, onToggle, onFocus, registraRef,
}: Props) {
  const rossa = carta.seme === 'cuori' || carta.seme === 'quadri';
  const nome = nomeCarta(carta) + (selezionata ? ', selezionata' : '');
  const classi = ['carta', rossa && 'rossa', selezionata && 'selezionata', inUscita && 'uscita']
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      ref={registraRef}
      tabIndex={tabIndex}
      className={classi}
      style={{ '--i': indice } as CSSProperties}
      aria-label={nome}
      onClick={onToggle}
      onFocus={onFocus}
    >
      <span className="valore" aria-hidden="true">{etichettaValore(carta.valore)}</span>
      <span className="seme" aria-hidden="true">{SIMBOLI[carta.seme]}</span>
    </button>
  );
}