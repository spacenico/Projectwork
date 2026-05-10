'use client'

import { useState, useEffect } from 'react'
import BookingForm from '@/components/BookingForm'
import BookingList from '@/components/BookingList'
import type { Prenotazione } from '@/types/prenotazione'

export default function Prenotazione() {
  const [prenotazioni, setPrenotazioni] = useState<Prenotazione[]>([])

  useEffect(() => {
    // Carica prenotazioni dal localStorage
    const salvate = localStorage.getItem('prenotazioni')
    if (salvate) {
      setPrenotazioni(JSON.parse(salvate))
    }
  }, [])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Prenotazione Posti
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="lg:col-span-1">
            <BookingForm />
          </div>
          
          <div className="lg:col-span-1">
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  Informazioni Utili
                </h2>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      Disponibilità
                    </h3>
                    <p className="text-gray-700">
                      <strong>Posti totali disponibili:</strong> 24
                    </p>
                    <p className="text-gray-700">
                      <strong>Prenotazione massima:</strong> 24 posti
                    </p>
                    <p className="text-gray-700">
                      <strong>Anticipo massimo:</strong> 1 mese
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      Fasce Orarie
                    </h3>
                    <ul className="space-y-1 text-gray-700">
                      <li>09:00 - 11:00</li>
                      <li>11:00 - 13:00</li>
                      <li>14:00 - 16:00</li>
                      <li>16:00 - 18:00</li>
                      <li>18:00 - 20:00</li>
                    </ul>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      Regole
                    </h3>
                    <ul className="space-y-1 text-gray-700">
                      <li>Rispetta il silenzio</li>
                      <li>Mantieni pulito lo spazio</li>
                      <li>Rispetta gli orari</li>
                      <li>Cancella se non puoi venire</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Prenotazioni Attive
            </h2>
            <BookingList prenotazioni={prenotazioni} onUpdate={setPrenotazioni} />
          </div>
        </div>
      </div>
    </div>
  )
}
