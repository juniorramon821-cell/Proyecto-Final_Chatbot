require("dotenv").config();

const OLLAMA_URL = process.env.OLLAMA_URL;
const MODELO_EMBEDDING = process.env.EMBEDDING_MODEL;

async function obtenerEmbeddings(textos) {
    const respuesta = await fetch(
        `${OLLAMA_URL}/api/embed`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: MODELO_EMBEDDING,
                input: textos
            })
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            "No se pudieron generar los embeddings. Verifica Ollama y el modelo de embeddings."
        );
    }

    const resultado = await respuesta.json();

    return resultado.embeddings;
}

function calcularSimilitud(vectorA, vectorB) {
    let producto = 0;
    let magnitudA = 0;
    let magnitudB = 0;

    for (let indice = 0; indice < vectorA.length; indice++) {
        producto += vectorA[indice] * vectorB[indice];

        magnitudA += vectorA[indice] * vectorA[indice];

        magnitudB += vectorB[indice] * vectorB[indice];
    }

    if (magnitudA === 0 || magnitudB === 0) {
        return 0;
    }

    return producto / (
        Math.sqrt(magnitudA) * Math.sqrt(magnitudB)
    );
}

module.exports = {
    obtenerEmbeddings,
    calcularSimilitud
};