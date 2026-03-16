import './Header.css'
import { NavLink } from 'react-router-dom'

function Header() {
  return (
    <header className="Header">

    <div className='header-container'>
            {/* Logo */}
      <NavLink className="logo" to="/" end>
        <span className="logo-dot" />
        <span className="logo-text">Avis de Retard</span>
      </NavLink>

      {/* Nav */}
      <nav>
        <ul>
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Remorques
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/new-truck"
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Ajouter remorque
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/new-client"
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Ajouter client
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/send-email"
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Envoyer avis
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>

    </header>
  )
}

export default Header

// import './Header.css'
// import { NavLink } from 'react-router-dom'

// function Header() {
//   return (
//     <div className='Header'>
//         <h1>LES AVIS DE RETARD</h1>
//         <nav>
//             <ul>
//                 <li>
//                   <NavLink className='active' to="/" end>Trucks</NavLink>
//                 </li>
//                 <li>
//                   <NavLink to="/new-truck">Add Truck</NavLink>
//                 </li>
//                 <li>
//                   <NavLink to="/new-client">Add client</NavLink>
//                 </li>
//                 <li>
//                   <NavLink to="/send-email">Send Email</NavLink>
//                 </li>
//             </ul>
//         </nav>
//     </div>
//   )
// }

// export default Header