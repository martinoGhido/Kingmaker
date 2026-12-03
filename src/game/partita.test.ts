import { describe, expect, it } from 'vitest';
import { creaMazzo, mescola } from './mazzo';
import {
  CARTE_IN_MANO, MANI_PER_ROUND, MAX_SELEZIONE, OBIETTIVI, SCARTI_PER_ROUND,
  creaStato, riduci, type Stato,
} from './partita';

// Mazzo non mescolato: 2..A di cuori, poi quadri, fiori, picche.
// La prima mano è quindi 2,3,4,5,6,7,8,9 di cuori.
function statoFisso(round = 0): Stato {
  return creaStato(creaMazzo(), round);
}

function seleziona(s: Stato, ids: string[]): Stato {
  return ids.reduce((st, id) => riduci(st, { tipo: 'toggle', id }), s);
}

describe('mazzo', () => {
  it('ha 52 carte tutte diverse', () => {
    const mazzo = creaMazzo();
    expect(mazzo).toHaveLength(52);
    expect(new Set(mazzo.map(c => c.id)).size).toBe(52);
  });

  it('mescola senza perdere carte né modificare l’originale', () => {
    const mazzo = creaMazzo();
    const copia = [...mazzo];
    const mescolato = mescola(mazzo);
    expect(mazzo).toEqual(copia);
    expect([...mescolato].sort((a, b) => a.id.localeCompare(b.id)))
      .toEqual([...mazzo].sort((a, b) => a.id.localeCompare(b.id)));
  });
});

describe('creaStato', () => {
  it('distribuisce la mano iniziale e azzera il round', () => {
    const s = statoFisso();
    expect(s.mano).toHaveLength(CARTE_IN_MANO);
    expect(s.mazzo).toHaveLength(52 - CARTE_IN_MANO);
    expect(s.maniRimaste).toBe(MANI_PER_ROUND);
    expect(s.scartiRimasti).toBe(SCARTI_PER_ROUND);
    expect(s.fase).toBe('in_corso');
  });
});

describe('riduci', () => {
  it('seleziona e deseleziona una carta', () => {
    let s = riduci(statoFisso(), { tipo: 'toggle', id: '2-cuori' });
    expect(s.selezionate).toEqual(['2-cuori']);
    s = riduci(s, { tipo: 'toggle', id: '2-cuori' });
    expect(s.selezionate).toEqual([]);
  });

  it(`non permette di selezionare più di ${MAX_SELEZIONE} carte`, () => {
    const s = seleziona(statoFisso(), statoFisso().mano.map(c => c.id));
    expect(s.selezionate).toHaveLength(MAX_SELEZIONE);
  });

  it('giocare assegna i punti, consuma una mano e ripesca', () => {
    // 5-9 di cuori = scala colore: (100 + 35) × 8
    const s = riduci(seleziona(statoFisso(), ['5-cuori', '6-cuori', '7-cuori', '8-cuori', '9-cuori']), { tipo: 'gioca' });
    expect(s.ultimaMano?.combinazione).toBe('Scala colore');
    expect(s.punti).toBe(135 * 8);
    expect(s.maniRimaste).toBe(MANI_PER_ROUND - 1);
    expect(s.mano).toHaveLength(CARTE_IN_MANO);
    expect(s.mano.map(c => c.id)).toContain('10-cuori');
    expect(s.selezionate).toEqual([]);
  });

  it('superare l’obiettivo chiude il round', () => {
    const s = riduci(seleziona(statoFisso(), ['5-cuori', '6-cuori', '7-cuori', '8-cuori', '9-cuori']), { tipo: 'gioca' });
    expect(s.punti).toBeGreaterThanOrEqual(OBIETTIVI[0]);
    expect(s.fase).toBe('round_vinto');
  });

  it('superare l’ultimo obiettivo vince la partita', () => {
    const ultimo = OBIETTIVI.length - 1;
    const s = riduci(
      seleziona(statoFisso(ultimo), ['5-cuori', '6-cuori', '7-cuori', '8-cuori', '9-cuori']),
      { tipo: 'gioca' },
    );
    expect(s.fase).toBe('partita_vinta');
  });

  it('finire le mani senza raggiungere l’obiettivo fa perdere', () => {
    let s = statoFisso();
    for (let i = 0; i < MANI_PER_ROUND; i++) {
      s = riduci(riduci(s, { tipo: 'toggle', id: s.mano[0].id }), { tipo: 'gioca' });
    }
    expect(s.punti).toBeLessThan(OBIETTIVI[0]);
    expect(s.fase).toBe('partita_persa');
  });

  it('scartare non dà punti e consuma uno scarto', () => {
    const s = riduci(seleziona(statoFisso(), ['2-cuori', '3-cuori']), { tipo: 'scarta' });
    expect(s.punti).toBe(0);
    expect(s.scartiRimasti).toBe(SCARTI_PER_ROUND - 1);
    expect(s.maniRimaste).toBe(MANI_PER_ROUND);
    expect(s.mano.map(c => c.id)).not.toContain('2-cuori');
  });

  it('ignora le azioni a partita finita', () => {
    const vinta: Stato = { ...statoFisso(), fase: 'partita_vinta' };
    expect(riduci(vinta, { tipo: 'toggle', id: '2-cuori' })).toBe(vinta);
    expect(riduci(vinta, { tipo: 'gioca' })).toBe(vinta);
  });

  it('il round successivo riparte con mani e scarti pieni', () => {
    const vinto: Stato = { ...statoFisso(), fase: 'round_vinto', punti: 400, maniRimaste: 1 };
    const s = riduci(vinto, { tipo: 'prossimoRound', mazzo: creaMazzo() });
    expect(s.round).toBe(1);
    expect(s.punti).toBe(0);
    expect(s.maniRimaste).toBe(MANI_PER_ROUND);
  });
});
