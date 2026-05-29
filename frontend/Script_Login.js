let signUp = document.getElementById("signUp");
let signIn = document.getElementById("signIn");
let nameInput = document.getElementById("nameInput");
let title = document.getElementById("title");

let inputNombre = document.querySelector('input[type="text"]');
let inputCorreo = document.querySelector('input[type="email"]');
let inputPassword = document.querySelector('input[type="password"]');

signIn.onclick = function() {
    if (!signIn.classList.contains("disable")) {
        iniciarSesion();
    } else {
        nameInput.style.maxHeight = "0";
        title.innerHTML = "Iniciar Sesión";
        signUp.classList.add("disable");
        signIn.classList.remove("disable");
    }
}

signUp.onclick = function() {
    if (!signUp.classList.contains("disable")) {
        registrarUsuario();
    } else {
        nameInput.style.maxHeight = "60px";
        title.innerHTML = "Registro";
        signUp.classList.remove("disable");
        signIn.classList.add("disable");
    }
}

async function registrarUsuario() {
    let nombre = inputNombre.value.trim();
    let correo = inputCorreo.value.trim();
    let password = inputPassword.value.trim();

    if (nombre === "" || correo === "" || password === "") {
        alert("Por favor, llena todos los campos.");
        return;
    }

    try {
        // Hablamos con el servidor (Backend)
        const response = await fetch('http://localhost:3000/api/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, correo, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert("¡Registro exitoso! Ahora puedes iniciar sesión.");
            inputNombre.value = ""; inputCorreo.value = ""; inputPassword.value = "";
            signIn.click(); // Cambia visualmente al Login
        } else {
            alert(data.error);
        }
    } catch (error) {
        alert("Error al conectar con el servidor.");
    }
}

async function iniciarSesion() {
    let correo = inputCorreo.value.trim();
    let password = inputPassword.value.trim();

    if (correo === "" || password === "") {
        alert("Ingresa tu correo y contraseña.");
        return;
    }

    try {
        // Hablamos con el servidor (Backend)
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });
        
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('usuarioActivo', data.usuario); // Guardamos quién entró
            window.location.href = "Panel.html"; // Redirigimos al panel
        } else {
            alert(data.error);
        }
    } catch (error) {
        alert("Error al conectar con el servidor.");
    }
}

// ================= LÓGICA DEL TEMA OSCURO/CLARO =================
const themeToggler = document.querySelector(".theme-toggler");
if(localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme-variables');
    themeToggler.querySelector('span:nth-child(1)').classList.remove('active');
    themeToggler.querySelector('span:nth-child(2)').classList.add('active');
}
themeToggler.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme-variables');
    themeToggler.querySelector('span:nth-child(1)').classList.toggle('active');
    themeToggler.querySelector('span:nth-child(2)').classList.toggle('active');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme-variables') ? 'dark' : 'light');
});