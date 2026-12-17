require("dotenv").config();

const OLLAMA_URL = process.env.OLLAMA_URL;
const MODELO_IA = process.env.AI_MODEL;

async function generarRespuesta(pregunta, fragmentos, historial = []) {
    const contexto = fragmentos.map((fragmento, indice) => {
        return `
FUENTE ${indice + 1}
Artículo: ${fragmento.articulo || "No identificado"}
Página del PDF: ${fragmento.pagina}
Contenido:
${fragmento.texto}
`;
    }).join("\n--------------------\n");

    const instrucciones = `
Eres un asistente virtual académico especializado en el Estatuto Orgánico
de la Universidad Autónoma de Santo Domingo (UASD).

Tu única fuente normativa para responder es el contexto del Estatuto
que se proporciona a continuación.

REGLAS OBLIGATORIAS:

1. Responde en español, de forma clara, respetuosa y organizada.
2. Utiliza exclusivamente la información del contexto proporcionado.
3. No inventes artículos, números, fechas, normas ni responsabilidades.
4. Si la información no aparece en el contexto, indica que no encontraste
   información suficiente en el documento consultado.
5. Si la pregunta se relaciona con varios artículos, puedes explicar
   la información de los distintos fragmentos.
6. Al final de la respuesta incluye las fuentes utilizadas:
   artículo y página del PDF, cuando estén identificados.
7. No afirmes que una disposición sigue vigente actualmente.
   El documento consultado corresponde a la edición actualizada de 2012.
8. Si el usuario pregunta algo que no tiene relación con el Estatuto,
   explícale amablemente cuál es el propósito del chatbot.

CONTEXTO DEL ESTATUTO:

${contexto}
`;

    const mensajesHistorial = historial
        .filter(mensaje =>
            ["user", "assistant"].includes(mensaje.role)
        )
        .slice(-6)
        .map(mensaje => ({
            role: mensaje.role,
            content: mensaje.content
        }));

    const mensajes = [
        {
            role: "system",
            content: instrucciones
        },
        ...mensajesHistorial,
        {
            role: "user",
            content: pregunta
        }
    ];

    const respuesta = await fetch(
        `${OLLAMA_URL}/api/chat`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: MODELO_IA,
                messages: mensajes,
                stream: false,
                options: {
                    temperature: 0.2
                }
            })
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            "No se pudo obtener una respuesta del modelo de IA."
        );
    }

    const resultado = await respuesta.json();

    return resultado.message.content;
}

module.exports = {
    generarRespuesta
};