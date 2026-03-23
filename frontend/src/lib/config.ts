export const ALL_STORES = ['Fábrica', 'Lisboa', 'Sintra', 'Cascais', 'Setúbal', 'Almada']

export const PRODUCT_CATEGORIES = [
  { label: 'Cabeceiras', tag: '#OR Cabeceiras' },
  { label: 'Sofás', tag: '#OR Sofá' },
  { label: 'Camas', tag: '#OR Cama' },
  { label: 'Sommiers', tag: '#OR Sommier' },
  { label: 'Mesas de Jantar', tag: '#OR Mesa jantar' },
  { label: 'Mesas de Cabeceira', tag: '#OR mesa de cabeceira' },
  { label: 'Aparadores', tag: '#OR aparador' },
]

export const N8N_WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL ||
  'https://your-n8n-instance.com/webhook/orcamentos'
