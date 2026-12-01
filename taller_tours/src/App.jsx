import { BrowserRouter, Routes, Route } from "react-router-dom";
import Encabezado from "./components/encabezado";
import Pie from "./components/pie";
import Inicio from "./pages/inicio";
import Tours from "./pages/tours";
import DetalleTour from "./pages/detalleTour";
import Reserva from "./pages/reserva";
import RegistrarTour from "./pages/registrarTour";
import ResumenReserva from "./pages/resumenReserva";
import NoEncontrada from "./pages/noEncontrada";

function App() {
  return (
    <BrowserRouter>
      <div className="aplicacion">
        <Encabezado titulo="Turismo Imbabura" />

        <main>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/tours" element={<Tours />} />
            <Route path="/tour/:id" element={<DetalleTour />} />
            <Route path="/tours/:id" element={<DetalleTour />} />
            <Route path="/reserva" element={<Reserva />} />
            <Route path="/reserva/:id" element={<Reserva />} />
            <Route path="nuevo" element={<RegistrarTour />} />
            <Route path="/resumenReserva" element={<ResumenReserva />} />
            <Route path="*" element={<NoEncontrada/>}/>


          </Routes>
        </main>

        <Pie />
      </div>
    </BrowserRouter>
  );
}

export default App;
