# Spazio Studio Condiviso - Applicativo TypeScript

Applicativo web per la gestione di prenotazioni di sale studio condivise, sviluppato con TypeScript, Next.js e React.

## 🚀 Funzionalità

- **Prenotazione Posti**: Sistema completo per prenotare posti nello studio
- **Gestione Disponibilità**: Visualizzazione in tempo reale dei posti disponibili
- **Validazioni TypeScript**: Controlli rigorosi su posti e fasce orarie
- **Eliminazione Prenotazioni**: Gestione completa delle prenotazioni esistenti
- **Limiti Temporali**: Prenotazioni massime di 1 mese di anticipo
- **Design Responsive**: Interfaccia moderna e accessibile

## 🛠️ Tecnologie

- **Frontend**: Next.js 14 + React 18
- **Linguaggio**: TypeScript 5.0
- **Stile**: CSS Modules + Tailwind CSS
- **Deployment**: Vercel (consigliato)
- **Version Control**: Git

## 📦 Setup Rapido

1. Clona il repository
2. Installa le dipendenze:
   ```bash
   npm install
   ```
3. Avvia il server di sviluppo:
   ```bash
   npm run dev
   ```

## 📁 Struttura Progetto

```
Applicativo_typescript/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── prenotazione/
│   │   │   └── page.tsx
│   │   ├── chi-siamo/
│   │   │   └── page.tsx
│   │   ├── servizi/
│   │   │   └── page.tsx
│   │   └── contatti/
│   │       └── page.tsx
│   ├── components/
│   │   ├── BookingForm.tsx
│   │   ├── BookingList.tsx
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── types/
│   │   └── prenotazione.ts
│   └── utils/
│       └── validation.ts
├── public/
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

## 🎯 Funzionalità Principali

### Sistema di Prenotazione
- Form completo con validazioni TypeScript
- Controllo disponibilità in tempo reale
- Limite massimo 24 posti per prenotazione
- Fasce orarie predefinite

### Gestione Dati
- Salvataggio automatico in localStorage
- Sincronizzazione con backend (da implementare)
- Storico prenotazioni completo

### Validazioni
- **Posti**: Verifica limite massimo (24)
- **Fasce Orarie**: Controllo disponibilità
- **Date**: Limite 1 mese di anticipo
- **Type Safety**: Controlli TypeScript rigorosi

## 🔧 Sviluppo

### Comandi Disponibili
- `npm run dev` - Server sviluppo
- `npm run build` - Build produzione
- `npm run start` - Server produzione
- `npm run lint` - Analisi codice
- `npm run type-check` - Verifica tipi

### TypeScript Config
- Strict mode abilitato
- Path aliases configurati
- Target ES5 per compatibilità

## 🚀 Deployment

### Vercel (Consigliato)
1. Connetti repository GitHub a Vercel
2. Automaticamente deploy ad ogni push

### Altro
```bash
npm run build
npm run start
```

## 📱 Features

- ✅ Responsive Design
- ✅ TypeScript Strict Mode
- ✅ Validazioni Complete
- ✅ Gestione Errori
- ✅ Loading States
- ✅ Accessibility (ARIA labels)

## 🔄 Git Integration

Il progetto è configurato per Git con:
- Branch principale: `main`
- Workflow CI/CD per deployment automatico
- Commit messages standardizzati

## 🤝 Contributi

1. Fork del progetto
2. Feature branch: `git checkout -b feature/nome-feature`
3. Commit: `git commit -m "Add nuova feature"`
4. Push: `git push origin feature/nome-feature`
5. Pull Request

## 📄 Licenza

MIT License - vedi file LICENSE per dettagli
