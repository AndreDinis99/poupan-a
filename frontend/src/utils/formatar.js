const formatoEuro = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })
const formatoMes = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' })

export const formatarEuro = (valor) => formatoEuro.format(Number(valor) || 0)

// "2026-12-03" -> "03/12/2026" (sem passar por Date, para evitar problemas de fuso horário)
export function formatarData(iso) {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

// (2026, 12) -> "Dezembro de 2026"
export function nomeDoMes(ano, mes) {
  const texto = formatoMes.format(new Date(ano, mes - 1, 1))
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Data de hoje em "aaaa-mm-dd" (hora local)
export function hojeIso() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// Aceita "12,50" ou "12.50"
export function lerValor(texto) {
  const limpo = String(texto).trim().replace(/\s/g, '').replace(',', '.')
  return limpo === '' ? NaN : Number(limpo)
}
