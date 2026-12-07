import { useState } from "react";
import { Link, NavLink, useMatch, useNavigate } from "react-router-dom";
import { supabase } from "../supabase.js";

function Encabezado({ titulo, session }) {
  const enDetalle = Boolean(useMatch("/tour/:id"));
  const esPersonal = session?.user?.app_metadata?.rol === "personal";
  const navigate = useNavigate();

  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [mensaje, setMensaje] = useState("");

  async function cerrarSesion() {
    setCerrandoSesion(true);
    setMensaje("");

    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });

      if (error) throw error;

      navigate("/", { replace: true });
    } catch {
      setMensaje("No se pudo confirmar el cierre de sesión. Intenta de nuevo.");
    } finally {
      setCerrandoSesion(false);
    }
  }

  return (
    <header className="barra-verde">
      <nav className="contenedor encabezado" aria-label="Menú principal">
        <Link className="encabezado-marca" to="/">
          {titulo}
        </Link>

        <div className="encabezado-menu">
          <NavLink to="/" end>
            Inicio
          </NavLink>

          <NavLink
            to="/tours"
            className={({ isActive }) => (isActive || enDetalle ? "active" : "")}
            aria-current={enDetalle ? "location" : undefined}
          >
            Tours
          </NavLink>

          {esPersonal && <NavLink to="/nuevo">Registrar tour</NavLink>}

          {session && <NavLink to="/reservas">Reservas</NavLink>}

          {session ? (
            <button
              type="button"
              className="btn btn-link p-0 text-white text-decoration-none"
              onClick={cerrarSesion}
              disabled={cerrandoSesion}
            >
              {cerrandoSesion ? "Cerrando sesión…" : "Cerrar sesión"}
            </button>
          ) : (
            <NavLink to="/login">Iniciar sesión</NavLink>
          )}

          {mensaje && <span role="alert">{mensaje}</span>}
        </div>
      </nav>
    </header>
  );
}

export default Encabezado;
