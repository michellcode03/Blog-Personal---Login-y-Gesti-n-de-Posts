const container = document.querySelector('.container')
const contenido_registro = document.querySelector('.cambio_login')
const contenido_login = document.querySelector('.cambio_registro')

if(contenido_registro){
    contenido_registro.addEventListener('click', () =>{
        container.classList.toggle('capa')
    })
}

if(contenido_login){
    contenido_login.addEventListener('click', () =>{
        container.classList.toggle('capa')
    })
}