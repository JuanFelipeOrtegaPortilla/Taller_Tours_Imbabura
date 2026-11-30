function Mensaje({ texto, tipo = "success" }) {
    return (
        <div role="alert">
            {texto && (
                <p className={`alert alert-${tipo} mt-3 mb-0`}>
                    {texto}
                </p>
            )}
        </div>
    );
}

export default Mensaje;