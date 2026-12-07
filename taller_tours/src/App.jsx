import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import Encabezado from "./components/encabezado";
import Pie from "./components/pie";
import Inicio from "./pages/inicio";
import Tours from "./pages/tours";
import DetalleTour from "./pages/detalleTour";
import Reserva from "./pages/reserva";
import RegistrarTour from "./pages/registrarTour";
import ResumenReserva from "./pages/resumenReserva";
import NoEncontrada from "./pages/noEncontrada";
import Login from "./pages/login";
import Reservas from "./pages/reservas";
import { supabase } from "./supabase.js";

function RequiereSesion({ session, soloPersonal = false }) {
  const { pathname, search, hash } = useLocation();

  if (session === undefined) {
    return <p role="status">Verificando sesión…</p>;
  }

  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: pathname + search + hash }}
      />
    );
  }

  if (soloPersonal && session.user?.app_metadata?.rol !== "personal") {
    return (
      <p className="alert alert-warning m-3" role="alert">
        Solo el personal puede registrar tours.
      </p>
    );
  }

  return <Outlet />;
}

function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_evento, nuevaSesion) => {
        setSession(nuevaSesion);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <div className="aplicacion">
        <Encabezado titulo="Turismo Imbabura" session={session} />

        <main>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/tours" element={<Tours />} />
            <Route path="/tour/:id" element={<DetalleTour />} />
            <Route path="/tours/:id" element={<DetalleTour />} />
            <Route path="/login" element={<Login />} />

            <Route element={<RequiereSesion session={session} />}>
              <Route path="/reserva" element={<Reserva />} />
              <Route path="/reserva/:id" element={<Reserva />} />
              <Route path="/resumenReserva" element={<ResumenReserva />} />
              <Route path="/reservas" element={<Reservas />} />
            </Route>

            <Route element={<RequiereSesion session={session} soloPersonal />}>
              <Route path="/nuevo" element={<RegistrarTour session={session} />} />
            </Route>

            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        </main>

        <Pie />
      </div>
    </BrowserRouter>
  );
}

export default App;
