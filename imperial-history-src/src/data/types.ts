export type DynastyId = 'japan' | 'goryeo' | 'joseon'

export interface Monarch {
  order: number
  name: string
  altName?: string
  hanja: string
  reignStart: number
  reignEnd: number
  birth?: number
  death?: number
  parentOrder?: number
  notes?: string
  era?: string
}

export interface Dynasty {
  id: DynastyId
  label: string
  subtitle: string
  flag: string
  color: string
  monarchs: Monarch[]
}
