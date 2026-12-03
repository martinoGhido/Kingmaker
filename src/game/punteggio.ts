import type { Carta, Combinazione, Risultato, Valore } from './types';

// [fiches base, moltiplicatore], dalla combinazione più debole alla più forte
export const TABELLA: Record<Combinazione, [number, number]> = {
  'Carta alta': [5, 1],
  'Coppia': [10, 2],
  'Doppia coppia': [20, 2],
  'Tris': [30, 3],
  'Scala': [30, 4],
  'Colore': [35, 4],
  'Full': [40, 4],
  'Poker': [60, 7],
  'Scala colore': [100, 8],
};

export function valoreCarta(v: Valore): number {
  if (v === 14) return 11;       // Asso
  if (v >= 11) return 10;        // J, Q, K
  return v;
}

function raggruppa(carte: Carta[]): Map<number, Carta[]> {
  const m = new Map<number, Carta[]>();
  for (const c of carte) m.set(c.valore, [...(m.get(c.valore) ?? []), c]);
  return m;
}

function eScala(carte: Carta[]): boolean {
  if (carte.length !== 5) return false;
  const v = [...new Set(carte.map(c => c.valore))].sort((a, b) => a - b);
  if (v.length !== 5) return false;
  if (v[4] - v[0] === 4) return true;
  return v.join() === '2,3,4,5,14'; // A-2-3-4-5
}

export function valuta(carte: Carta[]): Risultato {
  if (carte.length < 1 || carte.length > 5) throw new Error('Servono da 1 a 5 carte');

  const gruppi = [...raggruppa(carte).values()].sort((a, b) => b.length - a.length || b[0].valore - a[0].valore);
  const colore = carte.length === 5 && carte.every(c => c.seme === carte[0].seme);
  const scala = eScala(carte);

  let combinazione: Combinazione;
  let contate: Carta[];

  if (scala && colore) { combinazione = 'Scala colore'; contate = carte; }
  else if (gruppi[0].length === 4) { combinazione = 'Poker'; contate = gruppi[0]; }
  else if (gruppi[0].length === 3 && gruppi[1]?.length === 2) { combinazione = 'Full'; contate = carte; }
  else if (colore) { combinazione = 'Colore'; contate = carte; }
  else if (scala) { combinazione = 'Scala'; contate = carte; }
  else if (gruppi[0].length === 3) { combinazione = 'Tris'; contate = gruppi[0]; }
  else if (gruppi[0].length === 2 && gruppi[1]?.length === 2) { combinazione = 'Doppia coppia'; contate = [...gruppi[0], ...gruppi[1]]; }
  else if (gruppi[0].length === 2) { combinazione = 'Coppia'; contate = gruppi[0]; }
  else {
    combinazione = 'Carta alta';
    contate = [carte.reduce((a, b) => (b.valore > a.valore ? b : a))];
  }

  const [fichesBase, moltiplicatore] = TABELLA[combinazione];
  const fiches = fichesBase + contate.reduce((s, c) => s + valoreCarta(c.valore), 0);
  return { combinazione, carteContate: contate, fiches, moltiplicatore, punti: fiches * moltiplicatore };
}