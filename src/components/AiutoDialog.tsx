import { useEffect, useRef } from 'react';
import { TABELLA } from '../game/punteggio';
import { MANI_PER_ROUND, MAX_SELEZIONE, OBIETTIVI, SCARTI_PER_ROUND } from '../game/partita';
import type { Combinazione } from '../game/types';

interface Props {
  aperto: boolean;
  onChiudi: () => void;
}

const SCORCIATOIE: [string, string][] = [
  ['← →', 'Muoversi tra le carte'],
  ['Home / Fine', 'Prima o ultima carta'],
  ['Spazio', 'Seleziona o deseleziona la carta'],
  ['G', 'Gioca le carte selezionate'],
  ['S', 'Scarta le carte selezionate'],
  ['?', 'Apre questo aiuto'],
  ['Esc', 'Chiude questo aiuto'],
];

// Dalla più forte alla più debole, come nelle tabelle del poker
const COMBINAZIONI = (Object.entries(TABELLA) as [Combinazione, [number, number]][]).reverse();

export function AiutoDialog({ aperto, onChiudi }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperto && !d.open) {
      d.showModal();
      // Il contenuto è lungo: partiamo dall'inizio invece che dal bottone "Chiudi" in fondo
      d.focus();
      d.scrollTop = 0;
    }
    if (!aperto && d.open) d.close();
  }, [aperto]);

  return (
    <dialog ref={ref} tabIndex={-1} aria-labelledby="titolo-aiuto" onClose={onChiudi}>
      <h2 id="titolo-aiuto">Come si gioca</h2>
      <p>
        Supera {OBIETTIVI.length} round con obiettivi di {OBIETTIVI.join(', ')} punti.
        In ogni round hai {MANI_PER_ROUND} mani e {SCARTI_PER_ROUND} scarti:
        seleziona fino a {MAX_SELEZIONE} carte e gioca una combinazione di poker.
      </p>
      <p>
        <strong>Punti = (fiches base + valore delle carte che contano) × moltiplicatore.</strong>{' '}
        Le carte valgono il loro numero, le figure 10, l'Asso 11.
      </p>

      <h3>Combinazioni</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Combinazione</th>
            <th scope="col">Fiches</th>
            <th scope="col">Molt.</th>
          </tr>
        </thead>
        <tbody>
          {COMBINAZIONI.map(([nome, [fiches, molt]]) => (
            <tr key={nome}>
              <th scope="row">{nome}</th>
              <td>{fiches}</td>
              <td>×{molt}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Scorciatoie da tastiera</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Tasto</th>
            <th scope="col">Azione</th>
          </tr>
        </thead>
        <tbody>
          {SCORCIATOIE.map(([tasto, azione]) => (
            <tr key={tasto}>
              <td><kbd>{tasto}</kbd></td>
              <td>{azione}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onChiudi}>Chiudi</button>
    </dialog>
  );
}
