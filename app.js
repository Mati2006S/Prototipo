// Mock Data for initial tags and matches
const APP_DATA = {
    tags: [
        { id: 'ansiedad', label: 'Ansiedad' },
        { id: 'estres', label: 'Estrés' },
        { id: 'depresion', label: 'Depresión' },
        { id: 'soledad', label: 'Soledad' },
        { id: 'desahogo', label: 'Desahogo General' },
        { id: 'duelo', label: 'Duelo' },
        { id: 'autoestima', label: 'Autoestima' }
    ],
    matches: [
        {
            id: 1,
            title: 'Siento que no avanzo',
            body: 'Últimamente me siento estancado en mi trabajo y en mis relaciones. No sé cómo salir de este ciclo...',
            tags: ['Ansiedad', 'Estrés'],
            type: 'community',
            date: 'Hace 2 horas',
            author: 'Anónimo'
        },
        {
            id: 2,
            title: 'Respuesta de Dr. Ramírez',
            body: 'Hola. He leído tu carta sobre la dificultad para dormir. Es completamente normal bajo estrés extremo. Te sugiero intentar...',
            tags: ['Estrés', 'Salud'],
            type: 'professional',
            date: 'Hace 1 día',
            author: 'Dr. Ramírez (Psicólogo Clínico)'
        }
    ],
    inbox: [],
    sentLetters: []
};

// Main App Logic
const app = {
    currentView: 'home',
    isPremium: false,
    
    init() {
        this.initTheme();
        this.renderTags();
        this.renderMatches();
        this.renderInbox();
        this.renderSent();
        this.setupEventListeners();
        this.updateBadge();
        this.updateLimitIndicator();
    },

    // Theme Management
    initTheme() {
        const savedTheme = localStorage.getItem('dearSomeoneTheme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-bs-theme', savedTheme);
            this.updateThemeIcon(savedTheme);
            const nav = document.getElementById('mainNavbar');
            if (nav) nav.setAttribute('data-bs-theme', savedTheme);
        }
    },

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-bs-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-bs-theme', newTheme);
        localStorage.setItem('dearSomeoneTheme', newTheme);
        this.updateThemeIcon(newTheme);
        
        const nav = document.getElementById('mainNavbar');
        if (nav) nav.setAttribute('data-bs-theme', newTheme);
    },

    updateThemeIcon(theme) {
        const icon = document.getElementById('themeIcon');
        const btn = document.getElementById('themeToggleBtn');
        if (icon) {
            if (theme === 'light') {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
                btn.classList.remove('text-white');
                btn.classList.add('text-dark');
            } else {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
                btn.classList.remove('text-dark');
                btn.classList.add('text-white');
            }
        }
    },

    togglePremium() {
        this.isPremium = !this.isPremium;
        
        const btn = document.getElementById('premiumToggleBtn');
        const text = document.getElementById('premiumToggleText');
        const colorOverlay = document.getElementById('premiumColorOverlay');
        
        if(this.isPremium) {
            btn.classList.remove('btn-outline-warning');
            btn.classList.add('btn-warning');
            text.textContent = 'Premium';
            if(colorOverlay) {
                colorOverlay.classList.remove('d-flex');
                colorOverlay.classList.add('d-none');
            }
        } else {
            btn.classList.add('btn-outline-warning');
            btn.classList.remove('btn-warning');
            text.textContent = 'Gratis';
            if(colorOverlay) {
                colorOverlay.classList.remove('d-none');
                colorOverlay.classList.add('d-flex');
            }
            // Reset color selection if disabled
            document.querySelectorAll('.color-option').forEach(el => el.classList.remove('active'));
            document.querySelector('.color-option[data-color="default"]').classList.add('active');
            document.getElementById('letterColor').value = 'default';
        }
        
        this.updateLimitIndicator();
        
        // Refresh views to show/hide ads
        if(this.currentView === 'matches') this.renderMatches();
        
        this.showAlert(this.isPremium ? '¡Has activado el Modo Premium! Disfruta de funciones exclusivas.' : 'Has vuelto al Modo Gratuito.', 'Cambio de Plan');
    },

    showAlert(message, title = 'Aviso') {
        const modal = document.getElementById('customAlertModal');
        const titleEl = document.getElementById('customAlertTitle');
        const msgEl = document.getElementById('customAlertMessage');
        
        if (titleEl) titleEl.textContent = title;
        if (msgEl) msgEl.textContent = message;
        
        if (modal) {
            modal.classList.remove('d-none');
            setTimeout(() => modal.classList.add('active'), 10);
        } else {
            alert(message); // Fallback
        }
    },

    updateLimitIndicator() {
        // Desktop
        const badge = document.getElementById('limitIndicatorBadge');
        const bar = document.getElementById('limitIndicatorBar');
        // Mobile
        const badgeMobile = document.getElementById('limitIndicatorBadgeMobile');
        const barMobile = document.getElementById('limitIndicatorBarMobile');
        
        if(!badge || !bar) return;

        const updateElements = (bg, br) => {
            if(this.isPremium) {
                bg.textContent = 'Envío Ilimitado (Premium)';
                bg.className = 'badge bg-warning text-dark mb-2';
                br.style.width = '100%';
                br.className = 'progress-bar bg-warning';
            } else {
                const limit = 3;
                const sent = APP_DATA.sentLetters.length;
                const remaining = Math.max(0, limit - sent);
                
                bg.textContent = `${remaining} cartas restantes hoy`;
                
                if (remaining === 0) {
                    bg.className = 'badge bg-danger mb-2';
                    br.className = 'progress-bar bg-danger';
                } else {
                    bg.className = 'badge bg-secondary mb-2';
                    br.className = 'progress-bar bg-primary';
                }
                
                const percentage = Math.min(100, (sent / limit) * 100);
                br.style.width = `${percentage}%`;
            }
        };

        updateElements(badge, bar);
        if(badgeMobile && barMobile) updateElements(badgeMobile, barMobile);
    },

    showToast(toastId) {
        const toastEl = document.getElementById(toastId);
        if (toastEl) {
            toastEl.classList.add('show');
            setTimeout(() => {
                toastEl.classList.remove('show');
            }, 5000);
        }
    },

    // Navigation System
    navigate(viewId) {
        // Hide all views
        document.querySelectorAll('.view-section').forEach(section => {
            section.classList.remove('active');
            // Small delay to allow fade out, then display none
            setTimeout(() => {
                if(!section.classList.contains('active')) section.classList.add('d-none');
            }, 300);
        });

        // Update nav links
        document.querySelectorAll('.nav-link, .mobile-bottom-nav .nav-item').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.getElementById(`nav-${viewId}`);
        if(activeLink) activeLink.classList.add('active');

        const activeMobileLink = document.getElementById(`mob-nav-${viewId}`);
        if(activeMobileLink) activeMobileLink.classList.add('active');

        // Show target view
        const targetView = document.getElementById(viewId);
        targetView.classList.remove('d-none');
        // Small delay to trigger fade in after display block is applied
        setTimeout(() => {
            targetView.classList.add('active');
        }, 50);

        this.currentView = viewId;
        
        // Close mobile navbar if open
        const navbarCollapse = document.getElementById('navbarNav');
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
            if (bsCollapse) bsCollapse.hide();
        }
        
        if(viewId === 'matches') {
            this.renderMatches();
        } else if (viewId === 'inbox') {
            this.renderInbox();
            // Clear notification badge when viewing inbox
            const badge = document.getElementById('notification-badge');
            if(badge) {
                badge.classList.add('d-none');
                badge.textContent = '0';
            }
        } else if (viewId === 'sent') {
            this.renderSent();
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // Render Tags in Compose Form
    renderTags() {
        const container = document.getElementById('tagContainer');
        if (!container) return;
        
        container.innerHTML = APP_DATA.tags.map(tag => `
            <div class="tag-checkbox-wrapper">
                <input type="checkbox" id="tag_${tag.id}" value="${tag.label}" name="tags">
                <label for="tag_${tag.id}">${tag.label}</label>
            </div>
        `).join('');
    },

    // Handle Form Submission
    setupEventListeners() {
        const form = document.getElementById('letterForm');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLetterSubmit();
            });
        }

        // Tab filters in Matches
        document.querySelectorAll('#matchTabs .nav-link').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('#matchTabs .nav-link').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.renderMatches(e.target.getAttribute('data-filter'));
            });
        });

        // Color Picker Logic
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                if(!this.isPremium) {
                    this.showAlert('Personalizar el color de tus cartas es una función exclusiva para usuarios Premium.', 'Función Premium');
                    return;
                }
                document.querySelectorAll('.color-option').forEach(el => el.classList.remove('active'));
                e.target.classList.add('active');
                document.getElementById('letterColor').value = e.target.getAttribute('data-color');
            });
        });

        // Reply Form Submission
        const customReplyForm = document.getElementById('customReplyForm');
        if(customReplyForm) {
            customReplyForm.addEventListener('submit', (e) => {
                this.handleCustomReplySubmit(e);
            });
        }
    },

    handleLetterSubmit() {
        // Enforce limit for free users
        if(!this.isPremium && APP_DATA.sentLetters.length >= 3) {
            this.showAlert('Has alcanzado el límite de 3 cartas diarias para cuentas gratuitas. ¡Actualízate a Premium para enviar cartas ilimitadas y personalizar su diseño!', 'Límite Alcanzado');
            return;
        }

        const title = document.getElementById('letterTitle').value || 'Sin título';
        const body = document.getElementById('letterBody').value;
        const selectedTagsInputs = document.querySelectorAll('input[name="tags"]:checked');
        const selectedTags = Array.from(selectedTagsInputs).map(input => input.value);
        const recipient = document.querySelector('input[name="recipient"]:checked').value;
        const visibility = document.querySelector('input[name="visibility"]:checked').value;
        const letterColor = document.getElementById('letterColor').value;

        if(selectedTags.length === 0) {
            this.showAlert('Por favor selecciona al menos una etiqueta para que podamos conectarte adecuadamente.', 'Faltan Etiquetas');
            return;
        }

        // Show Loading Overlay
        const overlay = document.getElementById('matchingOverlay');
        const titleEl = document.getElementById('matchingTitle');
        const subtitleEl = document.getElementById('matchingSubtitle');
        
        overlay.classList.remove('d-none');
        overlay.classList.add('d-flex');

        // Priority matching for Premium users (1s instead of 2.5s)
        const matchDelay = this.isPremium ? 1000 : 2500;
        if(this.isPremium) {
            titleEl.textContent = '⭐ Match Prioritario Premium';
            titleEl.classList.add('text-warning');
            subtitleEl.textContent = 'Conectando rápidamente con la comunidad...';
            document.querySelectorAll('.radar-circle').forEach(el => el.style.borderColor = 'var(--bs-warning)');
            const radarIcon = document.querySelector('.matching-radar i');
            if(radarIcon) radarIcon.classList.replace('text-primary', 'text-warning');
        } else {
            titleEl.textContent = 'Buscando el match perfecto...';
            titleEl.classList.remove('text-warning');
            subtitleEl.textContent = 'Analizando etiquetas de la carta.';
            document.querySelectorAll('.radar-circle').forEach(el => el.style.borderColor = 'var(--bs-primary)');
            const radarIcon = document.querySelector('.matching-radar i');
            if(radarIcon) radarIcon.classList.replace('text-warning', 'text-primary');
        }

        // Simulate Match Process Animation
        setTimeout(() => {
            titleEl.textContent = '¡Carta Enviada!';
            titleEl.classList.remove('text-warning');
            subtitleEl.textContent = recipient === 'community' 
                ? 'Hemos conectado tu carta con la comunidad de manera ' + (visibility === 'public' ? 'pública' : 'privada') + '.' 
                : 'Tu carta ha sido enviada al profesional de manera segura.';
            
            // Guardamos la carta enviada en la lista de "Mis Cartas"
            const sentLetter = {
                id: Date.now(),
                title: title,
                body: body,
                tags: selectedTags,
                type: recipient,
                visibility: visibility,
                date: 'Justo ahora',
                author: 'Tú',
                color: letterColor,
                isPremiumAuthor: this.isPremium
            };
            APP_DATA.sentLetters.unshift(sentLetter);

            // Si es pública, la publicamos también en el feed de la Comunidad para que otros la vean
            if(visibility === 'public') {
                const publicMatch = { ...sentLetter, author: 'Usuario Anónimo' }; // Para que se vea como si fuera de alguien anónimo en el feed
                APP_DATA.matches.unshift(publicMatch);
            }
            
            // Update limit indicator after sending
            this.updateLimitIndicator();
            
            setTimeout(() => {
                // Reset form
                document.getElementById('letterForm').reset();
                titleEl.textContent = 'Buscando el match perfecto...';
                titleEl.classList.remove('text-warning');
                subtitleEl.textContent = 'Analizando etiquetas de la carta.';
                document.querySelectorAll('.radar-circle').forEach(el => el.style.borderColor = 'var(--bs-primary)');
                const radarIcon = document.querySelector('.matching-radar i');
                if(radarIcon) radarIcon.classList.replace('text-warning', 'text-primary');
                
                // Hide overlay and navigate to Home or Inbox to wait for the response
                overlay.classList.add('d-none');
                overlay.classList.remove('d-flex');
                
                this.navigate('home');

                // Show Toast Notification that a message has been sent successfully
                this.showToast('newLetterToast');
                
                // Simulate an incoming private message after a short delay
                this.simulateIncomingMessage(title);
                
            }, 2000);

        }, matchDelay);
    },

    simulateIncomingMessage(relatedTitle) {
        setTimeout(() => {
            const privateMessage = {
                id: Date.now(),
                title: `Nuevo mensaje directo sobre: ${relatedTitle}`,
                body: `Hola, me conmovió mucho lo que escribiste y quería responderte por privado. Sé lo difícil que es pasar por esto. Si alguna vez necesitas hablar, aquí estoy.`,
                tags: ['Mensaje Privado'],
                type: 'private',
                date: 'Justo ahora',
                author: 'Usuario Empático'
            };

            APP_DATA.inbox.unshift(privateMessage);
            
            // Show Toast Notification
            this.showToast('replyToast');

            // Update Notification Badge
            const badge = document.getElementById('notification-badge');
            if(badge) {
                badge.classList.remove('d-none');
                let currentCount = parseInt(badge.textContent) || 0;
                badge.textContent = currentCount + 1;
            }

            // Re-render inbox if we are currently on the inbox view
            if(this.currentView === 'inbox') {
                this.renderInbox();
            }
        }, 5000); // 5 seconds after sending
    },

    // Render Matches List
    renderMatches(filter = 'all') {
        const container = document.getElementById('matchesContainer');
        if(!container) return;

        const filteredMatches = APP_DATA.matches.filter(m => filter === 'all' || m.type === filter);

        if(filteredMatches.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fa-regular fa-folder-open display-1 text-secondary opacity-25 mb-3"></i>
                    <h4 class="text-secondary">No hay cartas en esta categoría</h4>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredMatches.map((match, index) => {
            
            // Insert fake ads more often if not premium (every 2 items)
            let adHtml = '';
            if(!this.isPremium && index % 2 === 1) {
                const ads = [
                    { title: 'Sanar desde Adentro', desc: 'Un libro práctico sobre cómo gestionar la ansiedad.', icon: 'fa-book-open-reader', btn: 'Leer primer capítulo' },
                    { title: 'Terapia 24/7 en Línea', desc: 'Conecta con profesionales de la salud mental hoy mismo.', icon: 'fa-user-doctor', btn: 'Agendar cita' },
                    { title: 'Meditación Guiada', desc: 'Prueba la nueva app de relajación para mejorar tu sueño.', icon: 'fa-headphones', btn: 'Probar Gratis' }
                ];
                const ad = ads[Math.floor(index / 2) % ads.length];
                
                adHtml = `
                    <div class="col-md-6 mb-4 fake-ad">
                        <div class="card glass-panel h-100 border-0 p-1 bg-soft-primary bg-opacity-10 position-relative overflow-hidden" style="border: 1px dashed rgba(var(--bs-primary-rgb), 0.3) !important;">
                            <span class="badge bg-secondary position-absolute top-0 end-0 m-2" style="font-size:0.6rem; opacity:0.7">Anuncio Patrocinado</span>
                            <div class="card-body p-4 text-center d-flex flex-column justify-content-center align-items-center">
                                <i class="fa-solid ${ad.icon} display-4 text-primary mb-3 opacity-50"></i>
                                <h6 class="fw-bold text-light">${ad.title}</h6>
                                <p class="text-secondary small mb-3">${ad.desc}</p>
                                <button class="btn btn-sm btn-primary rounded-pill px-4">${ad.btn}</button>
                            </div>
                        </div>
                    </div>
                `;
            }

            return adHtml + `
            <div class="col-md-6 mb-4">
                <div class="card glass-panel h-100 match-card border-0 custom-bg-${match.color || 'default'}">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div class="d-flex align-items-center gap-2">
                                <div class="bg-soft-primary p-2 rounded-circle">
                                    <i class="fa-solid ${match.type === 'community' ? 'fa-users text-primary' : 'fa-user-doctor text-info'}"></i>
                                </div>
                                <div>
                                    <h6 class="mb-0 fw-bold text-white">
                                        ${match.author} 
                                        ${match.isPremiumAuthor ? '<i class="fa-solid fa-crown text-warning ms-1" title="Usuario Premium"></i>' : ''}
                                    </h6>
                                    <small class="text-secondary">${match.date}</small>
                                </div>
                            </div>
                        </div>
                        <h5 class="card-title fw-bold text-light">${match.title}</h5>
                        <p class="card-text text-secondary line-clamp-3">${match.body}</p>
                        
                        ${match.replies && match.replies.length > 0 ? `
                        <div class="mt-4 pt-3 border-top border-secondary border-opacity-25">
                            <h6 class="text-secondary fs-7 mb-3"><i class="fa-solid fa-comments me-2"></i>Tus comentarios:</h6>
                            ${match.replies.map(reply => `
                                <div class="bg-dark bg-opacity-25 rounded p-3 mb-2 border border-secondary border-opacity-25">
                                    <div class="d-flex justify-content-between mb-1">
                                        <small class="fw-bold text-primary">${reply.author}</small>
                                        <small class="text-secondary" style="font-size: 0.7rem">${reply.date}</small>
                                    </div>
                                    <p class="mb-0 text-light small">${reply.body}</p>
                                </div>
                            `).join('')}
                        </div>
                        ` : ''}
                    </div>
                    <div class="card-footer bg-transparent border-top border-secondary border-opacity-25 p-4 pt-3 d-flex justify-content-between align-items-center">
                        <div class="d-flex flex-wrap gap-2">
                            ${match.tags.map(tag => `<span class="card-tag">${tag}</span>`).join('')}
                        </div>
                        <button class="btn btn-sm btn-outline-primary rounded-pill px-3" onclick="app.openReplyModal(${match.id})">
                            <i class="fa-solid fa-reply me-1"></i> Responder
                        </button>
                    </div>
                </div>
            </div>
            `;
        }).join('');
    },

    openReplyModal(matchId) {
        let match = APP_DATA.matches.find(m => m.id === matchId);
        if(!match) {
            match = APP_DATA.inbox.find(m => m.id === matchId);
        }
        if(!match) return;

        document.getElementById('customReplyToMatchId').value = matchId;
        document.getElementById('customReplyModalOriginalText').textContent = `"${match.body.substring(0, 100)}..."`;
        document.getElementById('customReplyBody').value = '';

        const modal = document.getElementById('customReplyModal');
        modal.classList.remove('d-none');
        setTimeout(() => modal.classList.add('active'), 10);
    },

    closeCustomModal() {
        const modal = document.getElementById('customReplyModal');
        modal.classList.remove('active');
        setTimeout(() => modal.classList.add('d-none'), 300);
    },

    handleCustomReplySubmit(e) {
        e.preventDefault();
        
        const matchId = document.getElementById('customReplyToMatchId').value;
        const replyBody = document.getElementById('customReplyBody').value;
        let match = APP_DATA.matches.find(m => m.id == matchId) || APP_DATA.inbox.find(m => m.id == matchId);

        if (match) {
            if (!match.replies) match.replies = [];
            match.replies.push({
                body: replyBody,
                author: 'Tú',
                date: 'Justo ahora'
            });

            // If it's an inbox message, it also needs replies array.
            if (this.currentView === 'matches') this.renderMatches();
            if (this.currentView === 'inbox') this.renderInbox();
        }

        this.closeCustomModal();

        // Simulate sending reply
        setTimeout(() => {
            this.showAlert('Tu respuesta ha sido enviada con éxito. Llegará a su buzón privado.', 'Mensaje Enviado');
        }, 300);
    },

    showToast(toastId) {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        }
    },

    // Render Inbox Messages
    renderInbox() {
        const container = document.getElementById('inboxContainer');
        if(!container) return;

        if(APP_DATA.inbox.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fa-solid fa-inbox display-1 text-secondary opacity-25 mb-3"></i>
                    <h4 class="text-secondary">Tu buzón está vacío</h4>
                    <p class="text-secondary">Aquí recibirás los mensajes directos y respuestas privadas.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = APP_DATA.inbox.map(msg => `
            <div class="col-12 mb-3">
                <div class="card glass-panel match-card border-0">
                    <div class="card-body p-4 d-flex gap-4 align-items-start flex-column flex-md-row">
                        <div class="bg-soft-primary p-3 rounded-circle shrink-0">
                            <i class="fa-solid fa-envelope text-info fs-4"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h6 class="mb-0 fw-bold text-white">${msg.author}</h6>
                                <small class="text-secondary">${msg.date}</small>
                            </div>
                            <h5 class="card-title fw-bold text-light">${msg.title}</h5>
                            <p class="card-text text-secondary mb-0">${msg.body}</p>
                            
                            ${msg.replies && msg.replies.length > 0 ? `
                            <div class="mt-4 pt-3 border-top border-secondary border-opacity-25 w-100">
                                <h6 class="text-secondary fs-7 mb-3"><i class="fa-solid fa-comments me-2"></i>Tus comentarios:</h6>
                                ${msg.replies.map(reply => `
                                    <div class="bg-dark bg-opacity-25 rounded p-3 mb-2 border border-secondary border-opacity-25">
                                        <div class="d-flex justify-content-between mb-1">
                                            <small class="fw-bold text-primary">${reply.author}</small>
                                            <small class="text-secondary" style="font-size: 0.7rem">${reply.date}</small>
                                        </div>
                                        <p class="mb-0 text-light small">${reply.body}</p>
                                    </div>
                                `).join('')}
                            </div>
                            ` : ''}

                            <div class="mt-3 text-end w-100">
                                <button class="btn btn-sm btn-outline-primary rounded-pill px-3" onclick="app.openReplyModal(${msg.id})">
                                    <i class="fa-solid fa-reply me-1"></i> Responder
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // Render Sent Letters
    renderSent() {
        const container = document.getElementById('sentContainer');
        if(!container) return;

        if(APP_DATA.sentLetters.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fa-solid fa-paper-plane display-1 text-secondary opacity-25 mb-3"></i>
                    <h4 class="text-secondary">No has enviado ninguna carta</h4>
                    <p class="text-secondary">Escribe lo que sientes para conectarte con la comunidad.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = APP_DATA.sentLetters.map(letter => `
            <div class="col-md-6 mb-4">
                <div class="card glass-panel h-100 match-card border-0 opacity-75 custom-bg-${letter.color || 'default'}">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div class="d-flex align-items-center gap-2">
                                <div class="bg-soft-primary p-2 rounded-circle">
                                    <i class="fa-solid fa-paper-plane text-success"></i>
                                </div>
                                <div>
                                    <h6 class="mb-0 fw-bold text-white">Enviada a: ${letter.type === 'community' ? 'Comunidad' : 'Profesional'}</h6>
                                    <small class="text-secondary">${letter.date} • ${letter.visibility === 'public' ? '<i class="fa-solid fa-eye text-success"></i> Pública' : '<i class="fa-solid fa-eye-slash text-warning"></i> Privada'}</small>
                                </div>
                            </div>
                        </div>
                        <h5 class="card-title fw-bold text-light">${letter.title}</h5>
                        <p class="card-text text-secondary line-clamp-3">${letter.body}</p>
                    </div>
                    <div class="card-footer bg-transparent border-top border-secondary border-opacity-25 p-4 pt-3">
                        <div class="d-flex flex-wrap gap-2">
                            ${letter.tags.map(tag => `<span class="card-tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    },

    updateBadge() {
        const badge = document.getElementById('match-count');
        if(badge) badge.textContent = APP_DATA.matches.length;
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
