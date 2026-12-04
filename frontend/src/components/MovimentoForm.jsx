import { useEffect, useState } from 'react'
import { api, ErroApi } from '../api.js'
import { hojeIso, lerValor } from '../utils/formatar.js'
import { IconeFechar } from './Icones.jsx'

// Formulário (em janela modal) para criar ou editar um movimento.
export default function MovimentoForm({ movimento, tipoInicial, categorias, onGuardado, onCancelar }) {
  const aEditar = Boolean(movimento)
  const [tipo, setTipo] = useState(movimento?.tipo ?? tipoInicial ?? 'Despesa')
  const [valor, setValor] = useState(movimento ? String(movimento.valor).replace('.', ',') : '')
  const [data, setData] = useState(movimento?.data ?? hojeIso())
  const [categoriaId, setCategoriaId] = useState(movimento?.categoriaId ?? '')
  const [descricao, setDescricao] = useState(movimento?.descricao ?? '')
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [aGuardar, setAGuardar] = useState(false)

  const categoriasDoTipo = categorias.filter((c) => c.tipo === tipo)

  // As categorias dependem do tipo: ao mudar de tipo, a categoria escolhida deixa de valer.
  function mudarTipo(novo) {
    if (novo !== tipo) setCategoriaId('')
    setTipo(novo)
  }

  // Fechar com a tecla Escape
  useEffect(() => {
    const aoPremir = (e) => e.key === 'Escape' && onCancelar()
    window.addEventListener('keydown', aoPremir)
    return () => window.removeEventListener('keydown', aoPremir)
  }, [onCancelar])

  async function submeter(e) {
    e.preventDefault()
    setErros({})
    setErroGeral('')

    const valorNumero = lerValor(valor)
    const errosLocais = {}
    if (Number.isNaN(valorNumero)) errosLocais.valor = ['Indique um valor válido (ex.: 12,50).']
    if (!categoriaId) errosLocais.categoriaId = ['Escolha uma categoria.']
    if (!descricao.trim()) errosLocais.descricao = ['A descrição é obrigatória.']
    if (Object.keys(errosLocais).length > 0) {
      setErros(errosLocais)
      return
    }

    const dados = {
      tipo,
      valor: valorNumero,
      data,
      descricao: descricao.trim(),
      categoriaId: Number(categoriaId),
    }

    setAGuardar(true)
    try {
      if (aEditar) await api.atualizarMovimento(movimento.id, dados)
      else await api.criarMovimento(dados)
      onGuardado()
    } catch (err) {
      if (err instanceof ErroApi && Object.keys(err.erros).length > 0) setErros(err.erros)
      else setErroGeral(err.message)
    } finally {
      setAGuardar(false)
    }
  }

  const erro = (campo) => erros[campo]?.[0]

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onCancelar()}>
      <form
        className="modal"
        onSubmit={submeter}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-movimento"
      >
        <div className="modal-cabecalho">
          <h2 id="titulo-movimento">
            {aEditar ? 'Editar movimento' : tipo === 'Receita' ? 'Nova receita' : 'Nova despesa'}
          </h2>
          <button type="button" className="botao-acao" onClick={onCancelar} aria-label="Fechar" title="Fechar">
            <IconeFechar tamanho={18} />
          </button>
        </div>

        <div className="campo">
          <span className="campo-rotulo">Tipo</span>
          <div className="seletor-tipo">
            {['Despesa', 'Receita'].map((t) => (
              <button
                type="button"
                key={t}
                className={`opcao-tipo ${tipo === t ? `ativo ${t.toLowerCase()}` : ''}`}
                aria-pressed={tipo === t}
                onClick={() => mudarTipo(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="linha">
          <label className="campo">
            <span className="campo-rotulo">Valor (€)</span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              autoFocus
            />
            {erro('valor') && <span className="erro">{erro('valor')}</span>}
          </label>

          <label className="campo">
            <span className="campo-rotulo">Data</span>
            <input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
            {erro('data') && <span className="erro">{erro('data')}</span>}
          </label>
        </div>

        <label className="campo">
          <span className="campo-rotulo">Categoria</span>
          <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">— Escolha uma categoria —</option>
            {categoriasDoTipo.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
          {erro('categoriaId') && <span className="erro">{erro('categoriaId')}</span>}
        </label>

        <label className="campo">
          <span className="campo-rotulo">Descrição</span>
          <textarea
            rows={3}
            maxLength={500}
            placeholder={tipo === 'Receita' ? 'Ex.: Salário de dezembro' : 'Ex.: Compras no supermercado'}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
          {erro('descricao') && <span className="erro">{erro('descricao')}</span>}
        </label>

        {erroGeral && <p className="erro erro-geral">{erroGeral}</p>}

        <div className="modal-acoes">
          <button type="button" className="botao secundario" onClick={onCancelar}>
            Cancelar
          </button>
          <button type="submit" className="botao" disabled={aGuardar}>
            {aGuardar ? 'A guardar…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  )
}
