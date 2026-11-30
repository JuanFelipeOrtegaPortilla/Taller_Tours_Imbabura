import { Link, NavLink, useMatch } from "react-router-dom";
function Encabezado({ titulo }) {
  const enDetalle = Boolean(useMatch("/tour/:id"));
  const enResumen = Boolean(useMatch("/resumenReserva"));
  return (
    <header className="barra-verde">
      <nav className="contenedor encabezado" aria-label="Menú principal">
        <Link className="encabezado-marca" to="/">
          {titulo}
        </Link>

        <div className="encabezado-menu">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink
            to="/tours"
            className={({ isActive }) => (isActive || enDetalle ? "active" : "")}
            aria-current={enDetalle ? "location" : undefined}
          >
            Tours
          </NavLink>

          <NavLink
            to="/reserva"
            className={({ isActive }) => (isActive || enResumen ? "active" : "")}
            aria-current={enResumen ? "location" : undefined}
          >
            Reserva
          </NavLink>
          <NavLink to="/nuevo">Registrar tour</NavLink>

        </div>
      </nav>
    </header>
  );
}

export default Encabezado;