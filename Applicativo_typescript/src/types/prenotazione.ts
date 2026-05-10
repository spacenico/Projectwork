export interface Prenotazione {
  id: number
  nome: string
  posti: number
  fasciaOraria: string
  data: string
  timestamp: string
}

export interface Disponibilita {
  [key: string]: number
}

export interface ValidationResult {
  valido: boolean
  messaggio: string
  postiDisponibili?: number
}
