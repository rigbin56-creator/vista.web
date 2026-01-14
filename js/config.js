// ========================================
// CONFIGURACIÓN GENERAL
// ========================================

// Página de inicio: "home" o "feed"
const START_PAGE = "home";

// Configuración de autores
const AUTHORS = {
    rigbin: {
        name: "Rigbin",
        avatar: "R",
        color: "#a78bfa"
    },
    candy: {
        name: "Candy",
        avatar: "C",
        color: "#f9a8d4"
    }
};

// Configuración para futuras features
const FEATURES = {
    authentication: false,  // Preparado para implementar
    games: false,          // Preparado para implementar
    gallery: false         // Preparado para implementar
};

// Límites de contenido
const LIMITS = {
    maxPostLength: 500,
    maxImageSize: 5 * 1024 * 1024, // 5MB
    maxVideoSize: 50 * 1024 * 1024 // 50MB
};
