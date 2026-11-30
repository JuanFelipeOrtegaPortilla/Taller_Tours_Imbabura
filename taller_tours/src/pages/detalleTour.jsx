import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import fotoCuicocha from "../img/Cuicocha2.editado.jpg";

function DetalleTour() {
    const { id } = useParams();
    const [tour, setTour] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let activa = true;

        setTour(null);
        setError("");

        fetch(`http://localhost:3000/tours-supabase/${id}`)
            .then((respuesta) => {
                if (respuesta.status === 404) {
                    throw new Error("Tour no encontrado.");
                }

                if (!respuesta.ok) {
                    throw new Error("No se pudo cargar el tour.");
                }

                return respuesta.json();
            })
            .then((datos) => {
                if (activa) {
                    setTour(datos);
                }
            })
            .catch((fallo) => {
                if (activa) {
                    setError(
                        fallo instanceof TypeError
                            ? "No se pudo conectar con el servidor de tours."
                            : fallo.message
                    );
                }
            });

        return () => {
            activa = false;
        };
    }, [id]);

    if (error) {
        return (
            <section className="container py-5">
                <h1>Detalle del tour</h1>
                <p role="alert">{error}</p>
                <Link to="/tours">← Volver a tours</Link>
            </section>
        );
    }

    if (!tour || tour.id !== Number(id)) {
        return <p className="container py-5" role="status">Cargando tour…</p>;
    }

    const imagen = tour.imagen || (tour.id === 2 ? fotoCuicocha : "");

    const imagenAlt = tour.imagen
        ? tour.imagenAlt || tour.nombre
        : "Laguna de Cuicocha con sus dos islotes";

    return (
        <section className="container py-5" style={{ color: "#153c30" }}>
            <Link to="/tours">← Volver a tours</Link>
            <h1 className="mt-3 mb-4">{tour.nombre}</h1>

            <div className="row g-4">
                {imagen && (
                    <div className="col-12 col-md-7">
                        <img
                            src={imagen}
                            alt={imagenAlt}
                            className="img-fluid w-100 rounded-3"
                        />
                    </div>
                )}

                <div className={imagen ? "col-12 col-md-5" : "col-12"}>
                    <p>{tour.canton} · {tour.tipo}</p>
                    <p>{tour.descripcionDetalle || tour.descripcion}</p>

                    <div
                        className="rounded-3 p-3 mb-3"
                        style={{ backgroundColor: "#e8eee5" }}
                    >
                        <p className="h4 fw-bold">
                            ${tour.precio.toFixed(2).replace(".", ",")} por persona
                        </p>

                        <p className="mb-0">
                            {tour.cupos > 0
                                ? `Quedan ${tour.cupos} cupos`
                                : "Sin cupos disponibles"}
                        </p>
                    </div>

                    {tour.cupos > 0 && (
                        <Link
                            to={`/reserva/${tour.id}`}
                            className="btn text-white"
                            style={{ backgroundColor: "#153c30" }}
                        >
                            Reservar tour
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}

export default DetalleTour;