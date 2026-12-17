require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");

const {
    extraerTextoPDF,
    dividirEnFragmentos
} = require("./services/pdfService");

const {
    obtenerEmbeddings
} = require("./services/embeddingService");

const chatRoutes = require("./routes/chatRoutes");

const app = express();

const PORT = process.env.PORT || 3000;

const RUTA_DATA = path.join(__dirname, "data");
const RUTA_INDICE = path.join(RUTA_DATA, "indice.json");

app.use(express.json({ limit: "2mb" }));

app.use(express.static(
    path.join(__dirname, "public")
));

app.use("/api/chat", chatRoutes);

// Construye el índice del Estatuto y guarda sus embeddings.
async function indexarEstatuto() {
    console.log("\n======================================");
    console.log("   INDEXACIÓN DEL ESTATUTO UASD");
    console.log("======================================\n");

    console.log("1. Leyendo el documento PDF...");

    const paginas = await extraerTextoPDF();

    console.log(`Se encontraron ${paginas.length} páginas.`);

    console.log("\n2. Dividiendo el documento...");

    const fragmentos = dividirEnFragmentos(paginas);

    console.log(`Se generaron ${fragmentos.length} fragmentos.`);

    console.log("\n3. Generando embeddings...");

    const fragmentosIndexados = [];

    const cantidadPorGrupo = 16;

    for (
        let inicio = 0;
        inicio < fragmentos.length;
        inicio += cantidadPorGrupo
    ) {
        const grupo = fragmentos.slice(
            inicio,
            inicio + cantidadPorGrupo
        );

        const textos = grupo.map(
            fragmento => fragmento.texto
        );

        const embeddings = await obtenerEmbeddings(textos);

        for (let posicion = 0; posicion < grupo.length; posicion++) {
            fragmentosIndexados.push({
                ...grupo[posicion],
                embedding: embeddings[posicion]
            });
        }

        console.log(
            `Procesados ${fragmentosIndexados.length} de ${fragmentos.length} fragmentos.`
        );
    }

    if (!fs.existsSync(RUTA_DATA)) {
        fs.mkdirSync(RUTA_DATA, {
            recursive: true
        });
    }

    fs.writeFileSync(
        RUTA_INDICE,
        JSON.stringify(fragmentosIndexados),
        "utf8"
    );

    console.log("\n======================================");
    console.log("   INDEXACIÓN COMPLETADA");
    console.log("======================================");
    console.log("Archivo creado: data/indice.json");
}

// Si se ejecuta con --indexar, procesa el PDF y termina.
if (process.argv.includes("--indexar")) {
    indexarEstatuto()
        .then(() => {
            process.exit(0);
        })
        .catch(error => {
            console.error("\nError durante la indexación:");
            console.error(error.message);
            process.exit(1);
        });
} else {
    app.listen(PORT, () => {
        console.log("\n======================================");
        console.log(" CHATBOT ESTATUTO ORGÁNICO UASD");
        console.log("======================================");
        console.log(`Servidor disponible en http://localhost:${PORT}`);
        console.log("======================================\n");
    });
}