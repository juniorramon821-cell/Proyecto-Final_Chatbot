const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");

const RUTA_PDF = path.join(
    __dirname,
    "..",
    "knowledge",
    "estatuto-organico.pdf"
);

async function extraerTextoPDF() {
    if (!fs.existsSync(RUTA_PDF)) {
        throw new Error(
            "No se encontró el archivo estatuto-organico.pdf en la carpeta knowledge."
        );
    }

    const archivo = fs.readFileSync(RUTA_PDF);

    let numeroPagina = 0;
    const paginas = [];

    const opciones = {
        pagerender: async function (pagina) {
            numeroPagina++;

            const contenido = await pagina.getTextContent();

            const texto = contenido.items
                .map(elemento => elemento.str)
                .join(" ");

            paginas.push({
                pagina: numeroPagina,
                texto: texto
            });

            return texto;
        }
    };

    await pdf(archivo, opciones);

    return paginas;
}

function dividirEnFragmentos(paginas) {
    const fragmentos = [];

    for (const pagina of paginas) {
        const texto = pagina.texto
            .replace(/\s+/g, " ")
            .trim();

        if (!texto) {
            continue;
        }

        const tamano = 1200;
        const solapamiento = 200;

        for (
            let inicio = 0;
            inicio < texto.length;
            inicio += tamano - solapamiento
        ) {
            const contenido = texto.substring(
                inicio,
                inicio + tamano
            ).trim();

            if (contenido.length < 80) {
                continue;
            }

            const coincidencia = contenido.match(
                /ART[IÍ]CULO\s+(\d+)/i
            );

            const articulo = coincidencia
                ? coincidencia[1]
                : null;

            fragmentos.push({
                id: fragmentos.length + 1,
                pagina: pagina.pagina,
                articulo: articulo,
                texto: contenido
            });
        }
    }

    return fragmentos;
}

module.exports = {
    extraerTextoPDF,
    dividirEnFragmentos
};