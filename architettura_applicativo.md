# Documento Architetturale dell'Applicativo

## 1. Descrizione Generale

L'applicativo Spazio Studio Condiviso è un sistema web per la gestione di prenotazioni di postazioni studio, sviluppato con TypeScript, Next.js 14 e React 18. L'applicativo implementa una logica di validazione che verifica la disponibilità dei posti per data e fascia oraria, con un massimo di 24 posti per fascia.

## 2. Diagramma di Flusso del Sistema

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DIAGRAMMA DI FLUSSO                                │
│                  Spazio Studio - Sistema di Prenotazione                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    START     │
└──────┬───────┘
       │
       ▼
┌───────────────┐
│  Inizializza  │
│  BookingSystem│
└──────┬────────┘
       │
       ▼
┌──────────────┐
│  Carica Dati │
│  da API      │
└──────┬───────┘
       │
       ▼
┌──────────────┐     No    ┌───────────────┐
│  API         │─────────> │  Fallback     │
│  Disponibile?│           │  localStorage │
└──────┬───────┘           └──────┬────────┘
       │ Si                       │
       ▼                          │
┌──────────────┐                  │
│  Popola Dati │ <────────────────┘
│  + Aggiorna  │
│  UI          │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Mostra Form │
│  Prenotazione│
└──────┬───────┘
       │
       ▼
┌──────────────┐     No    ┌──────────────┐
│  Utente      │─────────> │  Attendi     │
│  Compila     │           │  Input       │
│  Form?       │ <─────────│              │
└──────┬───────┘           └──────────────┘
       │ Si
       ▼
┌──────────────┐
│  Raccogli    │
│  Dati Input  │
└──────┬───────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│                     FASE DI VALIDAZIONE                     │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────┐     No    ┌──────────────┐
│ Nome         │─────────> │  Errore:     │
│ Valido?      │           │  "Nome       │
│ (non vuoto)  │ <─────────│  obbligatorio│
└──────┬───────┘           └──────────────┘
       │ Si
       ▼
┌──────────────┐     No    ┌──────────────┐
│ Posti        │─────────> │  Errore:     │
│ Validi?      │           │  "Posti non  │
│ (1-24)       │ <─────────│  validi"     │
└──────┬───────┘           └──────────────┘
       │ Si
       ▼
┌──────────────┐     No    ┌──────────────┐
│ Data         │─────────> │  Errore:     │
│ Valida?      │           │  "Data fuori │
│ (oggi → +1m) │ <─────────│  range"      │
└──────┬───────┘           └──────────────┘
       │ Si
       ▼
┌──────────────┐     No    ┌──────────────┐
│ Fascia       │─────────> │  Errore:     │
│ Oraria       │           │  "Seleziona  │
│ Selezionata? │ <─────────│  fascia"     │
└──────┬───────┘           └──────────────┘
       │ Si
       ▼
┌─────────────────────────────────────────────────────────────┐
│             VALIDAZIONE SPECIFICA DISPONIBILITÀ             │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────┐     No    ┌──────────────────────────────────┐
│ Posti        │─────────> │  MOSTRA: "DISPONIBILITÀ          │
│ Disponibili  │           │  INSUFFICIENTE"                  │
│ ≥ Richiesti? │ <─────────│  Messaggio: "Posti disponibili:  │
│              │           │  X"                              │
└──────┬───────┘           └──────────────────────────────────┘
       │ Si
       ▼
┌─────────────────────────────────────────────────────────────┐
│                    VALIDAZIONE SUPERATA                     │
└─────────────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────┐
│  Crea Oggetto│
│  Prenotazione│
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Invia POST  │
│  /api/       │
│  prenotazioni│
└──────┬───────┘
       │
       ▼
┌──────────────┐     No    ┌──────────────┐
│  API         │─────────> │  Salva in    │
│  Risponde?   │           │  localStorage│
└──────┬───────┘           └──────┬───────┘
       │ Si                       │
       ▼                          │
┌───────────────┐                 │
│  Aggiorna     │ <───────────────┘
│  Disponibilità│
└──────┬────────┘
       │
       ▼
┌──────────────┐
│  Mostra      │
│  Conferma    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Aggiorna    │
│  Lista       │
│  Prenotazioni│
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Reset Form  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│     END      │
└──────────────┘
```

## 3. Struttura delle Classi

### Diagramma delle Classi (UML Semplificato)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      INTERFACCE TYPESCRIPT (types)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  Prenotazione { id, nome, posti, fasciaOraria, data, timestamp }            │
│  Disponibilita { [chiave: string]: number }                                 │
│  ApiResponse<T> { success, data?, message?, error? }                        │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                      BOOKINGSYSTEM (script.js) — Frontend                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  Classe BookingSystem                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ - MAX_POSTI: 24                                                     │    │
│  │ - fasceOrarieDisponibili: string[]                                  │    │
│  │ - prenotazioni: Prenotazione[]                                      │    │
│  │ - disponibilita: Disponibilita                                      │    │
│  │                                                                     │    │
│  │ + init(): void                                                      │    │
│  │ + setupEventListeners(): void                                       │    │
│  │ + impostaLimitiData(): void                                         │    │
│  │ + caricaDatiDaAPI(): Promise<void>                                  │    │
│  │ + gestisciPrenotazione(evento): Promise<void>                       │    │
│  │ + eliminaPrenotazione(id): Promise<void>                            │    │
│  │ + validaPosti(posti): { valido, messaggio }                         │    │
│  │ + validaFasciaOraria(fascia, data): { valido, postiDisponibili }    │    │
│  │ + aggiornaPrenotazioniAttive(): void                                │    │
│  │ + aggiornaDisponibilita(): void                                     │    │
│  │ + mostraMessaggio(testo, tipo): void                                │    │
│  │ - caricaPrenotazioni(): Prenotazione[]     (localStorage fallback)  │    │
│  │ - salvaPrenotazione(p): void               (localStorage fallback)  │    │
│  │ - inizializzaDisponibilita(): Disponibilita (localStorage fallback) │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                  API ROUTE (src/app/api/prenotazioni/route.ts) — Backend    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Storage In-Memory:                                                         │
│  - prenotazioni: Prenotazione[] = []                                        │
│  - disponibilita: { [chiave: string]: number } = {}                         │
│                                                                             │
│  Handlers:                                                                  │
│  + GET()    → Restituisce prenotazioni[] + disponibilita{}                  │
│  + POST()   → Valida input → Crea prenotazione → Aggiorna disponibilità     │
│  + DELETE() → Trova per ID → Elimina → Ricalcola disponibilità              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                         APP — Entry Point                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  document.addEventListener('DOMContentLoaded', ...)                         │
│  └── Crea BookingSystem e chiama init()                                     │
│  └── Espone bookingSystem globalmente (per pulsante reset in dev)           │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 4. Input dell'Applicativo

| Campo           | Tipo   | Vincoli                  | Descrizione                        |
|-----------------|--------|--------------------------|------------------------------------|
| **nome**        | string | Non vuoto (dopo trim)    | Nome completo del prenotante       |
| **posti**       | number | 1–24                     | Numero posti richiesti             |
| **data**        | string | Da oggi a oggi + 1 mese  | Data della prenotazione (ISO)      |
| **fasciaOraria**| string | Valore tra 5 fasce       | Fascia oraria selezionata          |

## 5. Controlli Logici e Condizioni

### 5.1 Validazione Campi Base

```typescript
// Nome
SE nome.trim() === '' → ERRORE: "Il nome è obbligatorio"

// Posti
SE posti < 1 → ERRORE: "Inserisci un numero di posti valido"
SE posti > 24 → ERRORE: "Massimo 24 posti per prenotazione"

// Data
SE data < oggi → ERRORE: data non selezionabile (min HTML)
SE data > oggi + 1 mese → ERRORE: data non selezionabile (max HTML)

// Fascia Oraria
SE fascia === '' → ERRORE: "Seleziona una fascia oraria"
```

### 5.2 Validazione Disponibilità (Requisito Specifico)

```typescript
// REGOLA CRITICA: Ogni data+fascia ha un massimo di 24 posti

chiave = data + "_" + fasciaOraria
postiOccupati = disponibilita[chiave] || 0
postiDisponibili = 24 - postiOccupati

SE postiDisponibili < postiRichiesti:
    MOSTRA "Disponibilità insufficiente"
    MOSTRA "Posti disponibili: X"
    BLOCCA prenotazione
```

### 5.3 Tabella Fasce Orarie

| Fascia Oraria | Posti Max | Disponibilità Chiave Esempio     |
|---------------|-----------|----------------------------------|
| 09:00-11:00   | 24        | `2024-06-15_09:00-11:00`         |
| 11:00-13:00   | 24        | `2024-06-15_11:00-13:00`         |
| 14:00-16:00   | 24        | `2024-06-15_14:00-16:00`         |
| 16:00-18:00   | 24        | `2024-06-15_16:00-18:00`         |
| 18:00-20:00   | 24        | `2024-06-15_18:00-20:00`         |

**Capacità massima giornaliera**: 5 fasce × 24 posti = 120 posti/giorno

## 6. Principali Elaborazioni

### 6.1 Flusso di Validazione Completo

```
1. Ricevi dati dal form
2. Valida nome (non vuoto)
3. Valida posti (range 1-24)
4. Valida data (oggi → oggi + 1 mese)
5. Valida fascia oraria (selezionata)
6. VERIFICA DISPONIBILITÀ PER DATA+FASCIA ← REGOLA CHIAVE
7. SE tutto valido → Crea oggetto → POST API → Aggiorna UI
8. SE errore API → Fallback localStorage → Aggiorna UI
9. SE errore validazione → Mostra messaggi specifici
```

### 6.2 Persistenza Dati

```typescript
// Backend: In-memory array (perso al riavvio)
let prenotazioni: Prenotazione[] = [];
let disponibilita: { [chiave: string]: number } = {};

// Frontend fallback: localStorage
localStorage.setItem('prenotazioni', JSON.stringify(prenotazioni))
localStorage.setItem('disponibilita', JSON.stringify(disponibilita))
```

### 6.3 Generazione ID

```typescript
// ID basato su timestamp
const id = Date.now();
// Esempio: 1717012345678
```

## 7. Output e Risultati

### 7.1 Struttura Prenotazione Salvata

```typescript
{
    id: 1717012345678,
    nome: "Mario Rossi",
    posti: 3,
    fasciaOraria: "09:00-11:00",
    data: "2024-06-15",
    timestamp: "2024-05-30T10:00:00.000Z"
}
```

### 7.2 Messaggi di Output

| Scenario                | Tipo | Messaggio                                          |
|-------------------------|------|----------------------------------------------------|
| Successo                | ✅   | "Prenotazione confermata! X posto/i per Nome..."   |
| Disponibilità esaurita  | ❌   | "Disponibilità insufficiente. Posti disponibili: X"|
| Nome mancante           | ❌   | "Il nome è obbligatorio"                           |
| Posti non validi        | ❌   | "Massimo 24 posti per prenotazione"                |
| Eliminazione            | ✅   | "Prenotazione eliminata con successo"              |

## 8. Architettura Moduli

```
Sito_html/                          Applicativo_typescript/
├── index.html       (Homepage)     ├── src/
├── chi-siamo.html   (Chi Siamo)    │   └── app/
├── servizi.html     (Servizi)      │       └── api/
├── prenotazione.html(Prenotazione) │           └── prenotazioni/
├── contatti.html    (Contatti)     │               └── route.ts  (API)
├── style.css        (Stili)        ├── package.json
└── script.js        (Logica)       ├── tsconfig.json
                                    └── next.config.js
```

## 9. Schema E/R Concettuale

```
┌──────────────┐         ┌─────────────────────┐
│   UTENTE     │         │   FASCIA ORARIA     │
├──────────────┤         ├─────────────────────┤
│ nome         │<───────>│ fascia              │
│              │    N:M  │ postiMax (24)       │
│              │         │                     │
└──────┬───────┘         └─────────────────────┘
       │
       │ prenota       ┌─────────────────────┐
       └─────────────> │   PRENOTAZIONE      │
                       ├─────────────────────┤
                       │ id                  │
                       │ nome                │
                       │ posti               │
                       │ fasciaOraria        │
                       │ data                │
                       │ timestamp           │
                       └─────────────────────┘
```

## 10. Tecnologie Utilizzate

- **TypeScript 5.x**: Linguaggio backend con tipizzazione forte (strict mode)
- **Next.js 14**: Framework React con App Router
- **React 18**: UI Library
- **JavaScript ES6+**: Logica frontend (class, async/await, Fetch API)
- **HTML5 + CSS3**: Markup semantico e design responsive con CSS Variables
- **LocalStorage API**: Persistenza dati fallback lato client
- **DOM API**: Manipolazione interfaccia
- **Google Fonts**: Tipografia (Inter)

## 11. Sicurezza

| Misura                        | Stato           |
|-------------------------------|-----------------|
| Validazione input client      | Implementata    |
| Validazione input server      | Da completare   |
| Sanitizzazione XSS            | Da implementare |
| CORS / HTTPS / CSRF           | Da configurare  |
| Rate limiting                 | Da implementare |
| Regex email (form contatti)   | Implementata    |
| Nessun dato sensibile raccolto| ✅              |
