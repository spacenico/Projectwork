'use client'

import { useState, useEffect } from 'react'
import type { Prenotazione, ValidationResult } from '@/types/prenotazione'

const MAX_POSTI = 24
const FASCE_ORARIE = [
  '09:00-11:00',
  '11:00-13:00',
  '14:00-16:00',
  '16:00-18:00',
  '18:00-20:00'
]

export default function BookingForm() {
  const [formData, setFormData] = useState({
    nome: '',
    posti: 1,
    fasciaOraria: '',
    data: ''
  })
  const [disponibilita, setDisponibilita] = useState<Record<string, number>>({})
  const [messaggio, setMessaggio] = useState('')

  useEffect(() => {
    // Carica disponibilità dal localStorage
    const salvata = localStorage.getItem('disponibilita')
    if (salvata) {
      setDisponibilita(JSON.parse(salvata))
    }
  }, [])

  const validaPosti = (posti: number): ValidationResult => {
    if (typeof posti !== 'number' || isNaN(posti)) {
      return { valido: false, messaggio: 'Il numero di posti deve essere un valore numerico valido' }
    }
    if (posti <= 0) {
      return { valido: false, messaggio: 'Il numero di posti deve essere maggiore di 0' }
    }
    if (posti > MAX_POSTI) {
      return { valido: false, messaggio: 'Disponibilità insufficiente' }
    }
    return { valido: true, messaggio: '' }
  }

  const validaFasciaOraria = (fascia: string, data: string): ValidationResult => {
    if (typeof fascia !== 'string' || !fascia.trim()) {
      return { valido: false, messaggio: 'Selezionare una fascia oraria valida' }
    }
    if (!FASCE_ORARIE.includes(fascia)) {
      return { valido: false, messaggio: 'Sala non disponibile' }
    }
    
    const chiave = `${data}_${fascia}`
    const postiOccupati = disponibilita[chiave] || 0
    const postiDisponibili = MAX_POSTI - postiOccupati
    
    if (postiDisponibili <= 0) {
      return { valido: false, messaggio: 'Sala non disponibile per questa fascia oraria' }
    }
    
    return { valido: true, messaggio: '', postiDisponibili }
  }

  const validaData = (data: string): ValidationResult => {
    if (!data) {
      return { valido: false, messaggio: 'Selezionare una data' }
    }
    
    const oggi = new Date()
    const dataPrenotazione = new Date(data)
    const dataMassima = new Date(oggi)
    dataMassima.setMonth(dataMassima.getMonth() + 1)
    
    if (dataPrenotazione > dataMassima) {
      return { valido: false, messaggio: 'Non è possibile prenotare con più di 1 mese di anticipo' }
    }
    
    return { valido: true, messaggio: '' }
  }

  const calcolaDisponibilita = () => {
    if (!formData.data || !formData.fasciaOraria) return
    
    const chiave = `${formData.data}_${formData.fasciaOraria}`
    const postiOccupati = disponibilita[chiave] || 0
    const postiDisponibili = MAX_POSTI - postiOccupati
    
    const percentuale = (postiDisponibili / MAX_POSTI) * 100
    let colore = 'text-green-600'
    
    if (percentuale < 25) {
      colore = 'text-red-600'
    } else if (percentuale < 50) {
      colore = 'text-yellow-600'
    }
    
    return { postiDisponibili, percentuale, colore }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessaggio('')

    // Validazioni
    const validazioneNome = formData.nome.trim() ? { valido: true, messaggio: '' } : { valido: false, messaggio: 'Inserire il nome completo' }
    const validazioneData = validaData(formData.data)
    const validazionePosti = validaPosti(formData.posti)
    const validazioneFascia = validaFasciaOraria(formData.fasciaOraria, formData.data)

    if (!validazioneNome.valido || !validazioneData.valido || !validazionePosti.valido || !validazioneFascia.valido) {
      setMessaggio(validazioneNome.messaggio || validazioneData.messaggio || validazionePosti.messaggio || validazioneFascia.messaggio || 'Errore di validazione')
      return
    }

    // Verifica disponibilità specifica
    if (validazioneFascia.postiDisponibili !== undefined && validazioneFascia.postiDisponibili < formData.posti) {
      setMessaggio(`Disponibilità insufficiente. Posti disponibili: ${validazioneFascia.postiDisponibili}`)
      return
    }

    // Crea prenotazione
    const prenotazione: Prenotazione = {
      id: Date.now(),
      nome: formData.nome.trim(),
      posti: formData.posti,
      fasciaOraria: formData.fasciaOraria,
      data: formData.data,
      timestamp: new Date().toISOString()
    }

    // Salva prenotazione
    const prenotazioniEsistenti = JSON.parse(localStorage.getItem('prenotazioni') || '[]')
    prenotazioniEsistenti.push(prenotazione)
    localStorage.setItem('prenotazioni', JSON.stringify(prenotazioniEsistenti))

    // Aggiorna disponibilità
    const chiave = `${formData.data}_${formData.fasciaOraria}`
    const nuovaDisponibilita = {
      ...disponibilita,
      [chiave]: (disponibilita[chiave] || 0) + formData.posti
    }
    setDisponibilita(nuovaDisponibilita)
    localStorage.setItem('disponibilita', JSON.stringify(nuovaDisponibilita))

    // Successo
    setMessaggio(`Prenotazione confermata! ${formData.posti} posto/i per ${formData.nome} il ${formData.data} nella fascia ${formData.fasciaOraria}`)
    
    // Reset form
    setFormData({
      nome: '',
      posti: 1,
      fasciaOraria: '',
      data: ''
    })
  }

  const disponibilitaCorrente = calcolaDisponibilita()

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
        Modulo di Prenotazione
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
            Nome completo:
          </label>
          <input
            type="text"
            id="nome"
            value={formData.nome}
            onChange={(e) => setFormData({...formData, nome: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Inserisci il tuo nome"
            required
          />
        </div>
        
        <div>
          <label htmlFor="posti" className="block text-sm font-medium text-gray-700 mb-2">
            Numero di posti richiesti:
          </label>
          <input
            type="number"
            id="posti"
            value={formData.posti}
            onChange={(e) => setFormData({...formData, posti: parseInt(e.target.value) || 1})}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min="1"
            max={MAX_POSTI}
            required
          />
        </div>
        
        <div>
          <label htmlFor="fasciaOraria" className="block text-sm font-medium text-gray-700 mb-2">
            Fascia oraria:
          </label>
          <select
            id="fasciaOraria"
            value={formData.fasciaOraria}
            onChange={(e) => setFormData({...formData, fasciaOraria: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Seleziona una fascia oraria</option>
            {FASCE_ORARIE.map(fascia => (
              <option key={fascia} value={fascia}>{fascia}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="data" className="block text-sm font-medium text-gray-700 mb-2">
            Data:
          </label>
          <input
            type="date"
            id="data"
            value={formData.data}
            onChange={(e) => setFormData({...formData, data: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min={new Date().toISOString().split('T')[0]}
            max={new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0]}
            required
          />
        </div>
        
        {/* Disponibilità in tempo reale */}
        {disponibilitaCorrente && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-4">
              <div className={`text-3xl font-bold ${disponibilitaCorrente.colore}`}>
                {disponibilitaCorrente.postiDisponibili}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-800">Posti disponibili</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${disponibilitaCorrente.percentuale}%` }}
                  />
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {disponibilitaCorrente.postiDisponibili} di {MAX_POSTI} posti liberi ({Math.round(disponibilitaCorrente.percentuale)}%)
                </div>
              </div>
            </div>
          </div>
        )}
        
        {messaggio && (
          <div className={`mt-4 p-3 rounded-lg border-l-4 ${
            messaggio.includes('confermata') 
              ? 'bg-green-100 text-green-800 border-green-500' 
              : 'bg-red-100 text-red-800 border-red-500'
          }`}>
            {messaggio}
          </div>
        )}
        
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Prenota Ora
        </button>
      </form>
    </div>
  )
}
