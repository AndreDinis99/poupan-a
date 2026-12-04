import { formatarEuro } from '../utils/formatar.js'
import { IconeCarteira, IconeDescida, IconePorquinho, IconeSubida } from './Icones.jsx'

// Três cartões (receitas, despesas, saldo).
// variante="total": saldo em destaque (cartão grande com gradiente).
// variante="mes": cartões compactos, todos ao mesmo nível.
export default function CartoesResumo({ receitas, despesas, saldo, rotuloSaldo = 'Saldo', variante = 'mes' }) {
  const negativo = saldo < 0
  const destaque = variante === 'total'

  const cartaoSaldo = destaque ? (
    <div className={`cartao cartao-destaque ${negativo ? 'em-falta' : ''}`}>
      <div className="cartao-topo">
        <span className="cartao-rotulo">{rotuloSaldo}</span>
        <span className="cartao-icone">
          <IconePorquinho tamanho={22} />
        </span>
      </div>
      <span className="cartao-valor">{formatarEuro(saldo)}</span>
      <span className="cartao-nota">
        {negativo ? 'Gastou mais do que recebeu' : 'Receitas menos despesas, desde o início'}
      </span>
    </div>
  ) : (
    <div className="cartao">
      <div className="cartao-topo">
        <span className="cartao-rotulo">{rotuloSaldo}</span>
        <span className={`cartao-icone ${negativo ? 'icone-despesa' : 'icone-saldo'}`}>
          <IconeCarteira tamanho={18} />
        </span>
      </div>
      <span className={`cartao-valor ${negativo ? 'negativo' : 'positivo'}`}>{formatarEuro(saldo)}</span>
    </div>
  )

  return (
    <div className={`cartoes ${destaque ? 'cartoes-total' : 'cartoes-mes'}`}>
      {destaque && cartaoSaldo}
      <div className="cartao">
        <div className="cartao-topo">
          <span className="cartao-rotulo">Receitas</span>
          <span className="cartao-icone icone-receita">
            <IconeSubida tamanho={18} />
          </span>
        </div>
        <span className="cartao-valor positivo">{formatarEuro(receitas)}</span>
      </div>
      <div className="cartao">
        <div className="cartao-topo">
          <span className="cartao-rotulo">Despesas</span>
          <span className="cartao-icone icone-despesa">
            <IconeDescida tamanho={18} />
          </span>
        </div>
        <span className="cartao-valor negativo">{formatarEuro(despesas)}</span>
      </div>
      {!destaque && cartaoSaldo}
    </div>
  )
}
