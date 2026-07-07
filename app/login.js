
const firebaseConfig = {
  apiKey: "AIzaSyAbXzYhHKFJXMT9L8yiYST1q3C-LbgNtGc",
  authDomain: "aplicaccion-accdb.firebaseapp.com",
  databaseURL: "https://aplicaccion-accdb-default-rtdb.firebaseio.com",
  projectId: "aplicaccion-accdb",
  storageBucket: "aplicaccion-accdb.firebasestorage.app",
  messagingSenderId: "512515485470",
  appId: "1:512515485470:web:9120883117728d01d9630f",
  measurementId: "G-9SZP2XQ5Y5"
};


//configuracion
const app = firebase.initializeApp(firebaseConfig)
const db = app.firestore()

//configuraion de la colletion
const aplicacionUsuario = db.collection('blogLogin')
const postAplicacion = db.collection('Blog')

//onfiguracion del formulario
const posts = document.querySelector('.posts')
const block_user = document.querySelector(".block_user")


let idEditar = null; // variable global para controlar qué post se está editando inicia en null


//funcion de registrarse
function registroUsuario(){
     //Campos a registrar
    const nombre = document.getElementById('reg_name').value.trim()
    const email = document.getElementById('reg_email').value.trim()
    const password = document.getElementById('reg_pass').value.trim()

    //Validacion
    if(nombre === '' || email === '' || password === ''){
        console.log("Los datos estan vacios")
        return
    }

    //Proceso de verificacion que el usuario no exista
    aplicacionUsuario.doc(email).get()
    .then((documento)=>{
        //verificamos que la coleccion exista
        if(documento.exists){
            //trae los datos de la promesa
            const datos = documento.data()
            //vridicamos que coincidan
            if(nombre === datos.nombre || email === datos.correo){
                console.log("El usuario ya existe")
                return null
            }             
        }
            return aplicacionUsuario.doc(email).set({
            nombre: nombre,
            correo: email,
            contra: password
        })
        
    }).then(()=>{
        const datos = { nombre, correo: email, contra: password };
        localStorage.setItem('usuario', JSON.stringify(datos))
        console.log("El registro fue exitoso")
        document.getElementById('reg_name').value = ''
        document.getElementById('reg_email').value = ''
        document.getElementById('reg_pass').value = ''
        window.location.href = "../pages/index.html"

    }).catch(()=>{
        console.log("Error al rgistrar")
    })
}

function iniciarSesion(){
    //Datos de los inputs
    const email = document.getElementById('login_email').value.trim()
    const password = document.getElementById('login_pass').value.trim()
        //Validacion
    if(email === '' || password === ''){
        console.log("Los datos estan vacios")
        return
    }

    //Confirmamos si exist
    aplicacionUsuario.doc(email).get()
    .then((documentos)=>{
        if(documentos.exists){
            const datos = documentos.data()
            if(password === datos.contra){
                console.log("Bienvenido")
                localStorage.setItem('usuario', JSON.stringify(datos))
                return true
            }else{
                console.log("Contraseña no coincide")
                return false
            }
        }else{
            console.log("Por favor registrese")
            return false
        }
    }).then((res)=>{
        if(!res) return 
        document.getElementById('login_email').value = ''
        document.getElementById('login_pass').value = ''
        window.location.href = "../pages/index.html"
    }).catch(()=>{
        console.log("Error")
    })

}

function mostrarPost(usuarioActual){
    //al mostrar se tiene filtrar para que solo el usuaroo pueda verlo
    postAplicacion.where(
        "correo", "==", usuarioActual.correo
    ).get().then((querySnapshot)=>{
        querySnapshot.forEach(doc => {
            const element = doc.data();
            const post = document.createElement('div')
            post.classList.add('post')
            //Formato de fecha
                const fechaFormateada = element.fecha?.toDate
                ? new Date(element.fecha.toDate()).toLocaleString()
                : new Date(element.fecha).toLocaleString();

            block_user.innerHTML = `Block de ${usuarioActual.nombre}`
            post.innerHTML = ` 
                <h3>${element.titulo}</h3>
                <div class="autor-fecha">
                    <span>Autor: ${element.autor}</span> | 
                    <span>Publicado: ${fechaFormateada}</span>
                </div>
                <p>${element.contenido}</p>
                <div class="acciones">
                    <button class="editar">Editar</button>
                    <button class="eliminar">Eliminar</button>
                </div>
            ` ;
            const eliminar = post.querySelector('.eliminar')
            eliminar.addEventListener('click', ()=>{
                postAplicacion.doc(doc.id).delete().then(()=>{
                    console.log("Nota eliminada correctamente")
                    mostrarPost()
                }).catch(()=>{
                    console.log("Eliminar")
                })
            })
            
            //analizar
            const editar = post.querySelector('.editar')
            editar.addEventListener('click', () =>{
                //subimos el contenido
                const titulos = document.getElementById('titulo_post').value = element.titulo
                const conten = document.getElementById('contenido_post').value = element.contenido
                //guardamos el id que estamos modifcando
                 idEditar = doc.id // guardamos el id del post a editar, toma el valor
            })

            posts.appendChild(post)
        });
    })

}

function agregarPost(){
    const usuarioActual = JSON.parse(localStorage.getItem('usuario'))
    const titulo_post = document.getElementById('titulo_post').value.trim()
    const contenido_post = document.getElementById('contenido_post').value.trim()

    if(titulo_post === '' || contenido_post === ''){
        console.log("Los campos estan vacios")
        return
    }

    //analizando
        if(idEditar){ // si estamos editando si no es null ditamos
        postAplicacion.doc(idEditar).update({//actualizamos con el id
            titulo: titulo_post,//titulo nuevo
            contenido: contenido_post,
            fecha: new Date()
        }).then(()=>{
            console.log("Nota actualizada correctamente")
            //al terminar de actualizar el idEditar vuelve a null
            idEditar = null // reseteamos la variable
            document.getElementById('titulo_post').value = ''
            document.getElementById('contenido_post').value = ''
            mostrarPost()
        })
        //si no crea otro post
    } else {
    postAplicacion.add({
        titulo: titulo_post,
        contenido: contenido_post,
        correo: usuarioActual.correo,
        autor: usuarioActual.nombre,
        fecha: new Date()
    }).then(()=>{
        console.log("Nota agregada correctamnte")
        document.getElementById('titulo_post').value = ''
        document.getElementById('contenido_post').value = ''
        mostrarPost()
    }).catch(()=>{
        console.log("Error")
    })
}
}


//cerra sesion limpiamos ek LocalStorage
function cerrarSesion() {
    localStorage.removeItem('usuario'); // borra los datos del usuario
    window.location.href = "../pages/login.html"; // vuelve a la página de login
}

const btn_logout = document.getElementById('btn-logout');
if (btn_logout) {
    btn_logout.addEventListener('click', cerrarSesion);
}

document.addEventListener('DOMContentLoaded', () => {
    // Detecta si existe el contenedor de posts
    const postsContainer = document.querySelector('.posts');
    
    if (postsContainer) {//verificamos si hay usuarios logueado
        const usuarioActual = JSON.parse(localStorage.getItem('usuario'));//si hay

        if (!usuarioActual) {// si no hay
            console.log("No hay usuario logueado");
            window.location.href = "../pages/login.html"; // redirige solo si es página protegida
            return;
        }

        // Si hay usuario, mostrar posts
        mostrarPost(usuarioActual);
    }

    // Event listener para logout
    const btn_logout = document.getElementById('btn-logout');
    if (btn_logout) {
        btn_logout.addEventListener('click', cerrarSesion);
    }

    // Formularios
    const postNew = document.getElementById('form-post');
    if (postNew) {
        postNew.addEventListener('submit', (e) => {
            e.preventDefault();
            agregarPost();
        });
    }

    const signInForm = document.querySelector('.sign_in');
    if (signInForm) {
        signInForm.addEventListener('submit', (e) => {
            e.preventDefault();
            iniciarSesion();
        });
    }

    const signUpForm = document.querySelector('.sign_up');
    if (signUpForm) {
        signUpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            registroUsuario();
        });
    }
});
