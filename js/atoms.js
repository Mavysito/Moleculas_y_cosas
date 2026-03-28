/* ========================================
   ATOMS.JS — Definiciones de átomos y clase Atom
   ======================================== */

// Tabla de propiedades de cada elemento
const ELEMENT_DATA = {
    H:  { name: 'Hidrógeno',  symbol: 'H',  valences: [1],          color: '#e0e0e0', strokeColor: '#ffffff', radius: 20, mass: 1 },
    C:  { name: 'Carbono',    symbol: 'C',  valences: [4],          color: '#555555', strokeColor: '#888888', radius: 28, mass: 12 },
    O:  { name: 'Oxígeno',    symbol: 'O',  valences: [2, 3],       color: '#ff4444', strokeColor: '#ff6666', radius: 24, mass: 16 },
    N:  { name: 'Nitrógeno',  symbol: 'N',  valences: [3, 4],       color: '#4488ff', strokeColor: '#66aaff', radius: 24, mass: 14 },
    S:  { name: 'Azufre',     symbol: 'S',  valences: [2, 4, 6],    color: '#ddcc00', strokeColor: '#ffee44', radius: 26, mass: 32 },
    Cl: { name: 'Cloro',      symbol: 'Cl', valences: [1, 3, 5, 7], color: '#44cc44', strokeColor: '#66ff66', radius: 24, mass: 35 },
};

// ID auto-incremental para cada átomo
let atomIdCounter = 0;

/**
 * Clase Atom — Representa un átomo en el canvas
 */
class Atom {
    constructor(element, x, y) {
        const data = ELEMENT_DATA[element];
        if (!data) throw new Error(`Elemento desconocido: ${element}`);

        this.id = ++atomIdCounter;
        this.element = element;
        this.symbol = data.symbol;
        this.name = data.name;
        this.valences = data.valences;
        this.color = data.color;
        this.strokeColor = data.strokeColor;
        this.radius = data.radius;
        this.mass = data.mass;

        // Posición
        this.x = x;
        this.y = y;

        // Estado
        this.usedValence = 0;      // Cantidad de enlaces actuales
        this.bonds = [];            // Referencias a los Bond en los que participa
        this.isDragging = false;
        this.glowIntensity = 0;     // Para animación de glow al crear enlace
    }

    /** El estado de valencia objetivo (el menor posible que sea >= a los enlaces usados) */
    get targetValence() {
        for (let v of this.valences) {
            if (v >= this.usedValence) return v;
        }
        return this.valences[this.valences.length - 1]; // Fallback al máximo
    }

    /** Valencia disponible en el nivel actual de expansión */
    get freeValence() {
        return this.targetValence - this.usedValence;
    }

    /** ¿Puede formar al menos un enlace más por acercamiento? (sin forzar expansión) */
    get canBond() {
        return this.freeValence > 0;
    }

    /** ¿Puede aceptar N enlaces forzando si es necesario expandir su valencia (ej: doble tap)? */
    canAccept(bondsToAdd) {
        const future = this.usedValence + bondsToAdd;
        return this.valences.some(v => v >= future);
    }

    /** Distancia a otro átomo */
    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /** ¿El punto (px, py) está dentro del átomo? */
    containsPoint(px, py) {
        const dx = this.x - px;
        const dy = this.y - py;
        return (dx * dx + dy * dy) <= (this.radius + 8) * (this.radius + 8); // +8px de margen para touch
    }

    /** Dibujar el átomo en el canvas */
    draw(ctx) {
        ctx.save();

        // Glow animado (cuando acaba de formar enlace)
        if (this.glowIntensity > 0) {
            ctx.shadowColor = this.strokeColor;
            ctx.shadowBlur = 20 * this.glowIntensity;
            this.glowIntensity = Math.max(0, this.glowIntensity - 0.02);
        }

        // Círculo exterior (borde luminoso)
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

        // Gradiente radial para dar profundidad
        const gradient = ctx.createRadialGradient(
            this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.1,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, this.lightenColor(this.color, 40));
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 30));

        ctx.fillStyle = gradient;
        ctx.fill();

        // Borde
        ctx.strokeStyle = this.strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Indicador de valencia (puntos pequeños alrededor)
        this.drawValenceIndicator(ctx);

        // Símbolo del elemento
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${this.radius * 0.85}px 'JetBrains Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, this.x, this.y + 1);

        ctx.restore();
    }

    /** Dibujar puntos de valencia disponible alrededor del átomo */
    drawValenceIndicator(ctx) {
        const dotRadius = 3;
        const orbitRadius = this.radius + 8;
        const totalSlots = this.targetValence;
        const startAngle = -Math.PI / 2;

        for (let i = 0; i < totalSlots; i++) {
            const angle = startAngle + (i / totalSlots) * Math.PI * 2;
            const dx = Math.cos(angle) * orbitRadius;
            const dy = Math.sin(angle) * orbitRadius;

            ctx.beginPath();
            ctx.arc(this.x + dx, this.y + dy, dotRadius, 0, Math.PI * 2);

            if (i < this.freeValence) {
                // Valencia libre: punto brillante
                ctx.fillStyle = this.strokeColor;
                ctx.fill();
            } else {
                // Valencia usada: punto apagado
                ctx.fillStyle = 'rgba(255,255,255,0.15)';
                ctx.fill();
            }
        }
    }

    /** Aclarar un color hex */
    lightenColor(hex, amount) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.min(255, (num >> 16) + amount);
        const g = Math.min(255, ((num >> 8) & 0x00FF) + amount);
        const b = Math.min(255, (num & 0x0000FF) + amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    /** Oscurecer un color hex */
    darkenColor(hex, amount) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.max(0, (num >> 16) - amount);
        const g = Math.max(0, ((num >> 8) & 0x00FF) - amount);
        const b = Math.max(0, (num & 0x0000FF) - amount);
        return `rgb(${r}, ${g}, ${b})`;
    }
}
