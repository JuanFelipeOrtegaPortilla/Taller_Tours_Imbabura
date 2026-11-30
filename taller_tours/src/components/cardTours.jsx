import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function CardTours({ tour, mostrarImagen = false, nivelTitulo = "h3" }) {
    const Titulo = nivelTitulo;
    const [cupos, setCupos] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let activa = true;

        setCupos(null);
        setError("");

        fetch(`http://localhost:3000/tours-supabase/${tour.id}`)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("No se pudieron consultar los cupos.");
                }

                return respuesta.json();
            })
            .then((datos) => {
                if (activa) {
                    setCupos(datos.cupos);
                }
            })
            .catch(() => {
                if (activa) {
                    setError("No se pudieron consultar los cupos.");
                }
            });

        return () => {
            activa = false;
        };
    }, [tour.id]);

    let mensajeCupos = "Consultando cupos…";

    if (error) {
        mensajeCupos = error;
    } else if (cupos !== null) {
        mensajeCupos = cupos > 0
            ? `${cupos} cupos disponibles`
            : "Sin cupos disponibles";
    }

    return (
        <article className="card h-100 p-3 rounded-3" style={{ color: "#153c30" }}>
            {mostrarImagen && tour.imagen && (
                <img
                    src={tour.imagen}
                    alt={tour.imagenAlt || tour.nombre}
                    className="w-100 rounded-3 mb-3"
                    style={{ height: "180px", objectFit: "cover" }}
                    loading="lazy"
                />
            )}
            <p className="small text-uppercase fw-bold mb-2">
                {tour.canton} / {tour.tipo}
            </p>

            <Titulo className="h5 fw-bold">{tour.nombre}</Titulo>

            <p className="small text-body-secondary mb-3">
                {tour.descripcion}
            </p>

            <hr className="mt-auto mb-3" />

            <p className="fw-bold mb-1">
                ${tour.precio.toFixed(2).replace(".", ",")} / persona
            </p>

            <p className="small mb-3" role={error ? "alert" : "status"}>
                {mensajeCupos}
            </p>

            <Link
                to={`/tour/${tour.id}`}
                className="small fw-bold align-self-start"
                style={{ color: "#153c30" }}
            >
                Ver detalle
            </Link>
        </article>
    );
}

export default CardTours;