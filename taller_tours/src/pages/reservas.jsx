import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Mensaje from "../components/Mensaje";
import { API_URL, supabase } from "../supabase.js";

function precio(valor) {
    return `$${Number(valor || 0).toFixed(2).replace(".", ",")}`;
}

function fechaLegible(valor) {
    const [anio, mes, dia] = valor.split("-");
    return `${dia}/${mes}/${anio}`;
}

function fechaDeHoyEnImbabura() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Guayaquil",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

export default function Reservas() {
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cancelandoId, setCancelandoId] = useState(null);
    const [esPersonal, setEsPersonal] = useState(false);

    const cargarReservas = useCallback(async () => {
        const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
        if (errorSesion || !session) {
            throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
        }

        const respuesta = await fetch(`${API_URL}/reservas-supabase`, {
            headers: { Authorization: `Bearer ${session.access_token}` }
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || "No se pudieron cargar las reservas.");
        }

        return {
            reservas: datos,
            esPersonal: session.user?.app_metadata?.rol === "personal"
        };
    }, []);

    useEffect(() => {
        let activa = true;

        cargarReservas()
            .then((resultado) => {
                if (!activa) return;
                setReservas(resultado.reservas);
                setEsPersonal(resultado.esPersonal);
            })
            .catch((fallo) => {
                if (activa) setError(fallo.message || "No se pudieron cargar las reservas.");
            })
            .finally(() => {
                if (activa) setCargando(false);
            });

        return () => {
            activa = false;
        };
    }, [cargarReservas]);

    async function cancelarReserva(reserva) {
        const cargoEstimado = Number(reserva.total || 0) * 0.40;
        const confirmado = window.confirm(
            `Se registrará un cargo de cancelación del 40 % (${precio(cargoEstimado)}) del total. ` +
            "El sistema no procesa pagos en línea. Cancela hasta el día anterior a la visita. ¿Continuar?"
        );
        if (!confirmado) return;

        setCancelandoId(reserva.id);
        setError("");
        setMensaje("");

        try {
            const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
            if (errorSesion || !session) {
                throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
            }

            const respuesta = await fetch(`${API_URL}/reservas-supabase/${reserva.id}/cancelar`, {
                method: "POST",
                headers: { Authorization: `Bearer ${session.access_token}` }
            });
            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.mensaje || "No se pudo cancelar la reserva.");
            }

            setMensaje(
                `Reserva cancelada. Cargo aplicado: ${precio(datos.cargo_cancelacion)}.`
            );
            setReservas((anteriores) => anteriores.filter((item) => item.id !== reserva.id));
        } catch (fallo) {
            setError(fallo.message || "No se pudo cancelar la reserva.");
        } finally {
            setCancelandoId(null);
        }
    }

    return (
        <section className="container py-5" style={{ color: "#153c30" }}>
            <h1 className="fw-bold">{esPersonal ? "Reservas activas" : "Mis reservas activas"}</h1>
            <p>
                {esPersonal
                    ? "Consulta y gestiona las reservas confirmadas de los clientes."
                    : "Aquí solo aparecen las reservas asociadas a tu cuenta."}
            </p>

            <Mensaje texto={error} tipo="danger" />
            <Mensaje texto={mensaje} tipo="success" />

            {cargando && <p role="status">Cargando reservas…</p>}

            {!cargando && !error && reservas.length === 0 && (
                <div className="bg-white border rounded-3 p-4">
                    <p className="mb-3">No tienes reservas activas por el momento.</p>
                    {!esPersonal && <Link className="btn btn-success" to="/tours">Explorar tours</Link>}
                </div>
            )}

            {!cargando && reservas.length > 0 && (
                <div className="table-responsive bg-white border rounded-3">
                    <table className="table table-striped align-middle mb-0">
                        <caption className="visually-hidden">
                            Reservas activas y opciones para cancelarlas
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">Tour</th>
                                {esPersonal && <th scope="col">Cliente</th>}
                                <th scope="col">Fecha</th>
                                <th scope="col">Personas</th>
                                <th scope="col">Total</th>
                                <th scope="col">Cargo de cancelación</th>
                                <th scope="col">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservas.map((reserva) => (
                                <tr key={reserva.id}>
                                    <th scope="row">
                                        {reserva.tour?.nombre || `Tour ${reserva.tourId}`}
                                        {reserva.tour?.canton && (
                                            <span className="d-block small fw-normal">{reserva.tour.canton}</span>
                                        )}
                                    </th>
                                    {esPersonal && (
                                        <td>
                                            {reserva.nombre}
                                            <span className="d-block small">{reserva.correo}</span>
                                        </td>
                                    )}
                                    <td>{fechaLegible(reserva.fecha)}</td>
                                    <td>{reserva.personas}</td>
                                    <td>{precio(reserva.total)}</td>
                                    <td>{precio(Number(reserva.total || 0) * 0.4)} (40 %)</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => cancelarReserva(reserva)}
                                            disabled={cancelandoId !== null || reserva.fecha <= fechaDeHoyEnImbabura()}
                                        >
                                            {cancelandoId === reserva.id
                                                ? "Cancelando…"
                                                : reserva.fecha <= fechaDeHoyEnImbabura()
                                                    ? "Plazo vencido"
                                                    : "Cancelar"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
