import { useEffect, useRef } from 'react';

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

export function AiutoDialog({ aperto, onChiudi }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperto && !d.open) d.showModal();
    if (!aperto && d.open) d.close();
  }, [aperto]);

  return (
    <dialog ref={ref} aria-labelledby="titolo-aiuto" onClose={onChiudi}>
      <h2 id="titolo-aiuto">Scorciatoie da tastiera</h2>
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