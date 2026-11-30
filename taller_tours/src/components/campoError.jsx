function CampoError({ campo, texto }) {
    return (
        <div role="alert">
            {texto && (
                <p id={`error-${campo}`} className="text-danger small mt-1 mb-0">
                    {texto}
                </p>
            )}
        </div>
    );
}

export default CampoError;