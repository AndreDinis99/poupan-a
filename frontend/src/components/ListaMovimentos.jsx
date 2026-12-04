import { formatarData, formatarEuro } from '../utils/formatar.js'
import { IconeApagar, IconeEditar, IconeLista } from './Icones.jsx'

export default function ListaMovimentos({ movimentos, onEditar, onApagar }) {
  if (movimentos.length === 0) {
    return (
      <div className="vazio vazio-destaque">
        <IconeLista tamanho={28} />
        <p>Ainda não há movimentos neste mês.</p>
      </div>
    )
  }

  return (
    <div className="tabela-envolvente">
      <table className="tabela">
        <thead>
          <tr>
            <th>Data</th>
            <th>Descrição</th>
            <th>Categoria</th>
            <th className="direita">Valor</th>
            <th className="coluna-acoes">
              <span className="so-leitor">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {movimentos.map((m) => {
            const receita = m.tipo === 'Receita'
            return (
              <tr key={m.id}>
                <td className="nowrap data">{formatarData(m.data)}</td>
                <td className="descricao">{m.descricao}</td>
                <td>
                  <span className={`etiqueta ${receita ? 'etiqueta-receita' : 'etiqueta-despesa'}`}>
                    {m.categoria}
                  </span>
                </td>
                <td className={`direita nowrap valor ${receita ? 'positivo' : 'negativo'}`}>
                  {receita ? '+' : '−'} {formatarEuro(m.valor)}
                </td>
                <td className="acoes">
                  <button
                    type="button"
                    className="botao-acao"
                    onClick={() => onEditar(m)}
                    aria-label={`Editar "${m.descricao}"`}
                    title="Editar"
                  >
                    <IconeEditar tamanho={16} />
                  </button>
                  <button
                    type="button"
                    className="botao-acao perigo"
                    onClick={() => onApagar(m)}
                    aria-label={`Apagar "${m.descricao}"`}
                    title="Apagar"
                  >
                    <IconeApagar tamanho={16} />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
