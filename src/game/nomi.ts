import type { Carta, Seme, Valore } from './types';

const NOMI_VALORE: Partial<Record<Valore, string>> = {
  11: 'Fante', 12: 'Regina', 13: 'Re', 14: 'Asso',
};

const SIGLE_VALORE: Partial<Record<Valore, string>> = {
  11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export function etichettaValore(v: Valore): string {
  return SIGLE_VALORE[v] ?? String(v);
}

export const SIMBOLI: Record<Seme, string> = {
  cuori: '♥', quadri: '♦', fiori: '♣', picche: '♠',
};

export function nomeCarta(c: Carta): string {
  return `${NOMI_VALORE[c.valore] ?? c.valore} di ${c.seme}`;
}