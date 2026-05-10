'use client'

import { useState } from 'react'
import type { Prenotazione } from '@/types/prenotazione'

interface BookingListProps {
  prenotazioni: Prenotazione[]
  onUpdate: (prenotazioni: Prenotazione[]) => void
}

export default function BookingList({ prenotazioni, onUpdate }: BookingListProps) {
  const handleElimina = (id: number) => {
    if (!confirm('Sei sicuro di voler eliminare questa prenotazione?')) {
      return
    }

    const nuovePrenotazioni = prenotazioni.filter(p => p.id !== id)
    onUpdate(nuovePrenotazioni)
    
    // Salva nel localStorage
    localStorage.setItem('prenotazioni', JSON.stringify(nuovePrenotazioni))
  }

  const formatDate = (dataString: string) => {
    return new Date(dataString).toLocaleDateString('it-IT')
  }

  if (prenotazioni.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Nessuna prenotazione attiva
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {prenotazioni
        .sort((a, b) => {
          if (a.data !== b.data) return a.data.localeCompare(b.data)
          return a.fasciaOraria.localeCompare(b.fasciaOraria)
        })
        .map(prenotazione => (
          <div 
            key={prenotazione.id}
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow flex justify-between items-center"
          >
            <div className="flex-1">
              <div className="font-semibold text-gray-800">
                {prenotazione.nome} - {prenotazione.posti} posto/i
              </div>
              <div className="text-sm text-gray-600">
                Data: {formatDate(prenotazione.data)} | Fascia: {prenotazione.fasciaOraria}
              </div>
            </div>
            <button
              onClick={() => handleElimina(prenotazione.id)}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              🗑️ Elimina
            </button>
          </div>
        ))}
    </div>
  )
}
