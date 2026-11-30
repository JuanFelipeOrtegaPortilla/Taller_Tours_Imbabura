import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CampoError from "../components/campoError";
import Mensaje from "../components/Mensaje";

function formatearPrecio(valor) {
    return "$" + valor.toFixed(2).replace(".", ",");
}

function Reserva() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [campos, setCampos] = useState({
        nombre: "",
        correo: "",
        fecha: "",
        personas: "1"
    });
    const [errores, setErrores] = useState({});
    const [tours, setTours] = useState([]);
    const [cargandoTours, setCargandoTours] = useState(true);
    const [errorTours, setErrorTours] = useState("");

    useEffect(() => {
        let activa = true;

        fetch("http://localhost:3000/tours-supabase")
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
                    setErrorTours(
                        "No se pudieron cargar los tours. Revisa que Express esté abierto."
                    );
                }
            })
            .finally(() => {
                if (activa) {
                    setCargandoTours(false);
                }
            });

        return () => {
            activa = false;
        };
    }, []);

    const toursDisponibles = tours.filter((item) => item.cupos > 0);
    const tour = toursDisponibles.find((item) => item.id === Number(id));

    const fechaActual = new Date();
    const anio = fechaActual.getFullYear();
    const mes = String(fechaActual.getMonth() + 1).padStart(2, "0");
    const dia = String(fechaActual.getDate()).padStart(2, "0");
    const hoy = `${anio}-${mes}-${dia}`;

    const cantidad = Number(campos.personas);
    const cantidadValida =
        Boolean(tour) && Number.isInteger(cantidad) && cantidad >= 1 && cantidad <= tour.cupos;
    const total = cantidadValida ? tour.precio * cantidad : 0;

    function cambiarCampo(evento) {
        const { name, value } = evento.target;

        setCampos((anteriores) => ({ ...anteriores, [name]: value }));
        setErrores((anteriores) => ({ ...anteriores, [name]: "" }));
    }

    function cambiarTour(evento) {
        const nuevoId = evento.target.value;

        setCampos((anteriores) => ({ ...anteriores, personas: "1" }));
        setErrores((anteriores) => ({ ...anteriores, tour: "", personas: "" }));
        navigate(nuevoId ? `/reserva/${nuevoId}` : "/reserva", { replace: true });
    }

    function controlCampo(campo) {
        return {
            id: campo,
            name: campo,
            value: campos[campo],
            onChange: cambiarCampo,
            className: errores[campo] ? "form-control is-invalid" : "form-control",
            "aria-invalid": Boolean(errores[campo]),
            "aria-describedby": errores[campo] ? `error-${campo}` : undefined,
            required: true
        };
    }

    function revisarReserva(evento) {
        evento.preventDefault();

        const formulario = evento.currentTarget;
        const nuevosErrores = {};
        const nombre = campos.nombre.trim();
        const correo = campos.correo.trim();

        if (!tour) {
            nuevosErrores.tour = "Selecciona un tour con cupos disponibles.";
        }

        if (!nombre) {
            nuevosErrores.nombre = "Escribe tu nombre completo.";
        }

        if (!correo) {
            nuevosErrores.correo = "Escribe tu correo electrónico.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            nuevosErrores.correo = "Ingresa un correo válido, por ejemplo nombre@ejemplo.com.";
        }

        if (!campos.fecha) {
            nuevosErrores.fecha = "Selecciona la fecha de visita.";
        } else if (campos.fecha < hoy) {
            nuevosErrores.fecha = "Selecciona la fecha de hoy o una fecha futura.";
        }

        if (tour && !cantidadValida) {
            nuevosErrores.personas = `Ingresa un número entero entre 1 y ${tour.cupos}.`;
        }

        setErrores(nuevosErrores);

        const primerCampo = Object.keys(nuevosErrores)[0];

        if (primerCampo) {
            formulario.elements.namedItem(primerCampo)?.focus();
            return;
        }

        const reserva = {
            tourId: tour.id,
            nombreTour: tour.nombre,
            nombre,
            correo,
            fecha: campos.fecha,
            personas: cantidad,
            precioUnitario: tour.precio,
            total
        };

        navigate("/resumenReserva", { state: { reserva } });
    }

    return (
        <section
            className="py-5"
            style={{ backgroundColor: "#f8f6ef", color: "#153c30" }}
        >
            <div className="container">
                <Link
                    to={tour ? `/tour/${tour.id}` : "/tours"}
                    style={{ color: "#153c30" }}
                >
                    {tour ? "← Volver al detalle" : "← Volver a tours"}
                </Link>

                <p className="small fw-bold mt-4 mb-1">TU PRÓXIMA EXPERIENCIA</p>
                <h1 className="fw-bold">Reservar tour</h1>
                <p>Elige un tour y completa los datos de tu visita.</p>

                <form
                    className="row g-4 align-items-start"
                    onSubmit={revisarReserva}
                    noValidate
                >
                    <div className="col-12 col-md-7">
                        <div className="bg-white border rounded-3 p-4">
                            <h2 className="h5 fw-bold mb-3">Datos de la reserva</h2>

                            <div className="mb-3">
                                <label htmlFor="tour" className="form-label">
                                    Nombre del tour
                                </label>
                                <select
                                    id="tour"
                                    name="tour"
                                    className={errores.tour ? "form-select is-invalid" : "form-select"}
                                    value={tour ? tour.id : ""}
                                    onChange={cambiarTour}
                                    aria-invalid={Boolean(errores.tour)}
                                    aria-describedby={errores.tour ? "error-tour" : undefined}
                                    disabled={cargandoTours || toursDisponibles.length === 0}
                                    required
                                >
                                    <option value="">Selecciona un tour</option>
                                    {toursDisponibles.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.nombre}
                                        </option>
                                    ))}
                                </select>
                                <CampoError campo="tour" texto={errores.tour} />
                            </div>

                            {cargandoTours && <p role="status">Cargando tours…</p>}
                            <Mensaje texto={errorTours} tipo="danger" />

                            {!cargandoTours && !errorTours && id && !tour && toursDisponibles.length > 0 && (
                                <p className="alert alert-warning" role="alert">
                                    El tour de este enlace no está disponible.
                                    Puedes elegir otro en la lista.
                                </p>
                            )}

                            {!cargandoTours && !errorTours && toursDisponibles.length === 0 && (
                                <p role="status">Por ahora no hay tours con cupos.</p>
                            )}

                            <div className="mb-3">
                                <label htmlFor="nombre" className="form-label">
                                    Nombre completo
                                </label>
                                <input
                                    {...controlCampo("nombre")}
                                    type="text"
                                    autoComplete="name"
                                />
                                <CampoError campo="nombre" texto={errores.nombre} />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="correo" className="form-label">
                                    Correo electrónico
                                </label>
                                <input
                                    {...controlCampo("correo")}
                                    type="email"
                                    autoComplete="email"
                                />
                                <CampoError campo="correo" texto={errores.correo} />
                            </div>

                            <div className="row g-3">
                                <div className="col-12 col-sm-6">
                                    <label htmlFor="fecha" className="form-label">
                                        Fecha de visita
                                    </label>
                                    <input
                                        {...controlCampo("fecha")}
                                        type="date"
                                        min={hoy}
                                    />
                                    <CampoError campo="fecha" texto={errores.fecha} />
                                </div>

                                <div className="col-12 col-sm-6">
                                    <label htmlFor="personas" className="form-label">
                                        Número de personas
                                    </label>
                                    <input
                                        {...controlCampo("personas")}
                                        type="number"
                                        min={1}
                                        max={tour?.cupos}
                                        step={1}
                                        disabled={!tour}
                                        aria-describedby={errores.personas
                                            ? "ayudaPersonas error-personas"
                                            : "ayudaPersonas"}
                                    />
                                    <p id="ayudaPersonas" className="small mt-1 mb-0">
                                        {tour
                                            ? `Elige entre 1 y ${tour.cupos} personas.`
                                            : "Selecciona un tour primero."}
                                    </p>
                                    <CampoError campo="personas" texto={errores.personas} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-5">
                        <div className="bg-white border rounded-3 p-4">
                            <h2 className="h5 fw-bold">Resumen de la reserva</h2>

                            {tour ? (
                                <>
                                    <h3 className="h6 fw-bold mb-1">{tour.nombre}</h3>
                                    <p className="small">{tour.canton} · {tour.tipo}</p>
                                    <p>{tour.descripcion}</p>

                                    <p className="mb-1">
                                        Precio por persona: {formatearPrecio(tour.precio)}
                                    </p>
                                    <p>Cupos disponibles: {tour.cupos}</p>

                                    <hr />

                                    <div aria-live="polite">
                                        {cantidadValida ? (
                                            <>
                                                <p className="small mb-2">
                                                    {cantidad} × {formatearPrecio(tour.precio)}
                                                </p>
                                                <p className="h5 fw-bold">
                                                    Total: {formatearPrecio(total)}
                                                </p>
                                            </>
                                        ) : (
                                            <p>Ingresa una cantidad válida para ver el total.</p>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <p>Selecciona un tour para ver su precio y sus cupos.</p>
                            )}

                            <button
                                type="submit"
                                className="btn text-white fw-bold w-100 mt-2"
                                style={{ backgroundColor: "#153c30" }}
                                disabled={cargandoTours || toursDisponibles.length === 0}
                            >
                                Revisar reserva
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </section>
    );
}

export default Reserva;