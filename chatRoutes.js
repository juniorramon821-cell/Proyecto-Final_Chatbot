const express = require("express");
const fs = require("fs");
const path = require("path");

const {
    obtenerEmbeddings,
    calcularSimilitud
} = require("../services/embeddingService");

const {
    generarRespuesta
} = require("../services/aiService");

const router = express.Router();

const RUTA_INDICE = path.join(
    __dirname,
    "..",
    "data",
    "indice.json"
);

router.post("/", async (req, res) => {
    try {
        const { pregunta, historial = [] } = req.body;

        if (
            typeof pregunta !== "string" ||
            pregunta.trim().length < 3
        ) {
            return res.status(400).json({
                error: "Escribe una pregunta válida."
            });
        }

        if (!fs.existsSync(RUTA_INDICE)) {
            return res.status(503).json({
                error: "El Estatuto todavía no está indexado. Ejecuta npm.cmd run indexar."
            });
        }

        const indice = JSON.parse(
            fs.readFileSync(RUTA_INDICE, "utf8")
        );

        const [vectorPregunta] = await obtenerEmbeddings([
            pregunta.trim()
        ]);

        const resultados = indice
            .map(fragmento => ({
                ...fragmento,
                similitud: calcularSimilitud(
                    vectorPregunta,
                    fragmento.embedding
                )
            }))
            .sort((a, b) => b.similitud - a.similitud)
            .slice(0, 5);

        // Evita generar respuestas cuando no hay coincidencias suficientes.
        if (
            resultados.length === 0 ||
            resultados[0].similitud < 0.20
        ) {
            return res.json({
                respuesta:
                    "No encontré información suficiente en el Estatuto Orgánico de la UASD para responder esa pregunta con seguridad. Intenta formularla de otra manera o consulta un tema relacionado con el documento.",
                fuentes: []
            });
        }

        const respuesta = await generarRespuesta(
            pregunta.trim(),
            resultados,
            historial
        );

        const fuentes = resultados.map(fragmento => ({
            articulo: fragmento.articulo,
            pagina: fragmento.pagina,
            similitud: Number(fragmento.similitud.toFixed(3))
        }));

        return res.json({
            respuesta,
            fuentes
        });

    } catch (error) {
        console.error("Error en el chatbot:", error);

        return res.status(500).json({
            error: "Ocurrió un error al procesar tu pregunta. Comprueba que Ollama esté funcionando."
        });
    }
});

module.exports = router;