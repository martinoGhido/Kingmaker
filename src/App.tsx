import { useReducer } from 'react';
import { valuta } from './game/punteggio';
import {
  OBIETTIVI, riduci, creaStato, nuovoMazzoMescolato, type Stato,
} from './game/partita';
import { CartaView } from './components/CartaView';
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

  const inCorso = stato.fase === 'in_corso';
  const scelte = stato.mano.filter(c => stato.selezionate.includes(c.id));
  const anteprima = scelte.length > 0 ? valuta(scelte) : null;

  return (
    <main>
      <h1>Kingmaker</h1>

      <p>
        Round {stato.round + 1} di {OBIETTIVI.length} · Obiettivo {OBIETTIVI[stato.round]} · Punti {stato.punti}
      </p>
      <p>
        Mani rimaste: {stato.maniRimaste} · Scarti rimasti: {stato.scartiRimasti}
      </p>

      <ul className="mano">
        {stato.mano.map(carta => (
          <li key={carta.id}>
            <CartaView
              carta={carta}
              selezionata={stato.selezionate.includes(carta.id)}
              onToggle={() => dispatch({ tipo: 'toggle', id: carta.id })}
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
          disabled={!inCorso || stato.selezionate.length === 0}
          onClick={() => dispatch({ tipo: 'gioca' })}
        >
          Gioca
        </button>
        <button
          type="button"
          disabled={!inCorso || stato.selezionate.length === 0 || stato.scartiRimasti === 0}
          onClick={() => dispatch({ tipo: 'scarta' })}
        >
          Scarta
        </button>

        {stato.fase === 'round_vinto' && (
          <button
            type="button"
            onClick={() => dispatch({ tipo: 'prossimoRound', mazzo: nuovoMazzoMescolato() })}
          >
            Prossimo round
          </button>
        )}
        {(stato.fase === 'partita_persa' || stato.fase === 'partita_vinta') && (
          <button
            type="button"
            onClick={() => dispatch({ tipo: 'nuovaPartita', mazzo: nuovoMazzoMescolato() })}
          >
            Nuova partita
          </button>
        )}
      </div>

      <p role="status">{annuncio(stato)}</p>
    </main>
  );
}