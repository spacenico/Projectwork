// Spazio Studio Condiviso - Sistema di Prenotazione

class BookingSystem {
    constructor() {
        this.MAX_POSTI = 24;
        this.fasceOrarieDisponibili = [
            '09:00-11:00',
            '11:00-13:00', 
            '14:00-16:00',
            '16:00-18:00',
            '18:00-20:00'
        ];
        this.prenotazioni = [];
        this.disponibilita = {};
        this.init();
    }

    // Inizializza il sistema
    init() {
        this.setupEventListeners();
        this.impostaLimitiData();
        this.caricaDatiDaAPI();
    }

    // Imposta i limiti di data (massimo 1 mese nel futuro)
    impostaLimitiData() {
        const dataInput = document.getElementById('data');
        if (dataInput) {
            const oggi = new Date();
            const maxData = new Date();
            maxData.setMonth(oggi.getMonth() + 1);
            
            // Formatta le date per l'input type="date"
            const oggiStr = oggi.toISOString().split('T')[0];
            const maxDataStr = maxData.toISOString().split('T')[0];
            
            dataInput.min = oggiStr;
            dataInput.max = maxDataStr;
            dataInput.value = oggiStr; // Imposta la data di oggi come default
        }
    }

    // Setup degli event listeners
    setupEventListeners() {
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => this.gestisciPrenotazione(e));
        }

        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => this.gestisciContatto(e));
        }

        // Aggiorna disponibilità quando cambia data o fascia oraria
        const dataInput = document.getElementById('data');
        const fasciaInput = document.getElementById('fasciaOraria');
        
        if (dataInput) {
            dataInput.addEventListener('change', () => this.aggiornaDisponibilita());
        }
        if (fasciaInput) {
            fasciaInput.addEventListener('change', () => this.aggiornaDisponibilita());
        }
    }

    // Carica dati dall'API TypeScript
    async caricaDatiDaAPI() {
        try {
            const response = await fetch('http://localhost:3000/api/prenotazioni');
            const result = await response.json();
            
            if (result.success) {
                this.prenotazioni = result.data.prenotazioni;
                this.disponibilita = result.data.disponibilita;
                this.aggiornaPrenotazioniAttive();
                this.aggiornaDisponibilita();
            }
        } catch (error) {
            console.error('Errore nel caricare i dati dall\'API:', error);
            // Fallback a localStorage se API non disponibile
            this.prenotazioni = this.caricaPrenotazioni();
            this.disponibilita = this.inizializzaDisponibilita();
            this.aggiornaPrenotazioniAttive();
            this.aggiornaDisponibilita();
        }
    }

    // Carica prenotazioni dal localStorage
    caricaPrenotazioni() {
        const salvate = localStorage.getItem('prenotazioni');
        return salvate ? JSON.parse(salvate) : [];
    }

    // Inizializza disponibilità
    inizializzaDisponibilita() {
        const salvate = localStorage.getItem('disponibilita');
        return salvate ? JSON.parse(salvate) : {};
    }

    // Salva prenotazione
    salvaPrenotazione(prenotazione) {
        this.prenotazioni.push(prenotazione);
        localStorage.setItem('prenotazioni', JSON.stringify(this.prenotazioni));
    }

    // Salva disponibilità
    salvaDisponibilita() {
        localStorage.setItem('disponibilita', JSON.stringify(this.disponibilita));
    }

    // Mostra messaggio
    mostraMessaggio(testo, tipo) {
        const messageDiv = document.getElementById('message');
        if (messageDiv) {
            messageDiv.textContent = testo;
            messageDiv.className = `message message-${tipo}`;
            messageDiv.style.display = 'flex';
            
            // Nascondi il messaggio dopo 5 secondi
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }

    // Mostra messaggio di contatto
    mostraMessaggioContatto(testo, tipo) {
        const messageDiv = document.getElementById('contactMessage');
        if (messageDiv) {
            messageDiv.textContent = testo;
            messageDiv.className = `message message-${tipo}`;
            messageDiv.style.display = 'flex';
            
            // Nascondi il messaggio dopo 5 secondi
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }

    // Validazione posti
    validaPosti(posti) {
        if (!posti || posti < 1) {
            return { valido: false, messaggio: 'Inserisci un numero di posti valido' };
        }
        if (posti > this.MAX_POSTI) {
            return { valido: false, messaggio: `Massimo ${this.MAX_POSTI} posti per prenotazione` };
        }
        return { valido: true };
    }

    // Validazione fascia oraria
    validaFasciaOraria(fascia, data) {
        if (!fascia) {
            return { valido: false, messaggio: 'Seleziona una fascia oraria' };
        }
        
        if (!data) {
            return { valido: false, messaggio: 'Seleziona una data' };
        }
        
        const chiave = `${data}_${fascia}`;
        const postiOccupati = this.disponibilita[chiave] || 0;
        const postiDisponibili = this.MAX_POSTI - postiOccupati;
        
        return { valido: true, postiDisponibili };
    }

    // Gestisce la prenotazione
    async gestisciPrenotazione(evento) {
        evento.preventDefault();
        
        const nome = document.getElementById('nome').value.trim();
        const postiInput = document.getElementById('posti').value;
        const fasciaOraria = document.getElementById('fasciaOraria').value;
        const data = document.getElementById('data').value;

        // Reset messaggi
        this.mostraMessaggio('', '');

        // Validazione nome
        if (!nome) {
            this.mostraMessaggio('Il nome è obbligatorio', 'error');
            return;
        }

        const postiRichiesti = parseInt(postiInput);

        // Validazione posti
        const validazionePosti = this.validaPosti(postiRichiesti);
        if (!validazionePosti.valido) {
            this.mostraMessaggio(validazionePosti.messaggio, 'error');
            return;
        }

        // Validazione fascia oraria
        const validazioneFascia = this.validaFasciaOraria(fasciaOraria, data);
        if (!validazioneFascia.valido) {
            this.mostraMessaggio(validazioneFascia.messaggio, 'error');
            return;
        }

        // Verifica disponibilità specifica per i posti richiesti
        if (validazioneFascia.postiDisponibili < postiRichiesti) {
            this.mostraMessaggio(`Disponibilità insufficiente. Posti disponibili: ${validazioneFascia.postiDisponibili}`, 'error');
            return;
        }

        // Crea la prenotazione
        const prenotazione = {
            id: Date.now(),
            nome: nome,
            posti: postiRichiesti,
            fasciaOraria: fasciaOraria,
            data: data,
            timestamp: new Date().toISOString()
        };

        // Invia all'API TypeScript
        try {
            const response = await fetch('http://localhost:3000/api/prenotazioni', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    nome: nome,
                    posti: postiRichiesti,
                    fasciaOraria: fasciaOraria,
                    data: data
                })
            });

            const result = await response.json();

            if (result.success) {
                // Aggiorna i dati locali con la risposta dell'API
                this.prenotazioni.push(result.data.prenotazione);
                const chiave = `${data}_${fasciaOraria}`;
                this.disponibilita[chiave] = result.data.disponibilitaAggiornata;

                // Aggiorna la UI
                this.aggiornaPrenotazioniAttive();
                this.aggiornaDisponibilita();
                this.mostraMessaggio(result.message, 'success');

                // Resetta il form
                document.getElementById('bookingForm').reset();
                this.impostaLimitiData(); // Reimposta la data di oggi
            } else {
                this.mostraMessaggio(result.error, 'error');
            }
        } catch (error) {
            console.error('Errore nell\'invio all\'API:', error);
            // Fallback a localStorage se API non disponibile
            this.salvaPrenotazione(prenotazione);
            const chiave = `${data}_${fasciaOraria}`;
            this.disponibilita[chiave] = (this.disponibilita[chiave] || 0) + postiRichiesti;
            this.aggiornaPrenotazioniAttive();
            this.aggiornaDisponibilita();
            this.mostraMessaggio(`Prenotazione confermata! ${postiRichiesti} posto/i per ${nome} il ${data} nella fascia ${fasciaOraria}`, 'success');
            document.getElementById('bookingForm').reset();
            this.impostaLimitiData(); // Reimposta la data di oggi
        }
    }

    // Gestisce il contatto
    gestisciContatto(evento) {
        evento.preventDefault();
        
        const nome = document.getElementById('contactNome').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const telefono = document.getElementById('contactTelefono').value.trim();
        const oggetto = document.getElementById('contactOggetto').value;
        const messaggio = document.getElementById('contactMessaggio').value.trim();

        // Validazione base
        if (!nome || !email || !oggetto || !messaggio) {
            this.mostraMessaggioContatto('Compila tutti i campi obbligatori', 'error');
            return;
        }

        // Validazione email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.mostraMessaggioContatto('Inserisci un\'email valida', 'error');
            return;
        }

        // Simula invio del messaggio
        setTimeout(() => {
            this.mostraMessaggioContatto('Messaggio inviato con successo! Ti risponderemo al più presto.', 'success');
            document.getElementById('contactForm').reset();
        }, 1000);
    }

    // Aggiorna la lista delle prenotazioni attive
    aggiornaPrenotazioniAttive() {
        const container = document.getElementById('prenotazioniAttive');
        if (!container) return;

        // Ordina le prenotazioni per data e fascia oraria
        const prenotazioniOrdinate = [...this.prenotazioni].sort((a, b) => {
            const dataA = new Date(a.data + ' ' + a.fasciaOraria.split('-')[0]);
            const dataB = new Date(b.data + ' ' + b.fasciaOraria.split('-')[0]);
            return dataA - dataB;
        });

        if (prenotazioniOrdinate.length === 0) {
            container.innerHTML = '<p>Nessuna prenotazione attiva</p>';
            return;
        }

        container.innerHTML = prenotazioniOrdinate.map(prenotazione => `
            <div class="booking-item">
                <div class="booking-info">
                    <div class="booking-title">${prenotazione.nome}</div>
                    <div class="booking-details">
                        ${prenotazione.posti} posto/i - ${prenotazione.data} - ${prenotazione.fasciaOraria}
                    </div>
                </div>
                <button class="btn btn-danger" onclick="bookingSystem.eliminaPrenotazione(${prenotazione.id})">
                    Elimina
                </button>
            </div>
        `).join('');
    }

    // Aggiorna la visualizzazione della disponibilità
    aggiornaDisponibilita() {
        const data = document.getElementById('data').value;
        const fasciaOraria = document.getElementById('fasciaOraria').value;
        
        const numeroElement = document.getElementById('disponibilitaNumero');
        const barraElement = document.getElementById('disponibilitaBar');
        
        if (!data || !fasciaOraria) {
            if (numeroElement) numeroElement.textContent = '24';
            if (barraElement) barraElement.style.width = '100%';
            return;
        }

        const chiave = `${data}_${fasciaOraria}`;
        const postiOccupati = this.disponibilita[chiave] || 0;
        const postiDisponibili = this.MAX_POSTI - postiOccupati;
        const percentualeDisponibile = (postiDisponibili / this.MAX_POSTI) * 100;

        if (numeroElement) {
            numeroElement.textContent = postiDisponibili;
        }
        
        if (barraElement) {
            barraElement.style.width = `${percentualeDisponibile}%`;
            
            // Cambia colore in base alla disponibilità
            barraElement.className = 'availability-fill';
            if (postiDisponibili <= 5) {
                barraElement.classList.add('low');
            } else if (postiDisponibili <= 12) {
                barraElement.classList.add('medium');
            } else {
                barraElement.classList.add('high');
            }
        }
    }

    // Elimina una prenotazione
    async eliminaPrenotazione(id) {
        if (!confirm('Sei sicuro di voler eliminare questa prenotazione?')) {
            return;
        }

        // Invia richiesta all'API TypeScript
        try {
            const response = await fetch(`http://localhost:3000/api/prenotazioni?id=${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                // Aggiorna i dati locali
                const prenotazioneIndex = this.prenotazioni.findIndex(p => p.id === id);
                if (prenotazioneIndex !== -1) {
                    const prenotazione = this.prenotazioni[prenotazioneIndex];
                    this.prenotazioni.splice(prenotazioneIndex, 1);
                    
                    const chiave = `${prenotazione.data}_${prenotazione.fasciaOraria}`;
                    this.disponibilita[chiave] = result.data.disponibilitaAggiornata;
                }

                // Aggiorna la UI
                this.aggiornaPrenotazioniAttive();
                this.aggiornaDisponibilita();
                this.mostraMessaggio('Prenotazione eliminata con successo', 'success');
            } else {
                this.mostraMessaggio(result.error, 'error');
            }
        } catch (error) {
            console.error('Errore nell\'eliminazione via API:', error);
            // Fallback a localStorage se API non disponibile
            const prenotazioneIndex = this.prenotazioni.findIndex(p => p.id === id);
            if (prenotazioneIndex === -1) {
                this.mostraMessaggio('Prenotazione non trovata', 'error');
                return;
            }

            const prenotazione = this.prenotazioni[prenotazioneIndex];
            this.prenotazioni.splice(prenotazioneIndex, 1);
            const chiave = `${prenotazione.data}_${prenotazione.fasciaOraria}`;
            this.disponibilita[chiave] = Math.max(0, (this.disponibilita[chiave] || 0) - prenotazione.posti);

            localStorage.setItem('prenotazioni', JSON.stringify(this.prenotazioni));
            localStorage.setItem('disponibilita', JSON.stringify(this.disponibilita));

            this.aggiornaPrenotazioniAttive();
            this.aggiornaDisponibilita();
            this.mostraMessaggio('Prenotazione eliminata con successo', 'success');
        }
    }

    // Resetta tutte le prenotazioni (per test)
    resettaPrenotazioni() {
        if (confirm('Sei sicuro di voler eliminare tutte le prenotazioni?')) {
            this.prenotazioni = [];
            this.disponibilita = {};
            localStorage.removeItem('prenotazioni');
            localStorage.removeItem('disponibilita');
            this.aggiornaPrenotazioniAttive();
            this.aggiornaDisponibilita();
            this.mostraMessaggio('Tutte le prenotazioni sono state eliminate', 'success');
        }
    }
}

// Inizializza il sistema quando il DOM è caricato
document.addEventListener('DOMContentLoaded', () => {
    window.bookingSystem = new BookingSystem();
    
    // Aggiungi pulsante di reset (solo per sviluppo)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const resetBtn = document.createElement('button');
        resetBtn.textContent = 'Reset Prenotazioni';
        resetBtn.className = 'btn btn-danger';
        resetBtn.style.cssText = 'position: fixed; bottom: 20px; right: 20px; z-index: 9999;';
        resetBtn.onclick = () => bookingSystem.resettaPrenotazioni();
        document.body.appendChild(resetBtn);
    }
});
