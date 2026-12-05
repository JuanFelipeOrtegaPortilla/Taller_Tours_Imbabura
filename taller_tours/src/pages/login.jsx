import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../supabase.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  async function iniciarSesion(evento) {
    evento.preventDefault();
    setMensaje("");
    setCargando(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        const mensajes = {
          invalid_credentials: "El correo o la contraseña son incorrectos.",
          email_not_confirmed: "Confirma tu correo antes de iniciar sesión.",
          over_request_rate_limit: "Espera un momento y vuelve a intentarlo.",
        };

        setMensaje(
          mensajes[error?.code] || "No pudimos iniciar sesión. Intenta de nuevo."
        );
        return;
      }

      const destino = location.state?.desde;
      const esRutaInterna =
        typeof destino === "string" &&
        destino.startsWith("/") &&
        !destino.startsWith("//") &&
        !destino.includes("\\");
      navigate(esRutaInterna ? destino : "/tours", { replace: true });
    } catch {
      setMensaje("No pudimos conectar con el servicio. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-pagina container d-flex justify-content-center px-3 py-5">
      <section
        className="card w-100 rounded-4 bg-white"
        style={{ maxWidth: "26rem", borderColor: "#cbdad1", color: "#142b21" }}
        aria-labelledby="login-titulo"
      >
        <div className="card-body p-3 p-sm-4 p-md-5">
          <h1 id="login-titulo" className="h2 mb-4">Iniciar sesión</h1>

          <form onSubmit={iniciarSesion} className="mb-4">
            <div className="mb-3">
              <label htmlFor="login-correo" className="form-label">
                Correo electrónico
              </label>
              <input
                id="login-correo"
                type="email"
                className="form-control border-secondary"
                autoComplete="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="login-clave" className="form-label">
                Contraseña
              </label>
              <input
                id="login-clave"
                type="password"
                className="form-control border-secondary"
                autoComplete="current-password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                required
              />
            </div>

            {mensaje && (
              <p role="alert" className="alert alert-danger py-2">
                {mensaje}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-success w-100 py-2"
              style={{
                "--bs-btn-bg": "#20543d",
                "--bs-btn-border-color": "#20543d",
                "--bs-btn-hover-bg": "#18432f",
                "--bs-btn-hover-border-color": "#18432f",
                "--bs-btn-disabled-bg": "#20543d",
                "--bs-btn-disabled-border-color": "#20543d",
              }}
              disabled={cargando}
            >
              {cargando ? "Ingresando…" : "Ingresar"}
            </button>
          </form>

          <Link to="/tours" style={{ color: "#20543d" }}>
            Volver a los tours
          </Link>
        </div>
      </section>
    </div>
  );
}
