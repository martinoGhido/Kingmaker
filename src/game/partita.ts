import { creaMazzo, mescola } from './mazzo';
import { valuta } from './punteggio';
import type { Carta, Risultato } from './types';

export const OBIETTIVI = [300, 600, 1000] as const;
export const CARTE_IN_MANO = 8;
export const MANI_PER_ROUND = 4;
export const SCARTI_PER_ROUND = 3;
export const MAX_SELEZIONE = 5;

export type Fase = 'in_corso' | 'round_vinto' | 'partita_vinta' | 'partita_persa';

export interface Stato {
  mazzo: Carta[];          // carte da pescare
  mano: Carta[];
  selezionate: string[];   // id delle carte selezionate
  round: number;           // 0, 1, 2
  punti: number;
  maniRimaste: number;
  scartiRimasti: number;
  fase: Fase;
  ultimaMano: Risultato | null;
}

export type Azione =
  | { tipo: 'toggle'; id: string }
  | { tipo: 'gioca' }
  | { tipo: 'scarta' }
  | { tipo: 'prossimoRound'; mazzo: Carta[] }
  | { tipo: 'nuovaPartita'; mazzo: Carta[] };

export function nuovoMazzoMescolato(): Carta[] {
  return mescola(creaMazzo());
}

export function creaStato(mazzo: Carta[], round = 0): Stato {
  return {
    mazzo: mazzo.slice(CARTE_IN_MANO),
    mano: mazzo.slice(0, CARTE_IN_MANO),
    selezionate: [],
    round,
    punti: 0,
    maniRimaste: MANI_PER_ROUND,
    scartiRimasti: SCARTI_PER_ROUND,
    fase: 'in_corso',
    ultimaMano: null,
  };
}

// Toglie le carte selezionate dalla mano e ne pesca altrettante
function sostituisciSelezionate(s: Stato): Pick<Stato, 'mano' | 'mazzo' | 'selezionate'> {
  const n = s.selezionate.length;
  const restanti = s.mano.filter(c => !s.selezionate.includes(c.id));
  return {
    mano: [...restanti, ...s.mazzo.slice(0, n)],
    mazzo: s.mazzo.slice(n),
    selezionate: [],
  };
}

export function riduci(s: Stato, azione: Azione): Stato {
  switch (azione.tipo) {
    case 'toggle': {
      if (s.fase !== 'in_corso') return s;
      if (s.selezionate.includes(azione.id)) {
        return { ...s, selezionate: s.selezionate.filter(x => x !== azione.id) };
      }
      if (s.selezionate.length >= MAX_SELEZIONE) return s;
      return { ...s, selezionate: [...s.selezionate, azione.id] };
    }

    case 'gioca': {
      if (s.fase !== 'in_corso' || s.selezionate.length === 0 || s.maniRimaste === 0) return s;
      const scelte = s.mano.filter(c => s.selezionate.includes(c.id));
      const risultato = valuta(scelte);
      const punti = s.punti + risultato.punti;
      const maniRimaste = s.maniRimaste - 1;

      let fase: Fase = 'in_corso';
      if (punti >= OBIETTIVI[s.round]) {
        fase = s.round === OBIETTIVI.length - 1 ? 'partita_vinta' : 'round_vinto';
      } else if (maniRimaste === 0) {
        fase = 'partita_persa';
      }

      return { ...s, ...sostituisciSelezionate(s), punti, maniRimaste, fase, ultimaMano: risultato };
    }

    case 'scarta': {
      if (s.fase !== 'in_corso' || s.selezionate.length === 0 || s.scartiRimasti === 0) return s;
      return {
        ...s,
        ...sostituisciSelezionate(s),
        scartiRimasti: s.scartiRimasti - 1,
        ultimaMano: null,
      };
    }

    case 'prossimoRound':
      if (s.fase !== 'round_vinto') return s;
      return creaStato(azione.mazzo, s.round + 1);

    case 'nuovaPartita':
      return creaStato(azione.mazzo);
  }
}