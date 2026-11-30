import { useState } from "react";
import Mensaje from "../components/Mensaje";
import CampoError from "../components/campoError";

const camposIniciales = {
    nombre: "",
    canton: "",
    tipo: "",
    precio: "",
    cupos: "",
    descripcion: ""
};

const tiposPermitidos = ["Lago", "Cascada", "Mercado", "Montaña"];

function RegistrarTour() {
    const [campos, setCampos] = useState(camposIniciales);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const bordeCampo = { borderColor: "#879a8d", color: "#153c30" };

    function cambiarCampo(evento) {
        const { name, value } = evento.target;

        setCampos((anteriores) => ({ ...anteriores, [name]: value }));
        setErrores((anteriores) => ({ ...anteriores, [name]: "" }));
        setMensaje("");
    }

    function controlCampo(campo, clase = "form-control") {
        return {
            id: campo,
            name: campo,
            value: campos[campo],
            onChange: cambiarCampo,
            className: errores[campo] ? `${clase} is-invalid` : clase,
            style: errores[campo] ? undefined : bordeCampo,
            "aria-invalid": Boolean(errores[campo]),
            "aria-describedby": errores[campo] ? `error-${campo}` : undefined,
            required: true
        };
    }

    function registrarTour(evento) {
        evento.preventDefault();

        if (guardando) return;

        const formulario = evento.currentTarget;
        const nuevosErrores = {};
        const nombre = campos.nombre.trim();
        const canton = campos.canton.trim();
        const descripcion = campos.descripcion.trim();
        const precio = Number(campos.precio);
        const cupos = Number(campos.cupos);

        if (!nombre) {
            nuevosErrores.nombre = "Escribe el nombre del tour.";
        }

        if (!canton) {
            nuevosErrores.canton = "Escribe el cantón.";
        }

        if (!tiposPermitidos.includes(campos.tipo)) {
            nuevosErrores.tipo = "Selecciona un tipo de tour.";
        }

        if (campos.precio === "") {
            nuevosErrores.precio = "Ingresa el precio por persona.";
        } else if (!Number.isFinite(precio) || precio < 0) {
            nuevosErrores.precio = "Ingresa un precio mayor o igual a cero.";
        } else if (formulario.elements.namedItem("precio").validity.stepMismatch) {
            nuevosErrores.precio = "Ingresa un precio con hasta dos decimales.";
        }

        if (campos.cupos === "") {
            nuevosErrores.cupos = "Ingresa la cantidad de cupos.";
        } else if (!Number.isSafeInteger(cupos) || cupos < 0) {
            nuevosErrores.cupos = "Ingresa un número entero mayor o igual a cero.";
        }

        if (!descripcion) {
            nuevosErrores.descripcion = "Escribe una descripción del tour.";
        }

        setErrores(nuevosErrores);
        setMensaje("");

        const primerCampo = Object.keys(nuevosErrores)[0];

        if (primerCampo) {
            formulario.elements.namedItem(primerCampo)?.focus();
            return;
        }

        const nuevoTour = {
            nombre,
            canton,
            tipo: campos.tipo,
            precio,
            cupos,
            descripcion
        };

        setGuardando(true);
        setError(false);

        fetch("http://localhost:3000/tours-supabase", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoTour)
        })
            .then((respuesta) => {
                return respuesta.json().then((tourGuardado) => {
                    if (!respuesta.ok) {
                        throw new Error(tourGuardado.mensaje || "No se pudo guardar el tour.");
                    }

                    setCampos(camposIniciales);
                    setMensaje(`Tour «${tourGuardado.nombre}» registrado correctamente.`);
                });
            })
            .catch((fallo) => {
                setError(true);
                setMensaje(
                    fallo instanceof TypeError
                        ? "No se pudo conectar con Express. Revisa que esté corriendo en el puerto 3000."
                        : fallo.message
                );
            })
            .finally(() => setGuardando(false));
    }

    return (
        <section
            className="py-5"
            style={{ backgroundColor: "#f8f6ef", color: "#153c30" }}
        >
            <div className="container" style={{ maxWidth: "960px" }}>
                <h1 className="display-5 fw-bold mb-2">Registrar tour</h1>
                <p className="mb-4" style={{ color: "#50645a" }}>
                    Comparte un destino de nuestra provincia con más viajeros.
                </p>

                <form
                    className="bg-white border rounded-3 p-4 p-md-5"
                    onSubmit={registrarTour}
                    noValidate
                >
                    <p className="mb-4" style={{ color: "#50645a" }}>
                        Todos los campos son obligatorios.
                    </p>

                    <fieldset disabled={guardando}>
                        <div className="row g-4">
                            <div className="col-12">
                                <label htmlFor="nombre" className="form-label">
                                    Nombre del tour
                                </label>
                                <input
                                    {...controlCampo("nombre")}
                                    placeholder="Ej. Laguna de Cuicocha"
                                />
                                <CampoError campo="nombre" texto={errores.nombre} />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="canton" className="form-label">Cantón</label>
                                <input
                                    {...controlCampo("canton")}
                                    placeholder="Ej. Cotacachi"
                                />
                                <CampoError campo="canton" texto={errores.canton} />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="tipo" className="form-label">Tipo</label>
                                <select
                                    {...controlCampo("tipo", "form-select")}
                                    aria-describedby={errores.tipo ? "ayudaTipo error-tipo" : "ayudaTipo"}
                                >
                                    <option value="" disabled>Selecciona un tipo</option>
                                    {tiposPermitidos.map((tipo) => (
                                        <option key={tipo} value={tipo}>{tipo}</option>
                                    ))}
                                </select>
                                <p id="ayudaTipo" className="form-text mb-0">
                                    Tipos: Lago, Cascada, Mercado y Montaña.
                                </p>
                                <CampoError campo="tipo" texto={errores.tipo} />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="precio" className="form-label">
                                    Precio por persona ($)
                                </label>
                                <input
                                    {...controlCampo("precio")}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="18.00"
                                />
                                <CampoError campo="precio" texto={errores.precio} />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="cupos" className="form-label">Cupos</label>
                                <input
                                    {...controlCampo("cupos")}
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="8"
                                />
                                <CampoError campo="cupos" texto={errores.cupos} />
                            </div>

                            <div className="col-12">
                                <label htmlFor="descripcion" className="form-label">
                                    Descripción
                                </label>
                                <textarea
                                    {...controlCampo("descripcion")}
                                    rows={4}
                                    placeholder="Describe el lugar y lo que se puede conocer durante la visita."
                                />
                                <CampoError campo="descripcion" texto={errores.descripcion} />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn text-white fw-bold px-4 mt-4"
                            style={{ backgroundColor: "#153c30" }}
                        >
                            {guardando ? "Guardando…" : "Guardar tour"}
                        </button>
                    </fieldset>

                    <Mensaje texto={mensaje} tipo={error ? "danger" : "success"} />
                </form>
            </div>
        </section>
    );
}

export default RegistrarTour;