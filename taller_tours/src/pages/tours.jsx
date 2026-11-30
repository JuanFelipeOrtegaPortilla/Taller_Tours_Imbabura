import { useEffect, useState } from "react";
import CardTours from "../components/cardTours";

function Tours() {
    const [buscar, setBuscar] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [tours, setTours] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activa = true;

        setCargando(true);
        setError("");

        const url = `http://localhost:3000/tours-supabase?buscar=${encodeURIComponent(busqueda)}`;

        fetch(url)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("No se pudieron cargar los tours.");
                }

                return respuesta.json();
            })
            .then((datos) => {
                if (activa) {
                    setTours(datos);
                }
            })
            .catch(() => {
                if (activa) {
                    setError("No se pudieron cargar los tours. Revisa que Express esté corriendo.");
                }
            })
            .finally(() => {
                if (activa) {
                    setCargando(false);
                }
            });

        return () => {
            activa = false;
        };
    }, [busqueda]);

    function buscarTours(evento) {
        evento.preventDefault();
        setBusqueda(buscar.trim());
    }

    function limpiarBusqueda() {
        setBuscar("");
        setBusqueda("");
    }

    return (
        <section className="container py-5" style={{ color: "#153c30" }}>
            <p className="small fw-bold mb-1">EXPERIENCIAS LOCALES</p>
            <h1 className="fw-bold">Tours en Imbabura</h1>
            <p>Encuentra tu próxima experiencia, a tu ritmo.</p>

            <form
                className="border rounded-3 bg-white p-3 mb-4"
                onSubmit={buscarTours}
            >
                <label htmlFor="buscarTour" className="form-label">
                    Nombre o cantón
                </label>

                <div className="row g-2">
                    <div className="col-12 col-md">
                        <input
                            id="buscarTour"
                            type="search"
                            className="form-control"
                            placeholder="Ej. Cuicocha o Cotacachi"
                            value={buscar}
                            onChange={(evento) => setBuscar(evento.target.value)}
                        />
                    </div>

                    <div className="col-auto">
                        <button
                            type="submit"
                            className="btn text-white"
                            style={{ backgroundColor: "#153c30" }}
                        >
                            Buscar
                        </button>
                    </div>

                    <div className="col-auto">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={limpiarBusqueda}
                        >
                            Limpiar
                        </button>
                    </div>
                </div>
            </form>

            <div role="status">
                {cargando && <p>Cargando tours…</p>}

                {!cargando && !error && (
                    <p>
                        {tours.length === 0
                            ? "No encontramos tours que coincidan con tu búsqueda."
                            : `Tours encontrados: ${tours.length}`}
                    </p>
                )}
            </div>

            <div role="alert">
                {error && <p className="alert alert-danger">{error}</p>}
            </div>

            {!cargando && !error && (
                <div className="row g-3">
                    {tours.map((tour) => (
                        <div className="col-12 col-md-4" key={tour.id}>
                            <CardTours tour={tour} mostrarImagen nivelTitulo="h2" />
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Tours;