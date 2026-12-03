import { describe, expect, it } from 'vitest';
import { valuta, valoreCarta } from './punteggio';
import type { Carta, Seme, Valore } from './types';

// Scorciatoia per i test: c(14, 'picche') = Asso di picche
function c(valore: Valore, seme: Seme = 'cuori'): Carta {
  return { id: `${valore}-${seme}`, seme, valore };
}

describe('valoreCarta', () => {
  it('le carte numeriche valgono il loro numero', () => {
    expect(valoreCarta(2)).toBe(2);
    expect(valoreCarta(10)).toBe(10);
  });

  it('le figure valgono 10 e l’Asso 11', () => {
    expect(valoreCarta(11)).toBe(10);
    expect(valoreCarta(13)).toBe(10);
    expect(valoreCarta(14)).toBe(11);
  });
});

describe('valuta', () => {
  it('riconosce la carta alta e conta solo la carta più alta', () => {
    const r = valuta([c(3, 'fiori'), c(9, 'picche'), c(5)]);
    expect(r.combinazione).toBe('Carta alta');
    expect(r.carteContate).toEqual([c(9, 'picche')]);
    expect(r.punti).toBe((5 + 9) * 1);
  });

  it('riconosce la coppia e ignora le carte spaiate', () => {
    const r = valuta([c(8), c(8, 'picche'), c(2, 'fiori')]);
    expect(r.combinazione).toBe('Coppia');
    expect(r.punti).toBe((10 + 16) * 2);
  });

  it('riconosce la doppia coppia', () => {
    const r = valuta([c(4), c(4, 'picche'), c(9), c(9, 'fiori'), c(2, 'quadri')]);
    expect(r.combinazione).toBe('Doppia coppia');
    expect(r.carteContate).toHaveLength(4);
  });

  it('riconosce il tris', () => {
    const r = valuta([c(14), c(14, 'picche'), c(14, 'fiori')]);
    expect(r.combinazione).toBe('Tris');
    expect(r.punti).toBe((30 + 33) * 3);
  });

  it('riconosce la scala, anche con l’Asso basso', () => {
    expect(valuta([c(5), c(6, 'fiori'), c(7), c(8, 'picche'), c(9)]).combinazione).toBe('Scala');
    expect(valuta([c(14), c(2, 'fiori'), c(3), c(4, 'picche'), c(5)]).combinazione).toBe('Scala');
  });

  it('non considera scala una sequenza che “gira” dopo l’Asso', () => {
    expect(valuta([c(12), c(13, 'fiori'), c(14), c(2, 'picche'), c(3)]).combinazione).toBe('Carta alta');
  });

  it('riconosce colore, full, poker e scala colore', () => {
    expect(valuta([c(2), c(5), c(9), c(11), c(13)]).combinazione).toBe('Colore');
    expect(valuta([c(7), c(7, 'fiori'), c(7, 'picche'), c(3), c(3, 'fiori')]).combinazione).toBe('Full');
    expect(valuta([c(6), c(6, 'fiori'), c(6, 'picche'), c(6, 'quadri'), c(2)]).combinazione).toBe('Poker');
    expect(valuta([c(10), c(11), c(12), c(13), c(14)]).combinazione).toBe('Scala colore');
  });

  it('richiede 5 carte per scala e colore', () => {
    expect(valuta([c(2), c(4), c(6), c(8)]).combinazione).toBe('Carta alta');
    expect(valuta([c(5), c(6, 'fiori'), c(7), c(8, 'picche')]).combinazione).toBe('Carta alta');
  });

  it('rifiuta mani vuote o con più di 5 carte', () => {
    expect(() => valuta([])).toThrow();
    expect(() => valuta([c(2), c(3), c(4), c(5), c(6), c(7)])).toThrow();
  });
});
