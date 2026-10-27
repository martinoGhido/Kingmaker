import type { Carta, Seme, Valore } from './types';

const SEMI: Seme[] = ['cuori', 'quadri', 'fiori', 'picche'];
const VALORI: Valore[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function creaMazzo(): Carta[] {
  return SEMI.flatMap(seme =>
    VALORI.map(valore => ({ id: `${valore}-${seme}`, seme, valore }))
  );
}

// Fisher-Yates: mescola una copia, senza toccare l'originale
export function mescola(mazzo: Carta[]): Carta[] {
  const copia = [...mazzo];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}