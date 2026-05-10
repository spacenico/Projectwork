import { NextRequest, NextResponse } from 'next/server'

// Simulazione database - in produzione useresti un database reale
let prenotazioni: any[] = []
let disponibilita: any = {}

const MAX_POSTI = 24
const FASCE_ORARIE = ['09:00-11:00', '11:00-13:00', '14:00-16:00', '16:00-18:00', '18:00-20:00']

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: {
        prenotazioni,
        disponibilita,
        maxPosti: MAX_POSTI,
        fasceOrarie: FASCE_ORARIE
      }
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Errore nel caricare i dati' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nome, posti, fasciaOraria, data } = body

    // Validazioni
    if (!nome || !posti || !fasciaOraria || !data) {
      return NextResponse.json(
        { success: false, error: 'Tutti i campi sono obbligatori' },
        { status: 400 }
      )
    }

    if (typeof posti !== 'number' || posti <= 0 || posti > MAX_POSTI) {
      return NextResponse.json(
        { success: false, error: 'Numero di posti non valido' },
        { status: 400 }
      )
    }

    if (!FASCE_ORARIE.includes(fasciaOraria)) {
      return NextResponse.json(
        { success: false, error: 'Fascia oraria non valida' },
        { status: 400 }
      )
    }

    // Validazione data (massimo 1 mese di anticipo)
    const oggi = new Date()
    const dataPrenotazione = new Date(data)
    const dataMassima = new Date(oggi)
    dataMassima.setMonth(dataMassima.getMonth() + 1)

    if (dataPrenotazione > dataMassima) {
      return NextResponse.json(
        { success: false, error: 'Non è possibile prenotare con più di 1 mese di anticipo' },
        { status: 400 }
      )
    }

    // Verifica disponibilità
    const chiave = `${data}_${fasciaOraria}`
    const postiOccupati = disponibilita[chiave] || 0
    const postiDisponibili = MAX_POSTI - postiOccupati

    if (postiDisponibili < posti) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Disponibilità insufficiente. Posti disponibili: ${postiDisponibili}` 
        },
        { status: 400 }
      )
    }

    // Crea prenotazione
    const prenotazione = {
      id: Date.now(),
      nome: nome.trim(),
      posti,
      fasciaOraria,
      data,
      timestamp: new Date().toISOString()
    }

    // Salva prenotazione
    prenotazioni.push(prenotazione)

    // Aggiorna disponibilità
    disponibilita[chiave] = (disponibilita[chiave] || 0) + posti

    return NextResponse.json({
      success: true,
      data: {
        prenotazione,
        disponibilitaAggiornata: disponibilita[chiave],
        postiDisponibili: MAX_POSTI - disponibilita[chiave]
      },
      message: `Prenotazione confermata! ${posti} posto/i per ${nome} il ${data} nella fascia ${fasciaOraria}`
    })

  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Errore nella prenotazione' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID prenotazione mancante' },
        { status: 400 }
      )
    }

    const prenotazioneIndex = prenotazioni.findIndex(p => p.id === parseInt(id))
    
    if (prenotazioneIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Prenotazione non trovata' },
        { status: 404 }
      )
    }

    const prenotazione = prenotazioni[prenotazioneIndex]

    // Rimuovi prenotazione
    prenotazioni.splice(prenotazioneIndex, 1)

    // Aggiorna disponibilità
    const chiave = `${prenotazione.data}_${prenotazione.fasciaOraria}`
    disponibilita[chiave] = Math.max(0, (disponibilita[chiave] || 0) - prenotazione.posti)

    return NextResponse.json({
      success: true,
      message: 'Prenotazione eliminata con successo',
      disponibilitaAggiornata: disponibilita[chiave]
    })

  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Errore nell\'eliminazione' },
      { status: 500 }
    )
  }
}
