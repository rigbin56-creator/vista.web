// ========================================
// APP.JS - LÓGICA DE LA HOME
// ========================================

// Redirección según START_PAGE
function checkStartPage() {
    if (START_PAGE === "feed" && !window.location.pathname.includes("feed.html")) {
        window.location.href = "feed.html";
    }
}

// Navegación entre secciones
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Si es el link de Feed, dejar que navegue normalmente
            if (link.classList.contains('nav-link-feed')) {
                return;
            }

            e.preventDefault();

            // Remover active de todos los links
            navLinks.forEach(l => l.classList.remove('active'));

            // Agregar active al link clickeado
            link.classList.add('active');

            // Obtener la sección objetivo
            const targetId = link.getAttribute('href').substring(1);

            // Ocultar todas las secciones
            sections.forEach(section => {
                section.classList.remove('active');
            });

            // Mostrar la sección objetivo
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// Animaciones de las cards
function initCardAnimations() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            // Preparado para navegación futura
            console.log('Card clickeada:', card.className);
        });
    });
}

// Inicializar todo al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    checkStartPage();
    initNavigation();
    initCardAnimations();
});

// ========================================
// FUNCIONES PREPARADAS PARA EL FUTURO
// ========================================

// Sistema de autenticación simple (preparado)
function initAuth() {
    // Usará sessionStorage para mantener sesión
    // const currentUser = sessionStorage.getItem('currentUser');
    // if (!currentUser) {
    //     showLoginModal();
    // }
}

// Sistema de galería (preparado)
function initGallery() {
    // Cargará imágenes desde storage
    // Permitirá subir nuevas imágenes
}

// Sistema de juegos (preparado)
function initGames() {
    // Cargará minijuegos disponibles
    // Guardará puntuaciones
}
