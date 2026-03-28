/* ========================================
   CANVAS.JS — Renderizado y eventos táctiles
   ======================================== */

const GameCanvas = {
    canvas: null,
    ctx: null,
    atoms: [],           // Todos los átomos en el canvas
    dragAtom: null,       // Átomo siendo arrastrado
    dragOffset: { x: 0, y: 0 },
    longPressTimer: null,
    lastTapTime: 0,
    gridSize: 40,

    /** Inicializar el canvas */
    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();

        // Eventos de resize
        window.addEventListener('resize', () => this.resize());

        // Eventos táctiles
        this.canvas.addEventListener('touchstart', (e) => this.onPointerDown(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.onPointerMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.onPointerUp(e), { passive: false });
        this.canvas.addEventListener('touchcancel', (e) => this.onPointerUp(e), { passive: false });

        // Eventos de mouse (para desarrollo en desktop)
        this.canvas.addEventListener('mousedown', (e) => this.onPointerDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onPointerMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onPointerUp(e));

        // Iniciar loop de renderizado
        this.render();
    },

    /** Ajustar tamaño del canvas al viewport */
    resize() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.ctx.scale(dpr, dpr);
    },

    /** Obtener coordenadas del pointer (touch o mouse) */
    getPointerPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        if (e.touches && e.touches.length > 0) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        if (e.changedTouches && e.changedTouches.length > 0) {
            return {
                x: e.changedTouches[0].clientX - rect.left,
                y: e.changedTouches[0].clientY - rect.top
            };
        }
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    },

    /** Buscar un átomo en una posición */
    findAtomAt(x, y) {
        // Buscar de atrás hacia adelante (el último dibujado está "encima")
        for (let i = this.atoms.length - 1; i >= 0; i--) {
            if (this.atoms[i].containsPoint(x, y)) {
                return this.atoms[i];
            }
        }
        return null;
    },

    /** Añadir un átomo al canvas */
    addAtom(element) {
        const canvasW = window.innerWidth;
        const canvasH = window.innerHeight;

        // Posición centrada con un poco de aleatoriedad
        const x = canvasW / 2 + (Math.random() - 0.5) * 100;
        const y = canvasH / 2 + (Math.random() - 0.5) * 100;

        const atom = new Atom(element, x, y);
        this.atoms.push(atom);
        atom.glowIntensity = 1; // Animación de aparición
        return atom;
    },

    /** Eliminar un átomo */
    removeAtom(atom) {
        BondManager.removeAtomBonds(atom);
        this.atoms = this.atoms.filter(a => a !== atom);
    },

    /** Limpiar todo el canvas */
    clearAll() {
        this.atoms = [];
        BondManager.clearAll();
        atomIdCounter = 0;
    },

    // ========================
    // EVENTOS DE POINTER
    // ========================

    onPointerDown(e) {
        e.preventDefault();
        const pos = this.getPointerPos(e);
        const atom = this.findAtomAt(pos.x, pos.y);

        if (atom) {
            // Iniciar drag del átomo
            this.dragAtom = atom;
            atom.isDragging = true;
            this.dragOffset.x = pos.x - atom.x;
            this.dragOffset.y = pos.y - atom.y;

            // Long press para eliminar
            this.longPressTimer = setTimeout(() => {
                if (this.dragAtom === atom) {
                    this.removeAtom(atom);
                    this.dragAtom = null;
                    this.checkMolecules();
                }
            }, 600);
        } else {
            // Verificar si tocó un enlace (para ciclar tipo)
            const bond = BondManager.findBondAt(pos.x, pos.y);
            if (bond) {
                bond.cycleType();
                this.checkMolecules();
            }
        }
    },

    onPointerMove(e) {
        e.preventDefault();
        if (!this.dragAtom) return;

        // Cancelar long press si se movió
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }

        const pos = this.getPointerPos(e);
        this.dragAtom.x = pos.x - this.dragOffset.x;
        this.dragAtom.y = pos.y - this.dragOffset.y;

        // Mantener dentro del canvas
        const r = this.dragAtom.radius;
        this.dragAtom.x = Math.max(r, Math.min(window.innerWidth - r, this.dragAtom.x));
        this.dragAtom.y = Math.max(r + 60, Math.min(window.innerHeight - r - 90, this.dragAtom.y));
    },

    onPointerUp(e) {
        e.preventDefault();

        // Cancelar long press
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }

        if (!this.dragAtom) return;

        const atom = this.dragAtom;
        atom.isDragging = false;

        // Intentar formar enlaces con átomos cercanos
        let bondFormed = false;
        for (const other of this.atoms) {
            if (other === atom) continue;
            if (atom.distanceTo(other) < BOND_DISTANCE && atom.canBond && other.canBond) {
                if (BondManager.tryBond(atom, other)) {
                    bondFormed = true;
                }
            }
        }

        // Si se formó algún enlace, verificar moléculas
        if (bondFormed) {
            this.checkMolecules();
        }

        this.dragAtom = null;
    },

    /** Verificar si hay alguna molécula completa */
    checkMolecules() {
        const result = MoleculeDetector.detect(this.atoms);
        const statusEl = document.getElementById('molecule-status');

        if (result) {
            const { molecule } = result;

            // Mostrar estado
            statusEl.textContent = molecule.formula;
            statusEl.classList.add('found');
            setTimeout(() => statusEl.classList.remove('found'), 1000);

            // Notificar al App para manejar descubrimiento
            if (typeof App !== 'undefined' && App.onMoleculeDiscovered) {
                App.onMoleculeDiscovered(molecule);
            }
        } else {
            // Mostrar firma parcial si hay átomos conectados
            const groups = MoleculeDetector.getConnectedGroups(this.atoms);
            const largestGroup = groups.reduce((a, b) => a.length > b.length ? a : b, []);
            if (largestGroup.length > 1) {
                const sig = MoleculeDetector.getSignature(largestGroup);
                const partial = Object.entries(sig)
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([el, count]) => count > 1 ? `${el}${this.subscript(count)}` : el)
                    .join('');
                statusEl.textContent = partial + ' ...';
                statusEl.classList.remove('found');
            } else {
                statusEl.textContent = '';
            }
        }
    },

    /** Convertir número a subíndice unicode */
    subscript(n) {
        const subs = '₀₁₂₃₄₅₆₇₈₉';
        return String(n).split('').map(d => subs[parseInt(d)]).join('');
    },

    // ========================
    // RENDERIZADO
    // ========================

    /** Dibujar grilla de fondo */
    drawGrid() {
        const ctx = this.ctx;
        const w = window.innerWidth;
        const h = window.innerHeight;

        ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
        ctx.lineWidth = 1;

        for (let x = 0; x < w; x += this.gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }

        for (let y = 0; y < h; y += this.gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
    },

    /** Loop principal de renderizado */
    render() {
        const ctx = this.ctx;
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Limpiar
        ctx.clearRect(0, 0, w, h);

        // Fondo con gradiente sutil
        const bgGrad = ctx.createRadialGradient(w * 0.3, h * 0.3, 0, w * 0.5, h * 0.5, w * 0.8);
        bgGrad.addColorStop(0, '#0d1225');
        bgGrad.addColorStop(1, '#0a0e1a');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Grilla
        this.drawGrid();

        // Dibujar enlaces (debajo de los átomos)
        BondManager.drawAll(ctx);

        // Indicador de proximidad para el átomo que se está arrastrando
        if (this.dragAtom && this.dragAtom.canBond) {
            for (const other of this.atoms) {
                if (other === this.dragAtom) continue;
                const dist = this.dragAtom.distanceTo(other);
                if (dist < BOND_DISTANCE * 1.3 && other.canBond) {
                    // No dibujar si ya están enlazados
                    const existing = BondManager.bonds.find(b => b.connects(this.dragAtom, other));
                    if (!existing) {
                        // Línea punteada de proximidad
                        ctx.save();
                        ctx.strokeStyle = `rgba(0, 240, 255, ${Math.max(0, 1 - dist / (BOND_DISTANCE * 1.3)) * 0.4})`;
                        ctx.lineWidth = 2;
                        ctx.setLineDash([5, 5]);
                        ctx.beginPath();
                        ctx.moveTo(this.dragAtom.x, this.dragAtom.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.stroke();
                        ctx.restore();
                    }
                }
            }
        }

        // Dibujar átomos
        this.atoms.forEach(atom => atom.draw(ctx));

        requestAnimationFrame(() => this.render());
    }
};
