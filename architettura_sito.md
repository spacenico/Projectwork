# Documento Architetturale del Sito

## 1. Descrizione Generale

L'applicativo Spazio Studio Condiviso è un sito web multi-pagina per la gestione di prenotazioni di postazioni studio. Il frontend è sviluppato in HTML5, CSS3 e JavaScript ES6+, mentre il backend utilizza TypeScript con Next.js 14 e React 18. Il sistema implementa una logica di prenotazione con validazione client-side, disponibilità in tempo reale e fallback su localStorage.

## 2. Alberatura del Progetto

```
Projectwork/
├── Sito_html/                         # Frontend - Interfaccia Utente
│   ├── index.html                     # Homepage con hero section e feature cards
│   ├── chi-siamo.html                 # Pagina Chi Siamo con missione e valori
│   ├── servizi.html                   # Pagina Servizi con catalogo completo
│   ├── prenotazione.html              # Pagina Prenotazioni con form interattivo
│   ├── contatti.html                  # Pagina Contatti con info, FAQ e mappa
│   ├── style.css                      # Foglio di stile unico (CSS Variables + Responsive)
│   └── script.js                      # Logica JavaScript (classe BookingSystem)
│
├── Applicativo_typescript/             # Backend - Logica di Business
│   ├── src/
│   │   └── app/
│   │       └── api/
│   │           └── prenotazioni/
│   │               └── route.ts        # API REST endpoint (GET, POST, DELETE)
│   ├── package.json                    # Dipendenze (Next.js 14, React 18, TypeScript 5)
│   ├── tsconfig.json                   # Configurazione TypeScript (strict mode)
│   ├── next.config.js                  # Configurazione Next.js (appDir experimental)
│   └── styles.css                      # Stile applicativo TypeScript
│
├── architettura_sito.md                # Documentazione architettura frontend
├── architettura_applicativo.md         # Documentazione architettura backend
├── .gitignore                          # File e cartelle escluse dal version control
└── README.md                           # Documentazione generale progetto
```

## 3. Struttura delle Pagine

| Pagina              | Scopo                                                               |
|---------------------|---------------------------------------------------------------------|
| `index.html`        | Homepage: hero section con CTA, griglia di 3 feature cards          |
| `chi-siamo.html`    | Missione aziendale, griglia di 4 valori                             |
| `servizi.html`      | Catalogo di 6 servizi in griglia 2 colonne con icone e liste        |
| `prenotazione.html` | Form prenotazione, widget disponibilità real-time, lista attive     |
| `contatti.html`     | Info contatto, orari, social links, sezione FAQ (4 domande)         |

Tutte le pagine condividono la stessa struttura semantica: `<header>` con navigazione a 5 voci (classe `.active` sulla pagina corrente), `<main>` con contenuto specifico e `<footer>`.

## 4. Design System — CSS (`style.css`)

### 4.1 Variabili CSS

| Variabile       | Valore     | Utilizzo                            |
|-----------------|------------|-------------------------------------|
| `--primary`     | `#2563eb`  | Blu principale (CTA, link, accenti) |
| `--secondary`   | `#dc2626`  | Rosso accento                       |
| `--accent`      | `#ea580c`  | Arancione (badge)                   |
| `--success`     | `#16a34a`  | Verde (disponibilità alta)          |
| `--warning`     | `#d97706`  | Giallo (disponibilità media)        |
| `--danger`      | `#dc2626`  | Rosso (errori, disponibilità bassa) |

### 4.2 Layout e Responsive

- **Tipografia**: Font "Inter" (Google Fonts), pesi 400–700
- **Container**: max-width 1200px
- **Grid**: responsive con `auto-fit` e `minmax()` — `.grid-2` (300px), `.grid-3` (250px), `.grid-4` (200px)
- **Breakpoints**: 768px (tablet), 480px (mobile)
- **Componenti**: Cards con hover, buttons con elevazione, form inputs con focus blu, barra disponibilità con 3 stati cromatici

## 5. Struttura della Classe BookingSystem (`script.js`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      BOOKINGSYSTEM (script.js)                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  Proprietà:                                                                 │
│  - MAX_POSTI = 24                                                           │
│  - fasceOrarieDisponibili[] (5 fasce: 09-11, 11-13, 14-16, 16-18, 18-20)    │
│  - prenotazioni[] (array locale)                                            │
│  - disponibilita{} (chiave-valore "data_fascia": postiOccupati)             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Inizializzazione:                                                          │
│  + init()                     → Avvia listeners, limiti data, caricamento   │
│  + setupEventListeners()      → Bind su form submit, change data/fascia     │
│  + impostaLimitiData()        → Min: oggi, Max: oggi + 1 mese               │
├─────────────────────────────────────────────────────────────────────────────┤
│  Comunicazione API:                                                         │
│  + caricaDatiDaAPI()          → GET /api/prenotazioni                       │
│  + gestisciPrenotazione()     → POST /api/prenotazioni                      │
│  + eliminaPrenotazione(id)    → DELETE /api/prenotazioni?id=X               │
├─────────────────────────────────────────────────────────────────────────────┤
│  Fallback localStorage:                                                     │
│  + caricaPrenotazioni()       → Legge da localStorage se API offline        │
│  + salvaPrenotazione()        → Scrive su localStorage                      │
│  + inizializzaDisponibilita() → Legge da localStorage                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  Validazione Client-Side:                                                   │
│  + validaPosti(posti)         → Controlla 1 ≤ posti ≤ 24                    │
│  + validaFasciaOraria()       → Verifica disponibilità residua              │
├─────────────────────────────────────────────────────────────────────────────┤
│  Aggiornamento UI:                                                          │
│  + aggiornaPrenotazioniAttive()  → Lista prenotazioni ordinate              │
│  + aggiornaDisponibilita()       → Numero e barra progressiva               │
│  + mostraMessaggio(testo, tipo)  → Feedback (success/error) per 5s          │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 6. Backend (Applicativo_typescript)

### 6.1 Stack Tecnologico

| Componente   | Tecnologia       | Versione |
|--------------|------------------|----------|
| Runtime      | Node.js          | 18+      |
| Framework    | Next.js          | 14.x     |
| Linguaggio   | TypeScript       | 5.x      |
| UI Library   | React            | 18.x     |

### 6.2 Configurazione

- **TypeScript**: Strict mode, target ES5, module ESNext, path aliases `@/*` → `./src/*`
- **Next.js**: `appDir: true` (experimental), `ignoreBuildErrors: true`

### 6.3 API REST

Endpoint unico su `/api/prenotazioni`:

| Metodo   | Funzione                                 | Response                                                       |
|----------|------------------------------------------|----------------------------------------------------------------|
| `GET`    | Restituisce prenotazioni e disponibilità | `{ success, data: { prenotazioni[], disponibilita{} } }`       |
| `POST`   | Crea prenotazione dopo validazione       | `{ success, message, data: { prenotazione, disponibilita } }`  |
| `DELETE`  | Elimina prenotazione per ID             | `{ success, message, data: { disponibilitaAggiornata } }`      |

## 7. Flusso di Dati

### 7.1 Inizializzazione

```
Browser carica prenotazione.html → DOMContentLoaded → new BookingSystem()
  → setupEventListeners() + impostaLimitiData() + caricaDatiDaAPI()
  → GET /api/prenotazioni → Popola dati (o fallback localStorage)
  → aggiornaPrenotazioniAttive() + aggiornaDisponibilita() → UI pronta
```

### 7.2 Creazione Prenotazione

```
Form submit → Validazione client (nome, posti, fascia, disponibilità)
  → [OK] POST /api/prenotazioni con JSON body
  → [Success API] Aggiorna array + UI + messaggio verde
  → [Errore rete] Salva su localStorage + Aggiorna UI
```

### 7.3 Eliminazione Prenotazione

```
Click "Elimina" → confirm() → DELETE /api/prenotazioni?id=X
  → [Success API] Rimuovi da array, aggiorna disponibilità e UI
  → [Errore rete] Rimuovi da localStorage, ricalcola disponibilità
```

## 8. Sicurezza e Validazione

| Livello | Controllo                                                                 |
|---------|---------------------------------------------------------------------------|
| Client  | Nome obbligatorio, posti 1-24, data min/max, fascia oraria, disponibilità |
| Client  | Regex email nel form contatti                                             |
| Server  | Validazione input (da completare in route.ts)                             |
| Rete    | CORS da configurare per produzione                                        |

## 9. Tecnologie e Tools

| Categoria       | Dettaglio                                                                               |
|-----------------|-----------------------------------------------------------------------------------------|
| Frontend        | HTML5, CSS3 (Variables, Grid, Flexbox), JavaScript ES6+ (class, async/await, Fetch API) |
| Backend         | Node.js, TypeScript, Next.js (App Router), React                                        |
| Comunicazione   | HTTP REST, JSON                                                                         |
| Storage         | localStorage (fallback), In-memory (server)                                             |
| Font            | Google Fonts — Inter                                                                    |
| Version Control | Git con `.gitignore` configurato                                                        |

## 10. Responsive Design

| Breakpoint | Adattamenti principali                                          |
|------------|-----------------------------------------------------------------|
| > 768px    | Layout multi-colonna, navigazione orizzontale completa          |
| ≤ 768px    | Griglia a colonna singola, font ridotti, booking-item verticale |
| ≤ 480px    | Navigazione wrappata, padding ridotto, bottoni full-width       |
