/* ========================================
   LIBRARY.JS — Biblioteca de moléculas descubiertas
   ======================================== */

const Library = {
    discovered: [],      // IDs de moléculas descubiertas
    storageKey: 'molecule_game_discovered',

    /** Inicializar: cargar progreso desde localStorage */
    init() {
        this.load();
        this.updateBadge();
    },

    /** Cargar progreso guardado */
    load() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            this.discovered = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.discovered = [];
        }
    },

    /** Guardar progreso */
    save() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.discovered));
        } catch (e) {
            console.warn('No se pudo guardar el progreso:', e);
        }
    },

    /** ¿La molécula ya fue descubierta? */
    isDiscovered(moleculeId) {
        return this.discovered.includes(moleculeId);
    },

    /** Registrar un nuevo descubrimiento */
    discover(moleculeId) {
        if (this.isDiscovered(moleculeId)) return false;
        this.discovered.push(moleculeId);
        this.save();
        this.updateBadge();
        return true;
    },

    /** Actualizar el badge del botón de biblioteca */
    updateBadge() {
        const badge = document.getElementById('library-badge');
        const count = this.discovered.length;
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    },

    /** Renderizar la grilla de biblioteca */
    renderGrid() {
        const grid = document.getElementById('library-grid');
        const progress = document.getElementById('library-progress');

        grid.innerHTML = '';
        progress.textContent = `${this.discovered.length}/${MOLECULE_DB.length}`;

        MOLECULE_DB.forEach((mol, index) => {
            const isDiscovered = this.isDiscovered(mol.id);

            const card = document.createElement('div');
            card.className = `molecule-card ${isDiscovered ? 'discovered' : 'locked'}`;
            card.style.animationDelay = `${index * 0.04}s`; // Efecto cascada

            if (isDiscovered) {
                card.innerHTML = `
                    <span class="card-icon">${mol.emoji}</span>
                    <span class="card-formula">${mol.formula}</span>
                    <span class="card-name">${mol.name}</span>
                `;
                card.addEventListener('click', () => this.showDetail(mol));
            } else {
                card.innerHTML = `
                    <span class="card-icon">🔒</span>
                    <span class="card-formula">???</span>
                    <span class="card-name">Sin descubrir</span>
                `;
            }

            grid.appendChild(card);
        });
    },

    /** Mostrar detalle de una molécula */
    showDetail(mol) {
        document.getElementById('detail-formula').textContent = mol.formula;
        document.getElementById('detail-name').textContent = mol.name;
        document.getElementById('detail-fact').textContent = mol.fact;
        document.getElementById('detail-modal').classList.remove('hidden');
    },

    /** Abrir la pantalla de biblioteca */
    open() {
        this.renderGrid();
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('library-screen').classList.add('active');
    },

    /** Cerrar la pantalla de biblioteca */
    close() {
        document.getElementById('library-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');
    }
};
