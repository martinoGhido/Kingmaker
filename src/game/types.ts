export type Seme = 'cuori' | 'quadri' | 'fiori' | 'picche';
export type Valore = 2|3|4|5|6|7|8|9|10|11|12|13|14; // 11=J 12=Q 13=K 14=Asso

export interface Carta {
  id: string;
  seme: Seme;
  valore: Valore;
}

export type Combinazione =
  | 'Carta alta' | 'Coppia' | 'Doppia coppia' | 'Tris' | 'Scala'
  | 'Colore' | 'Full' | 'Poker' | 'Scala colore';

export interface Risultato {
  combinazione: Combinazione;
  carteContate: Carta[];
  fiches: number;
  moltiplicatore: number;
  punti: number;
}