import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api.js'
import CartoesResumo from '../components/CartoesResumo.jsx'
import ListaMovimentos from '../components/ListaMovimentos.jsx'
import MovimentoForm from '../components/MovimentoForm.jsx'
import {
  IconeAnterior,
  IconeCalendario,
  IconeMais,
  IconeSeguinte,
} from '../components/Icones.jsx'
import { formatarEuro, nomeDoMes } from '../utils/formatar.js'

function lerMes(searchParams) {
  const hoje = new Date()
  const ano = Number(searchParams.get('ano')) || hoje.getFullYear()
  const mes = Number(searchParams.get('mes'))
  return { ano, mes: mes >= 1 && mes <= 12 ? mes : hoje.getMonth() + 1 }
}

export default function ResumoMes() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { ano, mes } = lerMes(searchParams)

  const [categorias, setCategorias] = useState([])
  const [resumo, setResumo] = useState(null)
  const [movimentos, setMovimentos] = useState([])
  const [erro, setErro] = useState('')
  // null = fechado; { movimento } para editar; { tipo } para novo
  const [formulario, setFormulario] = useState(null)

  const carregar = useCallback(async () => {
    try {
      const [r, m] = await Promise.all([api.resumo(ano, mes), api.movimentos(ano, mes)])
      setErro('')
      setResumo(r)
      setMovimentos(m)
    } catch (e) {
      setErro(e.message)
    }
  }, [ano, mes])

  useEffect(() => {
    carregar()
  }, [carregar])

  useEffect(() => {
    api.categorias().then(setCategorias).catch((e) => setErro(e.message))
  }, [])

  function mudarMes(delta) {
    const d = new Date(ano, mes - 1 + delta, 1)
    setSearchParams({ ano: d.getFullYear(), mes: d.getMonth() + 1 })
  }

  function irParaMesAtual() {
    setSearchParams({})
  }

  async function apagar(m) {
    if (!window.confirm(`Tem a certeza que quer apagar este movimento?\n\n"${m.descricao}"`)) return
    try {
      await api.apagarMovimento(m.id)
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  const fecharFormulario = useCallback(() => setFormulario(null), [])

  const hoje = new Date()
  const eMesAtual = ano === hoje.getFullYear() && mes === hoje.getMonth() + 1
  const porCategoria = resumo?.mensal.porCategoria ?? []
  const despesasPorCategoria = porCategoria.filter((c) => c.tipo === 'Despesa')
  const receitasPorCategoria = porCategoria.filter((c) => c.tipo === 'Receita')

  return (
    <>
      <header className="pagina-topo">
        <div className="pagina-titulo">
          <h1>Resumo</h1>
          <p className="subtitulo">Receitas, despesas e poupança num só ecrã</p>
        </div>

        <div className="pagina-acoes">
          <div className="navegar-mes">
            <button className="botao-icone" onClick={() => mudarMes(-1)} aria-label="Mês anterior" title="Mês anterior">
              <IconeAnterior tamanho={18} />
            </button>
            <span className="mes-nome" aria-live="polite">
              <IconeCalendario tamanho={16} />
              {nomeDoMes(ano, mes)}
            </span>
            <button className="botao-icone" onClick={() => mudarMes(1)} aria-label="Mês seguinte" title="Mês seguinte">
              <IconeSeguinte tamanho={18} />
            </button>
            {!eMesAtual && (
              <button className="botao-ligeiro" onClick={irParaMesAtual}>
                Mês atual
              </button>
            )}
          </div>
          <div className="botoes-novo">
            <button className="botao despesa" onClick={() => setFormulario({ tipo: 'Despesa' })}>
              <IconeMais tamanho={16} />
              Nova despesa
            </button>
            <button className="botao receita" onClick={() => setFormulario({ tipo: 'Receita' })}>
              <IconeMais tamanho={16} />
              Nova receita
            </button>
          </div>
        </div>
      </header>

      {erro && (
        <div className="aviso-erro" role="alert">
          {erro}
        </div>
      )}

      {resumo && (
        <>
          <section className="bloco-totais" aria-labelledby="titulo-total">
            <div className="bloco-totais-cabecalho">
              <h2 id="titulo-total">Total acumulado</h2>
              <span className="subtitulo">Tudo o que registou até hoje</span>
            </div>
            <CartoesResumo
              variante="total"
              receitas={resumo.total.totalReceitas}
              despesas={resumo.total.totalDespesas}
              saldo={resumo.total.saldo}
              rotuloSaldo="Poupança total"
            />
          </section>

          <section className="bloco-totais" aria-labelledby="titulo-mes">
            <div className="bloco-totais-cabecalho">
              <h2 id="titulo-mes">Mês selecionado</h2>
              <span className="subtitulo">{nomeDoMes(ano, mes)}</span>
            </div>
            <CartoesResumo
              variante="mes"
              receitas={resumo.mensal.totalReceitas}
              despesas={resumo.mensal.totalDespesas}
              saldo={resumo.mensal.saldo}
              rotuloSaldo="Saldo do mês"
            />
          </section>
        </>
      )}

      <div className="grelha-painel">
        <section className="painel" aria-labelledby="titulo-movimentos">
          <div className="painel-cabecalho">
            <h2 id="titulo-movimentos">Movimentos</h2>
            <span className="contador">
              {movimentos.length} {movimentos.length === 1 ? 'registo' : 'registos'}
            </span>
          </div>
          <ListaMovimentos
            movimentos={movimentos}
            onEditar={(m) => setFormulario({ movimento: m })}
            onApagar={apagar}
          />
        </section>

        <div className="coluna-categorias">
          <TotaisCategoria
            titulo="Despesas por categoria"
            itens={despesasPorCategoria}
            total={resumo?.mensal.totalDespesas ?? 0}
            classe="negativo"
          />
          <TotaisCategoria
            titulo="Receitas por categoria"
            itens={receitasPorCategoria}
            total={resumo?.mensal.totalReceitas ?? 0}
            classe="positivo"
          />
        </div>
      </div>

      {formulario && (
        <MovimentoForm
          movimento={formulario.movimento}
          tipoInicial={formulario.tipo}
          categorias={categorias}
          onCancelar={fecharFormulario}
          onGuardado={() => {
            setFormulario(null)
            carregar()
          }}
        />
      )}
    </>
  )
}

function TotaisCategoria({ titulo, itens, total, classe }) {
  return (
    <section className="painel bloco-categoria">
      <div className="painel-cabecalho">
        <h2>{titulo}</h2>
        {itens.length > 0 && <span className={`contador ${classe}`}>{formatarEuro(total)}</span>}
      </div>
      {itens.length === 0 ? (
        <p className="vazio">Sem registos neste mês.</p>
      ) : (
        <ul>
          {itens.map((c) => {
            const percentagem = total > 0 ? (c.total / total) * 100 : 0
            return (
              <li key={c.categoria}>
                <div className="categoria-linha">
                  <span className="categoria-nome">{c.categoria}</span>
                  <span className="categoria-valor">
                    <span className={classe}>{formatarEuro(c.total)}</span>
                    <span className="percentagem">{Math.round(percentagem)}%</span>
                  </span>
                </div>
                <div className="barra">
                  <div className={`barra-preenchida ${classe}`} style={{ width: `${percentagem}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
