import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";


const app = express();
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error("Revisa SUPABASE_URL y SUPABASE_SECRET_KEY en api-turismo/.env.");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
    }
});

async function validarSesion(req) {
    const autorizacion = req.headers.authorization || "";
    const token = autorizacion.startsWith("Bearer ")
        ? autorizacion.slice("Bearer ".length)
        : "";

    if (!token) return null;

    const { data, error } = await supabase.auth.getUser(token);
    return error ? null : data.user;
}

function fechaLocalImbabura() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Guayaquil",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

app.use(cors());
app.use(express.json());
const carpetaImagenes = fileURLToPath(new URL("./img/", import.meta.url));
console.log("Carpeta de imágenes:", carpetaImagenes);
app.use("/img", express.static(carpetaImagenes));



const tours = [
    {
        id: 1,
        nombre: "Laguna de Yahuarcocha",
        canton: "Ibarra",
        tipo: "Lago",
        precio: 15,
        cupos: 12,
        descripcion: "Pasea junto a la laguna y disfruta del paisaje de Ibarra.",
        descripcionDetalle: "Yahuarcocha está rodeada de colinas que se reflejan en el agua. Un paseo por sus alrededores permite observar la laguna desde distintos puntos, detenerse a tomar fotos y conocer los sabores que se ofrecen cerca de la orilla.",
        imagen: "http://localhost:3000/img/Yahuarcocha.jpg",
        imagenAlt: "Laguna de Yahuarcocha vista desde la orilla, con colinas al fondo"
    },
    {
        id: 2,
        nombre: "Laguna de Cuicocha",
        canton: "Cotacachi",
        tipo: "Lago",
        precio: 18,
        cupos: 8,
        descripcion: "Descubre una laguna volcánica entre senderos y paisajes andinos.",
        descripcionDetalle: "Cuicocha es una laguna de origen volcánico. Desde sus miradores puedes observar los dos islotes que sobresalen del agua y las laderas que rodean la laguna. La vista cambia a medida que recorres el borde.",
        imagen: "http://localhost:3000/img/Cuicocha2.editado.jpg",
        imagenAlt: "Laguna de Cuicocha con sus dos islotes rodeados de montañas"
    },
    {
        id: 3,
        nombre: "Cascada de Peguche",
        canton: "Otavalo",
        tipo: "Cascada",
        precio: 12,
        cupos: 16,
        descripcion: "Camina entre árboles hasta llegar a la cascada de Peguche.",
        descripcionDetalle: "El sendero hacia la cascada atraviesa un entorno arbolado. A medida que te acercas, se escucha con más fuerza el agua que cae entre las rocas. La visita permite conocer un paisaje natural ligado a las tradiciones de las comunidades de Otavalo.",
        imagen: "http://localhost:3000/img/Cascada_Peguche.jpg",
        imagenAlt: "Agua de la cascada de Peguche cayendo entre rocas y vegetación"
    },
    {
        id: 4,
        nombre: "Mercado de Otavalo — Plaza de los Ponchos",
        canton: "Otavalo",
        tipo: "Mercado",
        precio: 10,
        cupos: 15,
        descripcion: "Recorre los puestos de textiles y artesanías de Otavalo.",
        descripcionDetalle: "En la Plaza de los Ponchos puedes recorrer puestos con tejidos, ropa, bolsos y otras artesanías. Fíjate en los colores y diseños de cada pieza y, si tienes oportunidad, conversa con quienes las venden para conocer de dónde vienen.",
        imagen: "http://localhost:3000/img/Plaza_Ponchos.jpg",
        imagenAlt: "Puestos de la Plaza de los Ponchos con tejidos y artesanías de colores"
    },
    {
        id: 5,
        nombre: "Lago San Pablo",
        canton: "Otavalo",
        tipo: "Lago",
        precio: 14,
        cupos: 12,
        descripcion: "Disfruta del paisaje del lago con el volcán Imbabura al fondo.",
        descripcionDetalle: "El lago San Pablo se extiende al pie del volcán Imbabura. Desde la orilla se aprecia el contraste entre el agua, los campos y la montaña. Es un lugar para pasear con calma y hacer fotografías del paisaje.",
        imagen: "http://localhost:3000/img/Lago_SanPablo.jpg",
        imagenAlt: "Lago San Pablo visto desde la orilla, con el volcán Imbabura al fondo"
    },
    {
        id: 6,
        nombre: "Lagunas de Mojanda",
        canton: "Otavalo",
        tipo: "Lago",
        precio: 22,
        cupos: 10,
        descripcion: "Conoce el paisaje de páramo que rodea las lagunas de Mojanda.",
        descripcionDetalle: "La visita a Mojanda muestra un paisaje de altura con pajonales, montañas y lagunas. Desde el entorno de la laguna principal puedes apreciar cómo cambia la vista cuando las nubes se mueven sobre el páramo.",
        imagen: "http://localhost:3000/img/Lagunas_Mojanda.jpg",
        imagenAlt: "Laguna de Mojanda rodeada de pajonales y montañas"
    },
    {
        id: 7,
        nombre: "Cerro Cubilche",
        canton: "Ibarra",
        tipo: "Montaña",
        precio: 20,
        cupos: 10,
        descripcion: "Explora un paisaje de montaña en el entorno del volcán Imbabura.",
        descripcionDetalle: "El cerro Cubilche forma parte del complejo volcánico Imbabura-Cubilche. El atractivo del recorrido está en observar desde distintos puntos las laderas, los campos y el paisaje montañoso de los alrededores.",
        imagen: "http://localhost:3000/img/Cubilche.jpg",
        imagenAlt: "Laderas del cerro Cubilche con campos y montañas al fondo"
    },
    {
        id: 8,
        nombre: "Lagunas de Piñán",
        canton: "Urcuquí",
        tipo: "Lago",
        precio: 28,
        cupos: 8,
        descripcion: "Descubre las lagunas de altura y el paisaje de páramo de Piñán.",
        descripcionDetalle: "Piñán reúne varias lagunas de altura en el cantón Urcuquí. Entre ellas se encuentra la laguna Donoso. El paisaje combina cuerpos de agua, pajonales y montañas, con vistas amplias del entorno andino.",
        imagen: "http://localhost:3000/img/Lagunas_Pinan.jpg",
        imagenAlt: "Laguna de Piñán entre pajonales y montañas del páramo"
    }
];
let sig = 9;
const reservas = [];

app.get("/tours", (req, res) => {
    const buscar = String(req.query.buscar || "").trim().toLowerCase();

    const toursFiltrados = tours.filter((tour) =>
        tour.nombre.toLowerCase().includes(buscar) ||
        tour.canton.toLowerCase().includes(buscar)
    );

    res.json(toursFiltrados);
});

app.get("/tours-supabase", async (req, res) => {
    const buscar = String(req.query.buscar || "").trim().toLowerCase();

    const { data, error } = await supabase
        .from("tours")
        .select("*")
        .order("id");

    if (error) {
        console.error(error.message);
        return res.status(500).json({
            mensaje: "No se pudieron cargar los tours de Supabase."
        });
    }

    const toursFiltrados = data.filter((tour) =>
        tour.nombre.toLowerCase().includes(buscar) ||
        tour.canton.toLowerCase().includes(buscar)
    );

    return res.json(toursFiltrados);
});

app.get("/tours/:id", (req, res) => {
    const id = Number(req.params.id);
    const tour = tours.find((item) => item.id === id);

    if (!tour) {
        return res.status(404).json({ mensaje: "Tour no encontrado" });
    }

    res.json(tour);
});

app.post("/tours", (req, res) => {
    const {
        nombre,
        canton,
        tipo,
        precio,
        cupos,
        descripcion,
        descripcionDetalle = "",
        imagen = "",
        imagenAlt = ""
    } = req.body || {};

    const textos = [nombre, canton, tipo, descripcion];
    if (textos.some((texto) => typeof texto !== "string" || !texto.trim())) {
        return res.status(400).json({
            mensaje: "Completa el nombre, el cantón, el tipo y la descripción."
        });
    }
    const tiposPermitidos = ["Lago", "Cascada", "Mercado", "Montaña"];
    if (!tiposPermitidos.includes(tipo.trim())) {
        return res.status(400).json({ mensaje: "Selecciona un tipo de tour válido." });
    }

    if (!Number.isFinite(precio) || precio < 0 ||
        !Number.isInteger(cupos) || cupos < 0) {
        return res.status(400).json({
            mensaje: "El precio debe ser un número desde 0 y los cupos un entero desde 0."
        });
    }

    if ([descripcionDetalle, imagen, imagenAlt].some((texto) => typeof texto !== "string")) {
        return res.status(400).json({
            mensaje: "La descripción detallada, la imagen y su texto alternativo deben ser textos."
        });
    }

    if (imagen.trim() && !imagenAlt.trim()) {
        return res.status(400).json({ mensaje: "Agrega un texto alternativo para la imagen." });
    }
    const nuevo = {
        id: sig, nombre: nombre.trim(), canton: canton.trim(),
        tipo: tipo.trim(), precio, cupos, descripcion: descripcion.trim(), descripcionDetalle: descripcionDetalle.trim(), imagen: imagen.trim(), imagenAlt: imagenAlt.trim()
    };
    tours.push(nuevo);
    sig = sig + 1;
    res.status(201).json(nuevo);
})

app.post("/reservas", (req, res) => {
    const { tourId, nombre, correo, fecha, personas } = req.body || {};

    if (
        !Number.isInteger(tourId) ||
        typeof nombre !== "string" || !nombre.trim() ||
        typeof correo !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ||
        typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
        !Number.isInteger(personas) || personas < 1
    ) {
        return res.status(400).json({ mensaje: "Datos de reserva incorrectos" });
    }

    const visita = new Date(`${fecha}T00:00:00`);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (
        Number.isNaN(visita.getTime()) ||
        visita.getDate() !== Number(fecha.slice(8, 10)) ||
        visita < hoy
    ) {
        return res.status(400).json({ mensaje: "Elige una fecha válida de visita" });
    }

    const tour = tours.find((item) => item.id === tourId);

    if (!tour) {
        return res.status(404).json({ mensaje: "Tour no encontrado" });
    }

    if (personas > tour.cupos) {
        return res.status(400).json({ mensaje: "No hay cupos suficientes" });
    }

    const reserva = {
        id: reservas.length + 1,
        tourId,
        nombre: nombre.trim(),
        correo: correo.trim(),
        fecha,
        personas,
        precioUnitario: tour.precio,
        total: Number((tour.precio * personas).toFixed(2))
    };

    reservas.push(reserva);
    tour.cupos -= personas;

    return res.status(201).json(reserva);
});


app.post("/tours-supabase", (req, res) => {
    const {
        nombre,
        canton,
        tipo,
        precio,
        cupos,
        descripcion,
        descripcionDetalle = "",
        imagen = "",
        imagenAlt = ""
    } = req.body || {};

    const textos = [nombre, canton, tipo, descripcion];
    if (textos.some((texto) => typeof texto !== "string" || !texto.trim())) {
        return res.status(400).json({
            mensaje: "Completa el nombre, el cantón, el tipo y la descripción."
        });
    }
    const tiposPermitidos = ["Lago", "Cascada", "Mercado", "Montaña"];
    if (!tiposPermitidos.includes(tipo.trim())) {
        return res.status(400).json({ mensaje: "Selecciona un tipo de tour válido." });
    }

    if (!Number.isFinite(precio) || precio < 0 ||
        !Number.isInteger(cupos) || cupos < 0) {
        return res.status(400).json({
            mensaje: "El precio debe ser un número desde 0 y los cupos un entero desde 0."
        });
    }

    if ([descripcionDetalle, imagen, imagenAlt].some((texto) => typeof texto !== "string")) {
        return res.status(400).json({
            mensaje: "La descripción detallada, la imagen y su texto alternativo deben ser textos."
        });
    }

    if (imagen.trim() && !imagenAlt.trim()) {
        return res.status(400).json({ mensaje: "Agrega un texto alternativo para la imagen." });
    }
    const nuevo = {
        nombre: nombre.trim(), canton: canton.trim(),
        tipo: tipo.trim(), precio, cupos, descripcion: descripcion.trim(), descripcionDetalle: descripcionDetalle.trim(), imagen: imagen.trim(), imagenAlt: imagenAlt.trim()
    };
    return supabase.from("tours").insert(nuevo).select("*").single()
        .then(({ data, error }) => {
            if (error) {
                console.error(error.message);
                return res.status(500).json({
                    mensaje: "No se pudo guardar el tour en Supabase."
                });
            }

            return res.status(201).json(data);
        });
});

app.get("/tours-supabase/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(404).json({ mensaje: "Tour no encontrado." });
    }

    return supabase.from("tours").select("*").eq("id", id).maybeSingle()
        .then(({ data, error }) => {
            if (error) {
                console.error(error.message);
                return res.status(500).json({
                    mensaje: "No se pudo consultar el tour en Supabase."
                });
            }

            if (!data) {
                return res.status(404).json({ mensaje: "Tour no encontrado." });
            }

            return res.json(data);
        });
});

app.get("/reservas-supabase", async (req, res) => {
    const usuario = await validarSesion(req);

    if (!usuario) {
        return res.status(401).json({ mensaje: "Inicia sesión para consultar tus reservas." });
    }

    const esPersonal = usuario.app_metadata?.rol === "personal";
    let consulta = supabase
        .from("reservas")
        .select("*")
        .eq("estado", "confirmada")
        .gte("fecha", fechaLocalImbabura())
        .order("fecha", { ascending: true });

    if (!esPersonal) {
        consulta = consulta.eq("usuario_id", usuario.id);
    }

    const { data: reservasActivas, error } = await consulta;

    if (error) {
        console.error("Error al consultar reservas:", error.message);
        return res.status(500).json({ mensaje: "No se pudieron consultar las reservas." });
    }

    const idsTours = [...new Set(reservasActivas.map((reserva) => reserva.tourId))];
    let toursPorId = new Map();

    if (idsTours.length > 0) {
        const { data: toursRelacionados, error: errorTours } = await supabase
            .from("tours")
            .select("id, nombre, canton")
            .in("id", idsTours);

        if (errorTours) {
            console.error("Error al consultar los tours de las reservas:", errorTours.message);
            return res.status(500).json({ mensaje: "No se pudieron cargar los tours de las reservas." });
        }

        toursPorId = new Map(toursRelacionados.map((tour) => [tour.id, tour]));
    }

    return res.json(reservasActivas.map((reserva) => ({
        ...reserva,
        tour: toursPorId.get(reserva.tourId) || null
    })));
});

app.post("/reservas-supabase", async (req, res) => {
    const usuario = await validarSesion(req);

    if (!usuario) {
        return res.status(401).json({ mensaje: "Inicia sesión para crear una reserva." });
    }

    const { tourId, nombre, correo, fecha, personas } = req.body || {};

    if (
        !Number.isInteger(tourId) || tourId < 1 || tourId > 2147483647 ||
        typeof nombre !== "string" || !nombre.trim() ||
        typeof correo !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ||
        typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
        !Number.isInteger(personas) || personas < 1 || personas > 2147483647
    ) {
        return res.status(400).json({ mensaje: "Revisa los datos de la reserva." });
    }

    const visita = new Date(`${fecha}T00:00:00Z`);

    if (Number.isNaN(visita.getTime()) || visita.toISOString().slice(0, 10) !== fecha) {
        return res.status(400).json({ mensaje: "Elige una fecha de visita válida." });
    }

    const { data, error } = await supabase.rpc("crear_reserva", {
        p_tour_id: tourId,
        p_nombre: nombre.trim(),
        p_correo: usuario.email || correo.trim(),
        p_fecha: fecha,
        p_personas: personas,
        p_usuario_id: usuario.id
    });

    if (error?.code === "P1001") {
        return res.status(404).json({ mensaje: "Tour no encontrado." });
    }

    if (error?.code === "P1002" || error?.code === "P1003") {
        return res.status(400).json({ mensaje: error.message });
    }

    if (error) {
        console.error("Error al crear la reserva:", error.message);
        return res.status(500).json({
            mensaje: "No se pudo guardar la reserva en Supabase."
        });
    }

    return res.status(201).json(data);
});

app.post("/reservas-supabase/:id/cancelar", async (req, res) => {
    const usuario = await validarSesion(req);

    if (!usuario) {
        return res.status(401).json({ mensaje: "Inicia sesión para cancelar una reserva." });
    }

    const reservaId = Number(req.params.id);
    if (!Number.isInteger(reservaId) || reservaId < 1) {
        return res.status(400).json({ mensaje: "El número de reserva no es válido." });
    }

    const { data, error } = await supabase.rpc("cancelar_reserva", {
        p_reserva_id: reservaId,
        p_usuario_id: usuario.id,
        p_es_personal: usuario.app_metadata?.rol === "personal"
    });

    if (error?.code === "P1004") return res.status(404).json({ mensaje: error.message });
    if (error?.code === "P1005") return res.status(403).json({ mensaje: error.message });
    if (error?.code === "P1006") return res.status(409).json({ mensaje: error.message });
    if (error?.code === "P1007") return res.status(400).json({ mensaje: error.message });

    if (error) {
        console.error("Error al cancelar la reserva:", error.message);
        return res.status(500).json({ mensaje: "No se pudo cancelar la reserva." });
    }

    return res.json(data);
});


app.listen(3000, () => {
    console.log(`API de Turismo disponible en http://localhost:3000`);
});
