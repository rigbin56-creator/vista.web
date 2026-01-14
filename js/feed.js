// ========================================
// FEED.JS - LÓGICA DEL FEED
// ========================================

// Estado de la aplicación
const state = {
    posts: [],
    currentAuthor: 'rigbin',
    mediaToUpload: null,
    editingPostId: null
};

// ========================================
// INICIALIZACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    loadPosts();
    initComposer();
    initModals();
    renderFeed();
});

// ========================================
// COMPOSER - CREAR PUBLICACIONES
// ========================================

function initComposer() {
    // Selector de autor
    const authorButtons = document.querySelectorAll('.author-btn');
    authorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover active de todos
            authorButtons.forEach(b => b.classList.remove('active'));
            // Activar el clickeado
            btn.classList.add('active');
            // Guardar autor actual
            state.currentAuthor = btn.dataset.author;
        });
    });

    // Botón publicar
    const publishBtn = document.getElementById('publishBtn');
    const textarea = document.querySelector('.composer-textarea');

    publishBtn.addEventListener('click', () => {
        const text = textarea.value.trim();

        if (!text && !state.mediaToUpload) {
            return; // No hay nada que publicar
        }

        createPost(text, state.mediaToUpload);

        // Limpiar composer
        textarea.value = '';
        state.mediaToUpload = null;
        clearMediaPreview();
    });

    // Botones de media
    document.getElementById('addImageBtn').addEventListener('click', () => {
        openUrlModal('image');
    });

    document.getElementById('addVideoBtn').addEventListener('click', () => {
        openUrlModal('video');
    });

    document.getElementById('addLinkBtn').addEventListener('click', () => {
        openUrlModal('link');
    });
}

// ========================================
// GESTIÓN DE POSTS
// ========================================

function createPost(text, media) {
    const post = {
        id: Date.now().toString(),
        author: state.currentAuthor,
        text: text,
        media: media,
        timestamp: new Date().toISOString(),
        edited: false,
        editedBy: null
    };

    state.posts.unshift(post); // Agregar al inicio
    savePosts();
    renderFeed();
}

function editPost(postId) {
    const post = state.posts.find(p => p.id === postId);
    if (!post) return;

    state.editingPostId = postId;

    const modal = document.getElementById('editModal');
    const textarea = document.getElementById('editTextarea');

    textarea.value = post.text;
    modal.classList.add('active');
}

function saveEditedPost(newText) {
    const post = state.posts.find(p => p.id === state.editingPostId);
    if (!post) return;

    post.text = newText;
    post.edited = true;
    post.editedBy = state.currentAuthor;

    savePosts();
    renderFeed();
    closeModal('editModal');
}

function deletePost(postId) {
    if (!confirm('¿Eliminar esta publicación?')) return;

    state.posts = state.posts.filter(p => p.id !== postId);
    savePosts();
    renderFeed();
}

// ========================================
// RENDERIZADO
// ========================================

function renderFeed() {
    const feedContainer = document.getElementById('feed');

    if (state.posts.length === 0) {
        feedContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                Aún no hay publicaciones. ¡Crea la primera!
            </div>
        `;
        return;
    }

    feedContainer.innerHTML = state.posts.map(post => renderPost(post)).join('');

    // Inicializar videos después de renderizar
    initVideoPlayers();
}

function renderPost(post) {
    const author = AUTHORS[post.author];
    const editInfo = post.edited ?
        `<span class="post-editor"> • ${AUTHORS[post.editedBy].name} (editado)</span>` :
        '';

    const mediaHtml = post.media ? renderMedia(post) : '';

    return `
        <div class="post" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-author-info">
                    <div class="post-avatar ${post.author}">
                        ${author.avatar}
                    </div>
                    <div class="post-author-details">
                        <div class="post-author-name">
                            ${author.name}${editInfo}
                        </div>
                        <div class="post-timestamp">
                            ${formatTimestamp(post.timestamp)}
                        </div>
                    </div>
                </div>
                <div class="post-actions">
                    <button class="post-action-btn" onclick="editPost('${post.id}')" title="Editar">
                        ✏️
                    </button>
                    <button class="post-action-btn" onclick="deletePost('${post.id}')" title="Eliminar">
                        🗑️
                    </button>
                </div>
            </div>
            <div class="post-content">
                <div class="post-text">${escapeHtml(post.text)}</div>
                ${mediaHtml}
            </div>
        </div>
    `;
}

function renderMedia(post) {
    if (!post.media) return '';

    const { type, url } = post.media;

    if (type === 'image') {
        return `
            <div class="post-media">
                <img src="${url}" alt="Imagen compartida">
            </div>
        `;
    }

    if (type === 'video') {
        return `
            <div class="post-media">
                <div class="video-wrapper" data-video-url="${url}">
                    <video
                        src="${url}"
                        muted
                        loop
                        playsinline
                        data-post-id="${post.id}"
                    ></video>
                    <button class="video-mute-btn" data-muted="true">
                        🔇
                    </button>
                </div>
            </div>
        `;
    }

    return '';
}

// ========================================
// VIDEOS - ESTILO TWITTER
// ========================================

function initVideoPlayers() {
    const videos = document.querySelectorAll('.post-media video');

    videos.forEach(video => {
        const wrapper = video.closest('.video-wrapper');
        const muteBtn = wrapper.querySelector('.video-mute-btn');

        // Autoplay cuando entra en viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            });
        }, { threshold: 0.5 });

        observer.observe(video);

        // Toggle mute
        muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            video.muted = !video.muted;
            muteBtn.textContent = video.muted ? '🔇' : '🔊';
            muteBtn.dataset.muted = video.muted;
        });

        // Click en video = ver completo
        video.addEventListener('click', () => {
            openVideoModal(video.src);
        });
    });
}

function openVideoModal(videoUrl) {
    const modal = document.getElementById('videoModal');
    const container = document.getElementById('videoContainer');

    container.innerHTML = `
        <video src="${videoUrl}" controls autoplay>
            Tu navegador no soporta video HTML5.
        </video>
    `;

    modal.classList.add('active');
}

// ========================================
// MODALES
// ========================================

function initModals() {
    // Modal URL
    document.getElementById('cancelUrlBtn').addEventListener('click', () => {
        closeModal('urlModal');
    });

    document.getElementById('confirmUrlBtn').addEventListener('click', () => {
        const url = document.getElementById('urlInput').value.trim();
        if (url) {
            addMediaFromUrl(url);
            closeModal('urlModal');
        }
    });

    // Modal editar
    document.getElementById('cancelEditBtn').addEventListener('click', () => {
        closeModal('editModal');
    });

    document.getElementById('confirmEditBtn').addEventListener('click', () => {
        const newText = document.getElementById('editTextarea').value.trim();
        if (newText) {
            saveEditedPost(newText);
        }
    });

    // Modal video
    document.getElementById('closeVideoBtn').addEventListener('click', () => {
        const container = document.getElementById('videoContainer');
        const video = container.querySelector('video');
        if (video) video.pause();
        closeModal('videoModal');
    });

    // Cerrar modal al hacer click fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

function openUrlModal(type) {
    const modal = document.getElementById('urlModal');
    const input = document.getElementById('urlInput');

    input.value = '';
    input.dataset.type = type;

    let placeholder = 'Pega la URL aquí';
    if (type === 'image') placeholder = 'URL de la imagen';
    if (type === 'video') placeholder = 'URL del video';

    input.placeholder = placeholder;
    modal.classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function addMediaFromUrl(url) {
    const input = document.getElementById('urlInput');
    const type = input.dataset.type;

    // Detectar tipo automáticamente si es "link"
    let mediaType = type;
    if (type === 'link') {
        if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
            mediaType = 'image';
        } else if (url.match(/\.(mp4|webm|ogg)$/i)) {
            mediaType = 'video';
        } else {
            alert('No se pudo determinar el tipo de media. Usa una URL directa a imagen o video.');
            return;
        }
    }

    state.mediaToUpload = {
        type: mediaType,
        url: url
    };

    showMediaPreview(mediaType, url);
}

function showMediaPreview(type, url) {
    const preview = document.getElementById('mediaPreview');

    let content = '';
    if (type === 'image') {
        content = `<img src="${url}" alt="Preview">`;
    } else if (type === 'video') {
        content = `<video src="${url}" controls></video>`;
    }

    preview.innerHTML = `
        <div class="media-preview-item">
            ${content}
            <button class="media-remove-btn" onclick="clearMediaPreview()">✕</button>
        </div>
    `;
}

function clearMediaPreview() {
    document.getElementById('mediaPreview').innerHTML = '';
    state.mediaToUpload = null;
}

// ========================================
// PERSISTENCIA (EN MEMORIA)
// ========================================

function loadPosts() {
    // En el futuro esto cargará desde storage persistente
    // Por ahora usa posts de ejemplo
    if (state.posts.length === 0) {
        state.posts = [
            {
                id: '1',
                author: 'rigbin',
                text: '¡Bienvenidos a nuestro baúl de recuerdos! 💜',
                media: null,
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                edited: false,
                editedBy: null
            }
        ];
    }
}

function savePosts() {
    // Preparado para guardar en storage persistente
    // Por ahora solo mantiene en memoria
    console.log('Posts guardados:', state.posts.length);
}

// ========================================
// UTILIDADES
// ========================================

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;

    return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
