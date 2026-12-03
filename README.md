# ⚜ Kingmaker

Gioco di carte a tema medievale, giocabile nel browser. Con 4 mani e 3 scarti per round devi comporre combinazioni di poker e fare abbastanza punti da superare tre round sempre più difficili.

**▶ [Gioca online](https://martinoghido.github.io/Kingmaker/)**

![Partita in corso: tre carte selezionate formano una doppia coppia](docs/screenshot.jpg)

## Come si gioca

- Ogni round ha un **obiettivo di punti**: 300, 600 e 1000.
- Hai **8 carte in mano**. Selezionane da 1 a 5 e scegli se:
  - **giocarle**: la combinazione viene valutata, i punti si sommano e consumi una delle 4 mani;
  - **scartarle**: le cambi con carte nuove senza fare punti, consumando uno dei 3 scarti.
- Se raggiungi l'obiettivo passi al round successivo. Se finisci le mani prima, la partita è persa.

**Punti = (fiches base + valore delle carte che contano) × moltiplicatore**

Le carte valgono il loro numero, le figure 10 e l'Asso 11. Contano solo le carte che formano la combinazione: in una coppia contano le due carte uguali, non quelle spaiate.

| Combinazione   | Fiches | Molt. |
| -------------- | -----: | ----: |
| Scala colore   |    100 |    ×8 |
| Poker          |     60 |    ×7 |
| Full           |     40 |    ×4 |
| Colore         |     35 |    ×4 |
| Scala          |     30 |    ×4 |
| Tris           |     30 |    ×3 |
| Doppia coppia  |     20 |    ×2 |
| Coppia         |     10 |    ×2 |
| Carta alta     |      5 |    ×1 |

## Accessibilità

Il gioco si può usare interamente da tastiera e con uno screen reader:

| Tasto         | Azione                            |
| ------------- | --------------------------------- |
| `←` `→`       | Muoversi tra le carte             |
| `Home` `Fine` | Prima o ultima carta              |
| `Spazio`      | Selezionare o deselezionare       |
| `G`           | Giocare le carte selezionate      |
| `S`           | Scartare le carte selezionate     |
| `?`           | Aprire l'aiuto                    |

- La mano usa un **roving tabindex**: con un solo `Tab` entri nella mano e ti muovi con le frecce.
- Gli esiti delle mani e degli scarti vengono annunciati in una **live region** (`role="status"`).
- Le carte selezionate hanno un segno di spunta oltre al colore, quindi la selezione non dipende solo dal colore.
- Il focus non si perde mai: quando le carte cambiano o finisce il round, torna in un punto sensato.
- Le animazioni si disattivano se il sistema ha attiva l'impostazione **riduci movimento** (`prefers-reduced-motion`).
- Tutti i bersagli cliccabili misurano almeno 44 × 44 px.

## Tecnologie

- **React 19** con **TypeScript** e **Vite**
- **Vitest** per i test unitari
- **Oxlint** per il linting
- CSS scritto a mano, senza librerie di componenti
- Deploy automatico su **GitHub Pages** con GitHub Actions

## Struttura

La logica di gioco è separata dall'interfaccia: è fatta di funzioni pure in TypeScript, quindi si può testare senza browser.

```
src/
├── game/
│   ├── types.ts        Tipi: Carta, Seme, Combinazione…
│   ├── mazzo.ts        Creazione del mazzo e mescolata (Fisher–Yates)
│   ├── punteggio.ts    Riconoscimento delle combinazioni e calcolo dei punti
│   ├── partita.ts      Stato della partita e reducer delle azioni
│   ├── nomi.ts         Nomi e simboli delle carte
│   └── *.test.ts       Test unitari
├── components/
│   ├── CartaView.tsx   Una carta (bottone accessibile)
│   └── AiutoDialog.tsx Regole e scorciatoie in un <dialog> nativo
└── App.tsx             Interfaccia, gestione del focus e scorciatoie
```

Tutto lo stato della partita passa da un unico `useReducer`. Ogni azione (`toggle`, `gioca`, `scarta`, `prossimoRound`, `nuovaPartita`) è una transizione pura da uno stato al successivo.

## Avvio in locale

Serve Node.js 22.12 o successivo.

```bash
npm install
npm run dev      # server di sviluppo su http://localhost:5173
npm test         # test unitari
npm run lint     # linting
npm run build    # build di produzione in dist/
```

## Possibili sviluppi

- Carte speciali ("consiglieri") che modificano fiches e moltiplicatori
- Record personale salvato nel browser
- Evidenziare nell'anteprima le carte che contano per la combinazione
