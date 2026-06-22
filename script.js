const URL_PUENTE = "https://script.google.com/macros/s/AKfycbxMCnmThyra4pZgf29PF6cpzEakuzDRZSLHe3b_gWKts-PV8pipaWFqOtpUCFlfQOio/exec";

const nombresMaterias = {
    1: "Matematica",
    2: "Practica de Lenguaje",
    3: "Mundo Natural",
    4: "Mundo Social",
    5: "Educacion Digital",
    6: "Tecnologia"
};

for (let i = 1; i <= 6; i++) {
    const inputArchivo = document.getElementById(`file-materia${i}`);
    const botonVer = document.getElementById(`btn-ver-${i}`);
    const textoNombre = document.getElementById(`name-materia${i}`);
    const listaArchivos = document.getElementById(`lista-${i}`);

    // --- SUBIR ARCHIVO ---
    inputArchivo.addEventListener('change', function(event) {
        const archivoSeleccionado = event.target.files[0];

        if (archivoSeleccionado) {
            textoNombre.textContent = "Subiendo archivo a tu Google Drive... Por favor espera.";

            const lector = new FileReader();

            lector.onload = function(e) {
                const contenidoBase64 = e.target.result.split(',')[1];

                const paqueteDatos = {
                    nombre: archivoSeleccionado.name,
                    tipo: archivoSeleccionado.type,
                    archivo: contenidoBase64,
                    materia: nombresMaterias[i]
                };

                fetch(URL_PUENTE, {
                    method: "POST",
                    mode: "no-cors",
                    headers: {
                        "Content-Type": "text/plain"
                    },
                    body: JSON.stringify(paqueteDatos)
                })
                .then(() => {
                    textoNombre.textContent = `¡Listo! Guardado en tu Drive: ${archivoSeleccionado.name}`;
                })
                .catch(error => {
                    console.error("Error al subir:", error);
                    textoNombre.textContent = "Hubo un error al intentar subir el archivo.";
                });
            };

            lector.readAsDataURL(archivoSeleccionado);
        }
    });

    // --- VER TODOS LOS ARCHIVOS DE LA MATERIA ---
    botonVer.addEventListener('click', function() {
        // Si la lista ya está abierta, la cerramos (toggle)
        if (listaArchivos.classList.contains('visible')) {
            listaArchivos.classList.remove('visible');
            listaArchivos.innerHTML = "";
            return;
        }

        listaArchivos.innerHTML = "<p class='cargando'>Cargando archivos...</p>";
        listaArchivos.classList.add('visible');

        const urlConsulta = `${URL_PUENTE}?materia=${encodeURIComponent(nombresMaterias[i])}`;

        fetch(urlConsulta)
            .then(response => response.json())
            .then(data => {
                if (data.status !== "success") {
                    listaArchivos.innerHTML = `<p class='cargando'>${data.message}</p>`;
                    return;
                }

                if (data.archivos.length === 0) {
                    listaArchivos.innerHTML = "<p class='cargando'>Todavía no hay archivos en esta materia.</p>";
                    return;
                }

                listaArchivos.innerHTML = "";
                data.archivos.forEach(archivo => {
                    const item = document.createElement('a');
                    item.href = archivo.url;
                    item.target = "_blank";
                    item.className = "archivo-item";
                    item.innerHTML = `📄 ${archivo.nombre} <span class="fecha-archivo">${archivo.fecha}</span>`;
                    listaArchivos.appendChild(item);
                });
            })
            .catch(error => {
                console.error("Error al listar archivos:", error);
                listaArchivos.innerHTML = "<p class='cargando'>Hubo un error al cargar los archivos.</p>";
            });
    });
}