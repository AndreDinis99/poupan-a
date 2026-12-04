import { Link, NavLink, Outlet } from 'react-router'
import { IconePainel, IconePorquinho } from './Icones.jsx'

export default function Layout() {
  return (
    <div className="app">
      <aside className="barra-lateral">
        <Link to="/" className="marca">
          <span className="marca-icone">
            <IconePorquinho tamanho={22} />
          </span>
          <span>Poupança</span>
        </Link>

        <nav className="navegacao" aria-label="Navegação principal">
          <NavLink to="/" end className="navegacao-item">
            <IconePainel tamanho={18} />
            <span>Resumo</span>
          </NavLink>
        </nav>

        <p className="barra-lateral-rodape">As suas finanças pessoais</p>
      </aside>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  )
}
