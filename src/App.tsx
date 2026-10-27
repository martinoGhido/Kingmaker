import { useEffect, useReducer, useRef, useState, type KeyboardEvent } from 'react';
import { valuta } from './game/punteggio';
import {
  OBIETTIVI, riduci, creaStato, nuovoMazzoMescolato, type Stato,
} from './game/partita';
import { CartaView } from './components/CartaView';
import { AiutoDialog } from './components/AiutoDialog';
import './App.css';

function statoIniziale(): Stato {
  return creaStato(nuovoMazzoMescolato());
}

function annuncio(s: Stato): string {
  if (!s.ultimaMano) return '';
  const mancano = Math.max(0, OBIETTIVI[s.round] - s.punti);
  let testo = `${s.ultimaMano.combinazione}, ${s.ultimaMano.punti} punti.`;
  if (s.fase === 'in_corso') testo += ` Mancano ${mancano} punti all'obiettivo.`;
  if (s.fase === 'round_vinto') testo += ' Round superato!';
  if (s.fase === 'partita_vinta') testo += ' Hai vinto la partita!';
  if (s.fase === 'partita_persa') testo += ' Mani finite: partita persa.';
  return testo;
}

export default function App() {
  const [stato, dispatch] = useReducer(riduci, undefined, statoIniziale);
  const [focusIndex, setFocusIndex] = useState(0);
  const [aiutoAperto, setAiutoAperto] = useState(false);
  const cartaRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fineRef = useRef<HTMLButtonElement>(null);

  const inCorso = stato.fase === 'in_corso';
  const indiceAttivo = Math.min(focusIndex, stato.mano.length - 1);
  const scelte = stato.mano.filter(c => stato.selezionate.includes(c.id));
  const anteprima = scelte.length > 0 ? valuta(scelte) : null;
  const puoGiocare = inCorso && stato.selezionate.length > 0;
  const puoScartare = puoGiocare && stato.scartiRimasti > 0;

  // Scorciatoie globali: G, S, ?
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (aiutoAperto) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;

      switch (e.key.toLowerCase()) {
        case 'g': dispatch({ tipo: 'gioca' }); break;
        case 's': dispatch({ tipo: 'scarta' }); break;
        case '?': setAiutoAperto(true); break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aiutoAperto]);

  // Se il focus è finito su <body> (la carta focalizzata è sparita), lo riportiamo in un punto sensato
  useEffect(() => {
    const attivo = document.activeElement;
    if (attivo && attivo !== document.body) return;
    if (aiutoAperto) return;
    if (inCorso) cartaRefs.current[indiceAttivo]?.focus();
    else fineRef.current?.focus();
  }, [stato.mano, inCorso, indiceAttivo, aiutoAperto]);

  // Frecce nella mano
  function onKeyDownMano(e: KeyboardEvent<HTMLUListElement>) {
    const ultimo = stato.mano.length - 1;
    let prossimo = indiceAttivo;
    if (e.key === 'ArrowRight') prossimo = Math.min(indiceAttivo + 1, ultimo);
    else if (e.key === 'ArrowLeft') prossimo = Math.max(indiceAttivo - 1, 0);
    else if (e.key === 'Home') prossimo = 0;
    else if (e.key === 'End') prossimo = ultimo;
    else return;

    e.preventDefault();
    setFocusIndex(prossimo);
    cartaRefs.current[prossimo]?.focus();
  }

  return (
    <main>
      <h1>Kingmaker</h1>

      <p>
        Round {stato.round + 1} di {OBIETTIVI.length} · Obiettivo {OBIETTIVI[stato.round]} · Punti {stato.punti}
      </p>
      <p>
        Mani rimaste: {stato.maniRimaste} · Scarti rimasti: {stato.scartiRimasti}
      </p>

      <ul className="mano" aria-label="La tua mano" onKeyDown={onKeyDownMano}>
        {stato.mano.map((carta, i) => (
          <li key={carta.id}>
            <CartaView
              carta={carta}
              selezionata={stato.selezionate.includes(carta.id)}
              tabIndex={i === indiceAttivo ? 0 : -1}
              onToggle={() => dispatch({ tipo: 'toggle', id: carta.id })}
              onFocus={() => setFocusIndex(i)}
              registraRef={el => { cartaRefs.current[i] = el; }}
            />
          </li>
        ))}
      </ul>

      <p>
        {anteprima
          ? `${anteprima.combinazione}: ${anteprima.punti} punti`
          : 'Seleziona da 1 a 5 carte'}
      </p>

      <div className="azioni">
        <button
          type="button"
          aria-disabled={!puoGiocare}
          aria-keyshortcuts="G"
          onClick={() => dispatch({ tipo: 'gioca' })}
        >
          Gioca (G)
        </button>
        <button
          type="button"
          aria-disabled={!puoScartare}
          aria-keyshortcuts="S"
          onClick={() => dispatch({ tipo: 'scarta' })}
        >
          Scarta (S)
        </button>

        {!inCorso && (
          <button
            type="button"
            ref={fineRef}
            onClick={() =>
              dispatch(
                stato.fase === 'round_vinto'
                  ? { tipo: 'prossimoRound', mazzo: nuovoMazzoMescolato() }
                  : { tipo: 'nuovaPartita', mazzo: nuovoMazzoMescolato() },
              )
            }
          >
            {stato.fase === 'round_vinto' ? 'Prossimo round' : 'Nuova partita'}
          </button>
        )}

        <button type="button" aria-keyshortcuts="?" onClick={() => setAiutoAperto(true)}>
          Aiuto (?)
        </button>
      </div>

      <p role="status">{annuncio(stato)}</p>

      <AiutoDialog aperto={aiutoAperto} onChiudi={() => setAiutoAperto(false)} />
    </main>
  );
}