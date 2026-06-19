alert("APP CARGADA");
import { createClient }
from "https://esm.sh/@supabase/supabase-js"

const supabase = createClient(
    "https://qmaychwnbmqupuueatsg.supabase.co",
    "sb_publishable_2Lvyy2horVKSuOD-XsAmKQ_j_BLvhUs"
)

let usuario = ""

window.entrar = async function(){

    const nombre =
        document.getElementById("nombre").value.trim()

    if(nombre !== "Jaume" &&
       nombre !== "Papa"){
        alert("Solo puede entrar Jaume o Papa")
        return
    }

    usuario = nombre

    document.getElementById("login").style.display = "none"
    document.getElementById("chat").style.display = "block"

    document.getElementById("usuarioActual").innerText =
        "Conectado como " + usuario

    cargarMensajes()
    escucharMensajes()
}

window.enviar = async function(){

    const texto =
        document.getElementById("mensaje").value.trim()

    if(texto === "") return

    await supabase
        .from("mensajes")
        .insert({
            usuario: usuario,
            texto: texto
        })

    document.getElementById("mensaje").value = ""
}

async function cargarMensajes(){

    const { data, error } =
        await supabase
            .from("mensajes")
            .select("*")
            .order("id")

    if(error){
        console.log(error)
        return
    }

    mostrarMensajes(data)
}

function mostrarMensajes(lista){

    const contenedor =
        document.getElementById("mensajes")

    contenedor.innerHTML = ""

    lista.forEach(msg => {

        contenedor.innerHTML += `
            <div class="msg">
                <b>${msg.usuario}:</b>
                ${msg.texto}
            </div>
        `
    })

    contenedor.scrollTop =
        contenedor.scrollHeight
}

function escucharMensajes(){

    supabase
        .channel("chat")

        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "mensajes"
            },
            async () => {

                const { data } =
                    await supabase
                        .from("mensajes")
                        .select("*")
                        .order("id")

                mostrarMensajes(data)
            }
        )

        .subscribe()
}
setInterval(() => {
    cargarMensajes();
}, 2000);