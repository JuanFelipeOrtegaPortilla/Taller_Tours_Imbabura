import {Link} from "react-router-dom";
function NoEncontrada(){
    return (
        <section
            className="d-flex align-items-center text-center py-5"
            style={{
                minHeight: "60vh",
                backgroundColor: "#f8f6ef",
                color: "#153c30"
            }}
        >
            <div className="container">
                <p
                    className="display-1 fw-bold mb-2"
                    style={{ color: "#50664f" }}
                >
                    404
                </p>

                <h1 className="h2 fw-bold mb-3">
                    No encontramos esta página
                </h1>

                <p className="mx-auto mb-4" style={{ maxWidth: "420px" }}>
                    Puede que el enlace haya cambiado. Vuelve al inicio para
                    seguir explorando los tours de Imbabura.
                </p>

                <Link
                    to="/"
                    className="btn text-white fw-bold px-4 py-2 focus-ring"
                    style={{
                        backgroundColor: "#153c30",
                        "--bs-focus-ring-color": "#a66b24"
                    }}
                >
                    Volver al inicio
                </Link>
            </div>
        </section>
    );
}

export default NoEncontrada;