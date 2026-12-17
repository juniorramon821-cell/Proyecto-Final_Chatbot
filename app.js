document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ELEMENTOS DEL HTML
    // ==========================================

    const messages = document.getElementById("messages");
    const messageInput = document.getElementById("messageInput");
    const sendButton = document.getElementById("sendButton");
    const newChatButton = document.getElementById("newChat");
    const suggestedQuestions = document.getElementById("suggestedQuestions");
    const welcome = document.getElementById("welcome");

    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const closeSidebar = document.getElementById("closeSidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const chatArea = document.getElementById("chatArea");

    // ==========================================
    // VARIABLES
    // ==========================================

    let historial = [];
    let enviando = false;

    // Historial visual de la conversación
    let conversacion = [];

    // Nombre del almacenamiento del navegador
    const CLAVE_HISTORIAL = "historial_chatbot_uasd";

    // ==========================================
// GUARDAR HISTORIAL EN EL NAVEGADOR
// ==========================================

function guardarHistorial() {

    try {

        localStorage.setItem(
            CLAVE_HISTORIAL,
            JSON.stringify(conversacion)
        );

    } catch (error) {

        console.error("No se pudo guardar el historial:", error);

    }

}

// ==========================================
// RECUPERAR HISTORIAL DEL NAVEGADOR
// ==========================================

function recuperarHistorial() {

    try {

        const historialGuardado =
            localStorage.getItem(CLAVE_HISTORIAL);

        if (!historialGuardado) {
            return;
        }

        conversacion = JSON.parse(historialGuardado);

        if (!Array.isArray(conversacion)) {
            conversacion = [];
            return;
        }

        // Recuperar el contexto para la IA
        historial = conversacion
            .filter(mensaje =>
                mensaje.tipo === "user" ||
                mensaje.tipo === "assistant"
            )
            .map(mensaje => ({
                role: mensaje.tipo,
                content: mensaje.texto
            }))
            .slice(-6);

        // Volver a mostrar los mensajes
        conversacion.forEach(mensaje => {

            mostrarMensaje(
                mensaje.texto,
                mensaje.tipo,
                mensaje.fuentes || [],
                false
            );

        });

        // Ocultar bienvenida si hay mensajes
        if (conversacion.length > 0 && welcome) {
            welcome.style.display = "none";
        }

    } catch (error) {

        console.error("Error recuperando el historial:", error);

        conversacion = [];
        historial = [];

    }

}

    // ==========================================
    // PREGUNTAS SUGERIDAS POR CATEGORÍAS
    // ==========================================

    const categorias = [
        {
            nombre: "Universidad",
            preguntas: [
                "¿Qué es la Universidad Autónoma de Santo Domingo?",
                "¿Cuál es la misión de la UASD?",
                "¿Cuáles son los fines de la Universidad?",
                "¿Cuáles son las funciones fundamentales de la UASD?",
                "¿Qué establece el Estatuto sobre la autonomía universitaria?",
                "¿Cuáles son los principios que orientan a la Universidad?"
            ]
        },
        {
            nombre: "Gobierno universitario",
            preguntas: [
                "¿Cómo está organizada la Universidad?",
                "¿Cuáles son los organismos de gobierno de la UASD?",
                "¿Qué es el Claustro Mayor?",
                "¿Qué es el Claustro Menor?",
                "¿Qué es el Consejo Universitario?",
                "¿Quiénes integran el Consejo Universitario?",
                "¿Cuáles son las atribuciones del Consejo Universitario?"
            ]
        },
        {
            nombre: "Autoridades",
            preguntas: [
                "¿Cuáles son las funciones del Rector?",
                "¿Cuáles son las funciones de los Vicerrectores?"
            ]
        },
        {
            nombre: "Organización académica",
            preguntas: [
                "¿Qué son las Facultades?",
                "¿Cómo se organizan las Facultades?",
                "¿Qué son los Consejos Directivos de Facultad?",
                "¿Cuáles son las funciones de los Decanos?",
                "¿Qué son las Escuelas?",
                "¿Cuáles son las funciones de los Directores de Escuela?",
                "¿Qué establece el Estatuto sobre los Recintos, Centros y Subcentros Universitarios?"
            ]
        },
        {
            nombre: "Personal docente",
            preguntas: [
                "¿Qué establece el Estatuto sobre el personal docente?",
                "¿Cuáles son los derechos del personal docente?",
                "¿Cuáles son los deberes del personal docente?"
            ]
        },
        {
            nombre: "Estudiantes",
            preguntas: [
                "¿Qué establece el Estatuto sobre los estudiantes?",
                "¿Cuáles son los derechos de los estudiantes?",
                "¿Cuáles son los deberes de los estudiantes?",
                "¿Qué establece el Estatuto sobre la representación estudiantil?"
            ]
        },
        {
            nombre: "Otros temas",
            preguntas: [
                "¿Qué establece el Estatuto sobre la investigación?",
                "¿Qué establece el Estatuto sobre el postgrado?",
                "¿Qué establece el Estatuto sobre la extensión universitaria?",
                "¿Qué establece el Estatuto sobre el bienestar universitario?",
                "¿Qué establece el Estatuto sobre el régimen disciplinario?",
                "¿Qué establece el Estatuto sobre el patrimonio universitario?"
            ]
        }
    ];

    // ==========================================
    // FUNCIONES DEL MENÚ LATERAL
    // ==========================================

    function abrirMenu() {
        sidebar.classList.add("active");
        sidebarOverlay.classList.add("active");
    }

    function cerrarMenu() {
        sidebar.classList.remove("active");
        sidebarOverlay.classList.remove("active");
    }

    menuButton.addEventListener("click", abrirMenu);
    closeSidebar.addEventListener("click", cerrarMenu);
    sidebarOverlay.addEventListener("click", cerrarMenu);

    // ==========================================
    // MOSTRAR LAS PREGUNTAS SUGERIDAS
    // ==========================================

    function cargarPreguntas() {

        suggestedQuestions.innerHTML = "";

        categorias.forEach((categoria, indice) => {

            const contenedor = document.createElement("div");
            contenedor.className = "question-category";

            // Primera categoría abierta por defecto
            if (indice === 0) {
                contenedor.classList.add("open");
            }

            const encabezado = document.createElement("button");
            encabezado.type = "button";
            encabezado.className = "category-title";

            const nombre = document.createElement("span");
            nombre.textContent = categoria.nombre;

            const flecha = document.createElement("span");
            flecha.className = "category-arrow";
            flecha.textContent = "⌄";

            encabezado.appendChild(nombre);
            encabezado.appendChild(flecha);

            encabezado.addEventListener("click", () => {
                contenedor.classList.toggle("open");
            });

            const lista = document.createElement("div");
            lista.className = "category-questions";

            categoria.preguntas.forEach(pregunta => {

                const boton = document.createElement("button");

                boton.type = "button";
                boton.className = "question-button";
                boton.textContent = pregunta;

                boton.addEventListener("click", () => {

                    consultarChatbot(pregunta);
                    cerrarMenu();

                });

                lista.appendChild(boton);

            });

            contenedor.appendChild(encabezado);
            contenedor.appendChild(lista);

            suggestedQuestions.appendChild(contenedor);

        });

    }

    // ==========================================
    // DESPLAZAMIENTO AL ÚLTIMO MENSAJE
    // ==========================================

    function desplazarAlFinal() {

        requestAnimationFrame(() => {
            chatArea.scrollTop = chatArea.scrollHeight;
        });

    }

    // ==========================================
    // MOSTRAR MENSAJES
    // ==========================================

    function mostrarMensaje(texto, tipo, fuentes = [], guardar = true) {

        const contenedor = document.createElement("div");

        // Usamos assistant en lugar de bot
        // para que coincida con los estilos CSS.
        contenedor.className = `message ${tipo}`;

        const etiqueta = document.createElement("div");
        etiqueta.className = "message-label";

        etiqueta.textContent =
            tipo === "user" ? "Tú" : "Asistente UASD";

        const contenido = document.createElement("div");
        contenido.className = "message-content";

        contenido.textContent = texto;

        contenedor.appendChild(etiqueta);
        contenedor.appendChild(contenido);

        // ======================================
        // MOSTRAR FUENTES DEL ESTATUTO
        // ======================================

        if (fuentes && fuentes.length > 0) {

            const fuentesDiv = document.createElement("details");
            fuentesDiv.className = "sources";

            const titulo = document.createElement("summary");
            titulo.textContent =
                `Fuentes consultadas (${fuentes.length})`;

            fuentesDiv.appendChild(titulo);

            const contenidoFuentes = document.createElement("div");
            contenidoFuentes.className = "sources-content";

            fuentes.forEach(fuente => {

                const referencia = document.createElement("div");
                referencia.className = "source-item";

                const articulo = fuente.articulo
                    ? `Artículo ${fuente.articulo}`
                    : "Estatuto Orgánico";

                const pagina = fuente.pagina
                    ? `Página ${fuente.pagina}`
                    : "Página no especificada";

                const textoReferencia =
                    document.createElement("span");

                textoReferencia.textContent =
                    `${articulo} · ${pagina}`;

                referencia.appendChild(textoReferencia);

                contenidoFuentes.appendChild(referencia);

            });

            fuentesDiv.appendChild(contenidoFuentes);
            contenedor.appendChild(fuentesDiv);

        }

        messages.appendChild(contenedor);

        desplazarAlFinal();

        // Guardar el mensaje en el historial
        if (guardar) {

        conversacion.push({
        texto: texto,
        tipo: tipo,
        fuentes: fuentes,
        fecha: new Date().toISOString()
    });

    guardarHistorial();
}

    }

    // ==========================================
    // INDICADOR DE CARGA
    // ==========================================

    function mostrarCargando() {

        const contenedor = document.createElement("div");

        contenedor.className = "loading";
        contenedor.id = "loadingMessage";

        const puntos = document.createElement("div");
        puntos.className = "loading-dots";

        for (let i = 0; i < 3; i++) {

            const punto = document.createElement("span");
            puntos.appendChild(punto);

        }

        const texto = document.createElement("span");
        texto.textContent = "Consultando el Estatuto Orgánico...";

        contenedor.appendChild(puntos);
        contenedor.appendChild(texto);

        messages.appendChild(contenedor);

        desplazarAlFinal();

        return contenedor;

    }

    // ==========================================
    // CONSULTAR EL CHATBOT
    // ==========================================

    async function consultarChatbot(pregunta) {

        if (enviando || !pregunta.trim()) {
            return;
        }

        enviando = true;

        sendButton.disabled = true;
        newChatButton.disabled = true;

        if (welcome) {
            welcome.style.display = "none";
        }

        // Mostrar pregunta del usuario
        mostrarMensaje(pregunta, "user");

        messageInput.value = "";
        ajustarAlturaInput();

        // Mostrar indicador
        const cargando = mostrarCargando();

        try {

            const respuesta = await fetch("/api/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    pregunta: pregunta,
                    historial: historial
                })

            });

            // Convertir respuesta del servidor a JSON
            const datos = await respuesta.json();

            if (!respuesta.ok) {

                throw new Error(
                    datos.error || "Error al consultar el servidor."
                );

            }

            // Comprobar que se recibió una respuesta
            if (!datos.respuesta) {

                throw new Error(
                    "El servidor no devolvió una respuesta válida."
                );

            }

            // Quitar indicador de carga
            cargando.remove();

            // Mostrar respuesta de la IA
            mostrarMensaje(
                datos.respuesta,
                "assistant",
                datos.fuentes || []
            );

            // Actualizar historial
            historial.push(
                {
                    role: "user",
                    content: pregunta
                },
                {
                    role: "assistant",
                    content: datos.respuesta
                }
            );

            // Conservar los últimos mensajes
            historial = historial.slice(-6);

        } catch (error) {

            cargando.remove();

            console.error("Error del chatbot:", error);

            mostrarMensaje(
                "No pude obtener una respuesta en este momento.\n\n" +
                "Comprueba que el servidor y Ollama estén funcionando.\n\n" +
                "Detalle: " + error.message,
                "assistant"
            );

        } finally {

            enviando = false;

            sendButton.disabled = false;
            newChatButton.disabled = false;

            messageInput.focus();

        }

    }

    // ==========================================
    // BOTÓN ENVIAR
    // ==========================================

    sendButton.addEventListener("click", () => {

        const pregunta = messageInput.value.trim();

        if (pregunta) {
            consultarChatbot(pregunta);
        }

    });

    // ==========================================
    // ENVIAR CON ENTER
    // ==========================================

    messageInput.addEventListener("keydown", event => {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            sendButton.click();

        }

    });

    // ==========================================
    // AJUSTAR ALTURA DEL CAMPO DE TEXTO
    // ==========================================

    function ajustarAlturaInput() {

        messageInput.style.height = "auto";

        messageInput.style.height =
            Math.min(messageInput.scrollHeight, 130) + "px";

    }

    messageInput.addEventListener("input", ajustarAlturaInput);

    // ==========================================
    // NUEVA CONVERSACIÓN
    // ==========================================

   newChatButton.addEventListener("click", () => {

    if (enviando) {
        return;
    }

    // Limpiar historial de la IA
    historial = [];

    // Limpiar historial visual
    conversacion = [];

    // Eliminar historial guardado
    localStorage.removeItem(CLAVE_HISTORIAL);

    // Limpiar mensajes
    messages.innerHTML = "";

    messageInput.value = "";
    ajustarAlturaInput();

    if (welcome) {
        welcome.style.display = "block";
    }

    cerrarMenu();

    chatArea.scrollTop = 0;

    messageInput.focus();

});

    // ==========================================
    // INICIAR APLICACIÓN
    // ==========================================

    cargarPreguntas();

    // Recuperar conversación anterior
    recuperarHistorial();

    console.log("Chatbot UASD iniciado correctamente.");

});