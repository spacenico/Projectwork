'use client'

import { useState, useEffect } from 'react'
import BookingForm from '@/components/BookingForm'
import BookingList from '@/components/BookingList'

export default function Home() {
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
      <section className="hero bg-white rounded-2xl shadow-lg p-8 mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          Benvenuto nello Spazio Studio Condiviso
        </h1>
        <p className="text-gray-600 text-lg mb-6">
          Il luogo ideale per studiare e lavorare in tranquillità
        </p>
        <a 
          href="/prenotazione" 
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Prenota il tuo posto
        </a>
      </section>

      <section className="features mb-8">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Perché scegliere il nostro spazio?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="feature-card bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Ambiente Silenzioso
            </h3>
            <p className="text-gray-600">
              Spazio ottimizzato per la concentrazione e lo studio
            </p>
          </div>
          <div className="feature-card bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Connessione Wi-Fi
            </h3>
            <p className="text-gray-600">
              Internet veloce e stabile per tutte le tue esigenze
            </p>
          </div>
          <div className="feature-card bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Prenotazione Semplice
            </h3>
            <p className="text-gray-600">
              Prenota facilmente il tuo posto con pochi click
            </p>
          </div>
        </div>
      </section>

      <section className="current-bookings bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
          Prenotazioni Attive
        </h2>
        <BookingList prenotazioni={prenotazioni} onUpdate={setPrenotazioni} />
      </section>
    </div>
  )
}

import type { Prenotazione } from '@/types/prenotazione'
