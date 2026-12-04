// Pequeno cliente para a API do backend (/api é encaminhado pelo proxy do Vite).

export class ErroApi extends Error {
  constructor(mensagem, erros = {}) {
    super(mensagem)
    this.erros = erros // { campo: ['mensagem', ...] }
  }
}

async function pedido(caminho, opcoes = {}) {
  let resposta
  try {
    resposta = await fetch(`/api${caminho}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes,
    })
  } catch {
    throw new ErroApi('Não foi possível ligar ao servidor. Confirme que o backend está a correr.')
  }

  if (resposta.status === 204) return null

  const corpo = await resposta.json().catch(() => null)

  if (!resposta.ok) {
    if (resposta.status === 400 && corpo?.errors) {
      throw new ErroApi('Existem campos com erros.', corpo.errors)
    }
    if (resposta.status === 404) throw new ErroApi('O registo não foi encontrado.')
    throw new ErroApi('Ocorreu um erro inesperado. Tente novamente.')
  }

  return corpo
}

export const api = {
  categorias: (tipo) => pedido(`/categorias${tipo ? `?tipo=${tipo}` : ''}`),
  movimentos: (ano, mes) => pedido(`/movimentos?ano=${ano}&mes=${mes}`),
  resumo: (ano, mes) => pedido(`/resumo?ano=${ano}&mes=${mes}`),
  criarMovimento: (dados) => pedido('/movimentos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarMovimento: (id, dados) =>
    pedido(`/movimentos/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  apagarMovimento: (id) => pedido(`/movimentos/${id}`, { method: 'DELETE' }),
}
