import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CardTours from "../components/cardTours";
import Mensaje from "../components/Mensaje";
import fotoCuicocha from "../img/Cuicocha2.editado.jpg";

const idsDestacados = [1, 2, 3];

function Inicio() {
    const [toursDestacados, setToursDestacados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controlador = new AbortController();

        fetch("http://localhost:3000/tours-supabase", {
            signal: controlador.signal
        })
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("No se pudieron cargar los tours destacados.");
                }

                return respuesta.json();
            })
            .then((tours) => {
                if (controlador.signal.aborted) return;

                const destacados = idsDestacados
                    .map((id) => tours.find((tour) => tour.id === id))
                    .filter(Boolean);

                setToursDestacados(destacados);
                setCargando(false);
            })
            .catch(() => {
                if (controlador.signal.aborted) return;

                setError("No se pudieron cargar los tours destacados. Intenta nuevamente más tarde.");
                setCargando(false);
            });

        return () => controlador.abort();
    }, []);

    return (
        <div style={{ backgroundColor: "#f8f6ef", color: "#153c30" }}>
            <div className="container">
                <section className="row align-items-center g-4 py-5 mt-0">
                    <div className="col-12 col-md-5">
                        <p className="small text-uppercase fw-bold mb-2">
                            Turismo comunitario · Ecuador
                        </p>

                        <h1 className="display-4 fw-bold" style={{ maxWidth: "9ch" }}>
                            Explora Imbabura
                        </h1>

                        <p className="lead">Viaja cerca. Conecta de verdad.</p>

                        <p>
                            Somos una agencia de turismo comunitario de Ibarra. Te invitamos
                            a conocer nuestras lagunas, cascadas y comunidades, junto a
                            quienes habitan este territorio.
                        </p>

                        <Link
                            to="/tours"
                            className="btn text-white"
                            style={{ backgroundColor: "#153c30" }}
                        >
                            Ver tours
                        </Link>
                    </div>

                    <div className="col-12 col-md-7">
                        <figure className="mb-0">
                            <img
                                src={fotoCuicocha}
                                alt="Laguna de Cuicocha con sus dos islotes entre montañas"
                                className="img-fluid w-100 rounded-3"
                                style={{ aspectRatio: "16 / 9", objectFit: "cover" }}
                            />
                            <figcaption className="small mt-2">
                                Laguna de Cuicocha · Cotacachi
                            </figcaption>
                        </figure>
                    </div>
                </section>

                <section className="pb-5">
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                        <div>
                            <h2 className="h3 fw-bold mb-1">Tours destacados</h2>
                            <p className="mb-0">Tres maneras de vivir nuestra tierra.</p>
                        </div>

                        <Link to="/tours" className="fw-bold" style={{ color: "#153c30" }}>
                            Ver todos los tours →
                        </Link>
                    </div>

                    {cargando && <p role="status">Cargando tours destacados…</p>}
                    <Mensaje texto={error} tipo="danger" />

                    {!cargando && !error && toursDestacados.length === 0 && (
                        <p role="status">Por ahora no hay tours destacados disponibles.</p>
                    )}

                    {!cargando && !error && <div className="row g-3">
                        {toursDestacados.map((tour) => (
                            <div className="col-12 col-md-4" key={tour.id}>
                                <CardTours tour={tour} />
                            </div>
                        ))}
                    </div>}
                </section>
            </div>
        </div>
    );
}

export default Inicio;
