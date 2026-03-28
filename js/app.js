/* ========================================
   APP.JS — Punto de entrada y coordinación
   ======================================== */

const App = {
    particlesCanvas: null,
    particlesCtx: null,
    particles: [],

    /** Inicializar la aplicación */
    init() {
        // Inicializar módulos
        GameCanvas.init();
        Library.init();

        // Canvas de partículas
        this.particlesCanvas = document.getElementById('particles-canvas');
        this.particlesCtx = this.particlesCanvas.getContext('2d');
        this.resizeParticles();
        window.addEventListener('resize', () => this.resizeParticles());

        // Botones de la paleta de átomos
        document.querySelectorAll('.atom-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const element = btn.dataset.element;
                GameCanvas.addAtom(element);

                // Feedback visual: animación del botón
                btn.style.transform = 'scale(0.85)';
                setTimeout(() => btn.style.transform = '', 150);
            });

            // También para touch
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const element = btn.dataset.element;
                GameCanvas.addAtom(element);
                btn.style.transform = 'scale(0.85)';
                setTimeout(() => btn.style.transform = '', 150);
            }, { passive: false });
        });

        // Botón Limpiar
        document.getElementById('btn-clear').addEventListener('click', () => {
            GameCanvas.clearAll();
            document.getElementById('molecule-status').textContent = '';
        });

        // Botón Biblioteca
        document.getElementById('btn-library').addEventListener('click', () => {
            Library.open();
        });

        // Botón Volver (desde biblioteca)
        document.getElementById('btn-back').addEventListener('click', () => {
            Library.close();
        });

        // Cerrar modal de descubrimiento
        document.getElementById('btn-close-discovery').addEventListener('click', () => {
            document.getElementById('discovery-modal').classList.add('hidden');
        });

        // Cerrar modal de detalle
        document.getElementById('btn-close-detail').addEventListener('click', () => {
            document.getElementById('detail-modal').classList.add('hidden');
        });

        // Cerrar modales al tocar backdrop
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', () => {
                backdrop.parentElement.classList.add('hidden');
            });
        });

        // Loop de partículas
        this.renderParticles();
    },

    /** Redimensionar canvas de partículas */
    resizeParticles() {
        const dpr = window.devicePixelRatio || 1;
        this.particlesCanvas.width = window.innerWidth * dpr;
        this.particlesCanvas.height = window.innerHeight * dpr;
        this.particlesCtx.scale(dpr, dpr);
    },

    /**
     * Callback cuando se descubre una molécula
     * Llamado desde GameCanvas.checkMolecules()
     */
    onMoleculeDiscovered(molecule) {
        // Verificar si es realmente nueva
        const isNew = Library.discover(molecule.id);

        if (isNew) {
            // ¡Nuevo descubrimiento!
            this.showDiscoveryAnimation(molecule);
            this.spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 40);
        }
    },

    /** Mostrar modal de descubrimiento */
    showDiscoveryAnimation(molecule) {
        const modal = document.getElementById('discovery-modal');
        document.getElementById('discovery-formula').textContent = molecule.formula;
        document.getElementById('discovery-name').textContent = molecule.name;
        document.getElementById('discovery-fact').textContent = molecule.fact;

        modal.classList.remove('hidden');

        // Vibrar si está disponible (mobile)
        if (navigator.vibrate) {
            navigator.vibrate([50, 30, 100]);
        }
    },

    /** Crear partículas de celebración */
    spawnParticles(x, y, count) {
        const colors = ['#00f0ff', '#39ff14', '#ff2d95', '#b14dff', '#ffe600', '#ff6b2b'];

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const speed = 2 + Math.random() * 4;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 2 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: 0.01 + Math.random() * 0.02,
                gravity: 0.05
            });
        }
    },

    /** Renderizar y actualizar partículas */
    renderParticles() {
        const ctx = this.particlesCtx;
        const w = window.innerWidth;
        const h = window.innerHeight;

        ctx.clearRect(0, 0, w, h);

        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.alpha -= p.decay;
            p.vx *= 0.99;

            if (p.alpha <= 0) return false;

            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            return true;
        });

        requestAnimationFrame(() => this.renderParticles());
    }
};

// ========================
// INIT
// ========================
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
