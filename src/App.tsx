import { useEffect, useReducer, useRef, useState, type KeyboardEvent } from 'react';
import { valuta } from './game/punteggio';
import {
  MAX_SELEZIONE, OBIETTIVI, riduci, creaStato, nuovoMazzoMescolato, type Stato,
} from './game/partita';
import { CartaView } from './components/CartaView';
import { AiutoDialog } from './components/AiutoDialog';
import './App.css';

// Deve essere poco più lunga dell'animazione "esci" nel CSS (0.5s)
const DURATA_USCITA = 520;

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
  const [inUscita, setInUscita] = useState<string[]>([]);
  const [avviso, setAvviso] = useState('');
  const cartaRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fineRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const inCorso = stato.fase === 'in_corso';
  const occupato = inUscita.length > 0;
  const indiceAttivo = Math.min(focusIndex, stato.mano.length - 1);
  const scelte = stato.mano.filter(c => stato.selezionate.includes(c.id));
  const anteprima = scelte.length > 0 ? valuta(scelte) : null;
  const puoGiocare = inCorso && stato.selezionate.length > 0 && !occupato;
  const puoScartare = puoGiocare && stato.scartiRimasti > 0;
  const obiettivo = OBIETTIVI[stato.round];

  function toggle(id: string) {
    if (occupato || !inCorso) return;
    const giaScelta = stato.selezionate.includes(id);
    if (!giaScelta && stato.selezionate.length >= MAX_SELEZIONE) {
      setAvviso(`Puoi selezionare al massimo ${MAX_SELEZIONE} carte.`);
      return;
    }
    setAvviso('');
    dispatch({ tipo: 'toggle', id });
  }

  function gioca() {
    if (!puoGiocare) return;
    setAvviso('');
    dispatch({ tipo: 'gioca' });
  }

  function scarta() {
    if (!puoScartare) return;
    const n = stato.selezionate.length;
    const testo = `${n} ${n === 1 ? 'carta scartata' : 'carte scartate'}. Scarti rimasti: ${stato.scartiRimasti - 1}.`;
    const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (ridotto) {
      setAvviso(testo);
      dispatch({ tipo: 'scarta' });
      return;
    }
    setInUscita(stato.selezionate);
    timerRef.current = window.setTimeout(() => {
      dispatch({ tipo: 'scarta' });
      setInUscita([]);
      setAvviso(testo);
    }, DURATA_USCITA);
  }

  function avanti() {
    setAvviso('');
    dispatch(
      stato.fase === 'round_vinto'
        ? { tipo: 'prossimoRound', mazzo: nuovoMazzoMescolato() }
        : { tipo: 'nuovaPartita', mazzo: nuovoMazzoMescolato() },
    );
  }

  // Pulizia del timer se il componente viene smontato
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Scorciatoie globali: G, S, ?
  // Nessun array di dipendenze: si riaggancia a ogni render, così gioca() e scarta() vedono sempre lo stato aggiornato
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (aiutoAperto) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;

      switch (e.key.toLowerCase()) {
        case 'g': gioca(); break;
        case 's': scarta(); break;
        case '?': setAiutoAperto(true); break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Se il focus è finito su <body>, lo riportiamo in un punto sensato
  useEffect(() => {
    const attivo = document.activeElement;
    if (attivo && attivo !== document.body) return;
    if (aiutoAperto) return;
    if (inCorso) cartaRefs.current[indiceAttivo]?.focus();
    else fineRef.current?.focus();
  }, [stato.mano, inCorso, indiceAttivo, aiutoAperto]);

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
      <header>
        <h1>
          <span aria-hidden="true">⚜ </span>Kingmaker<span aria-hidden="true"> ⚜</span>
        </h1>
        <p className="motto">Conquista il trono, una mano alla volta.</p>
      </header>

      <section className="tabellone" aria-label="Stato della partita">
        <dl>
          <div><dt>Round</dt><dd>{stato.round + 1} / {OBIETTIVI.length}</dd></div>
          <div><dt>Obiettivo</dt><dd>{obiettivo}</dd></div>
          <div><dt>Punti</dt><dd>{stato.punti}</dd></div>
          <div><dt>Mani</dt><dd>{stato.maniRimaste}</dd></div>
          <div><dt>Scarti</dt><dd>{stato.scartiRimasti}</dd></div>
        </dl>
        <progress
          max={obiettivo}
          value={Math.min(stato.punti, obiettivo)}
          aria-label="Progresso verso l'obiettivo del round"
        />
      </section>

      <ul className="mano" role="list" aria-label="La tua mano" onKeyDown={onKeyDownMano}>
        {stato.mano.map((carta, i) => (
          <li key={carta.id}>
            <CartaView
              carta={carta}
              indice={i}
              selezionata={stato.selezionate.includes(carta.id)}
              inUscita={inUscita.includes(carta.id)}
              tabIndex={i === indiceAttivo ? 0 : -1}
              onToggle={() => toggle(carta.id)}
              onFocus={() => setFocusIndex(i)}
              registraRef={el => { cartaRefs.current[i] = el; }}
            />
          </li>
        ))}
      </ul>

      <p className="anteprima">
        {anteprima
          ? `${anteprima.combinazione}: ${anteprima.punti} punti`
          : 'Seleziona da 1 a 5 carte'}
      </p>

      <div className="azioni">
        <button
          type="button"
          className="primario"
          aria-disabled={!puoGiocare}
          aria-keyshortcuts="G"
          onClick={gioca}
        >
          Gioca (G)
        </button>
        <button
          type="button"
          aria-disabled={!puoScartare}
          aria-keyshortcuts="S"
          onClick={scarta}
        >
          Scarta (S)
        </button>

        {!inCorso && (
          <button type="button" className="primario" ref={fineRef} onClick={avanti}>
            {stato.fase === 'round_vinto' ? 'Prossimo round' : 'Nuova partita'}
          </button>
        )}

        <button type="button" aria-keyshortcuts="?" onClick={() => setAiutoAperto(true)}>
          Aiuto (?)
        </button>
      </div>

      <p className="annuncio" role="status">{avviso || annuncio(stato)}</p>

      <AiutoDialog aperto={aiutoAperto} onChiudi={() => setAiutoAperto(false)} />
    </main>
  );
}