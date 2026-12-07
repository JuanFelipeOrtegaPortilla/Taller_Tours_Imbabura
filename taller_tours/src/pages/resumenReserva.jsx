import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Mensaje from "../components/Mensaje";
import { API_URL, supabase } from "../supabase.js";

function formatearPrecio(valor) {
    return "$" + valor.toFixed(2).replace(".", ",");
}

function ResumenReserva() {
    const { state } = useLocation();
    const reserva = state?.reserva;

    const [reservaConfirmada, setReservaConfirmada] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    if (!reserva) {
        return (
            <section className="container py-5">
                <h1>Resumen de la reserva</h1>
                <p>Elige un tour y completa los datos de tu visita.</p>
                <Link to="/reserva" className="btn btn-success">
                    Ir a reserva
                </Link>
            </section>
        );
    }

    const fechaVisita = reserva.fecha.split("-").reverse().join("/");
    const precioUnitario = reservaConfirmada?.precioUnitario ?? reserva.precioUnitario;
    const total = reservaConfirmada?.total ?? reserva.total;

    function confirmarReserva() {
        if (enviando || reservaConfirmada) {
            return;
        }

        setEnviando(true);
        setError("");

        (async () => {
            try {
                const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
                if (errorSesion || !session) {
                    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
                }

                const respuesta = await fetch(`${API_URL}/reservas-supabase`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify({
                        tourId: reserva.tourId,
                        nombre: reserva.nombre,
                        correo: reserva.correo,
                        fecha: reserva.fecha,
                        personas: reserva.personas
                    })
                });
                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || "No se pudo confirmar la reserva.");
                }

                setReservaConfirmada(datos);
            } catch (fallo) {
                setError(
                    fallo instanceof TypeError
                        ? "No se pudo conectar con la API. Comprueba que Express esté corriendo en el puerto 3000."
                        : fallo.message
                );
            } finally {
                setEnviando(false);
            }
        })();
    }

    return (
        <section
            className="py-5"
            style={{ backgroundColor: "#f8f6ef", color: "#153c30" }}
        >
            <div className="container">
                <Link
                    to={reservaConfirmada ? "/tours" : `/reserva/${reserva.tourId}`}
                    className="text-reset"
                >
                    {reservaConfirmada ? "← Volver a tours" : "← Volver a reserva"}
                </Link>

                <h1 className="fw-bold mt-3">Resumen de la reserva</h1>
                <p className="mb-4">
                    {reservaConfirmada
                        ? "Estos son los datos de tu visita."
                        : "Revisa los datos antes de confirmar tu reserva."}
                </p>

                <div className="row g-4">
                    <div className="col-12 col-md-6">
                        <div className="bg-white border rounded-3 p-4 h-100">
                            <h2 className="h5 fw-bold mb-3">Datos del cliente</h2>

                            <p className="mb-2">
                                <strong>Nombre:</strong> {reserva.nombre}
                            </p>

                            <p className="mb-2 text-break">
                                <strong>Correo:</strong> {reserva.correo}
                            </p>

                            <p className="mb-0">
                                <strong>Fecha de visita:</strong> {fechaVisita}
                            </p>
                        </div>
                    </div>

                    <div className="col-12 col-md-6">
                        <div className="bg-white border rounded-3 p-4 h-100">
                            <h2 className="h5 fw-bold mb-3">Resumen del tour</h2>
                            <p className="fw-bold mb-2">{reserva.nombreTour}</p>

                            <p className="mb-2">
                                <strong>Personas:</strong> {reserva.personas}
                            </p>

                            <p className="mb-2">
                                <strong>Precio por persona:</strong>{" "}
                                {formatearPrecio(precioUnitario)}
                            </p>

                            <hr />

                            <div className="d-flex justify-content-between gap-3 fw-bold">
                                <span>Total de la reserva</span>
                                <span>{formatearPrecio(total)}</span>
                            </div>

                            <div className="mt-4">
                                {!reservaConfirmada && (
                                    <button
                                        type="button"
                                        className="btn text-white"
                                        style={{ backgroundColor: "#153c30" }}
                                        onClick={confirmarReserva}
                                        disabled={enviando}
                                    >
                                        {enviando ? "Confirmando…" : "Confirmar reserva"}
                                    </button>
                                )}

                                <Mensaje
                                    texto={
                                        reservaConfirmada
                                            ? `Reserva confirmada. Número de reserva: ${reservaConfirmada.id}.`
                                            : ""
                                    }
                                    tipo="success"
                                />

                                <Mensaje texto={error} tipo="danger" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ResumenReserva;
