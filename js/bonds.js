/* ========================================
   BONDS.JS — Sistema de enlaces químicos
   ======================================== */

// Tipo de enlace
const BOND_SINGLE = 1;
const BOND_DOUBLE = 2;
const BOND_TRIPLE = 3;

// Distancia máxima para formar enlace (px)
const BOND_DISTANCE = 70;

/**
 * Clase Bond — Representa un enlace entre dos átomos
 */
class Bond {
    constructor(atomA, atomB, type = BOND_SINGLE) {
        this.atomA = atomA;
        this.atomB = atomB;
        this.type = type; // 1, 2 o 3
        this.animProgress = 0; // Para animación de formación
    }

    /** ¿Este enlace conecta estos dos átomos? */
    connects(a, b) {
        return (this.atomA === a && this.atomB === b) ||
               (this.atomA === b && this.atomB === a);
    }

    /** ¿El punto (px, py) está cerca de este enlace? (para touch en el enlace) */
    containsPoint(px, py) {
        // Distancia del punto a la línea entre atomA y atomB
        const ax = this.atomA.x, ay = this.atomA.y;
        const bx = this.atomB.x, by = this.atomB.y;

        const lenSq = (bx - ax) * (bx - ax) + (by - ay) * (by - ay);
        if (lenSq === 0) return false;

        let t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / lenSq;
        t = Math.max(0, Math.min(1, t));

        const closestX = ax + t * (bx - ax);
        const closestY = ay + t * (by - ay);

        const dist = Math.sqrt((px - closestX) * (px - closestX) + (py - closestY) * (py - closestY));
        return dist < 15; // 15px de tolerancia
    }

    /** Ciclar el tipo de enlace: single → double → triple → single */
    cycleType() {
        const newType = this.type % 3 + 1; // 1→2→3→1

        // Verificar que ambos átomos tengan valencia para subir
        if (newType > this.type) {
            const extraNeeded = newType - this.type;
            if (!this.atomA.canAccept(extraNeeded) || !this.atomB.canAccept(extraNeeded)) {
                // No hay valencia suficiente soportada, volver a simple
                const released = this.type - 1;
                this.atomA.usedValence -= released;
                this.atomB.usedValence -= released;
                this.type = BOND_SINGLE;
                return;
            }
            this.atomA.usedValence += extraNeeded;
            this.atomB.usedValence += extraNeeded;
        } else {
            // Bajando de triple a simple: liberar valencia
            const released = this.type - newType;
            this.atomA.usedValence -= released;
            this.atomB.usedValence -= released;
        }

        this.type = newType;
    }

    /** Dibujar el enlace en el canvas */
    draw(ctx) {
        // Animación de formación
        if (this.animProgress < 1) {
            this.animProgress = Math.min(1, this.animProgress + 0.05);
        }

        const ax = this.atomA.x;
        const ay = this.atomA.y;
        const bx = this.atomB.x;
        const by = this.atomB.y;

        // Vector dirección y perpendicular
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len === 0) return;

        // Vector normal (perpendicular)
        const nx = -dy / len;
        const ny = dx / len;

        // Offset desde el borde de cada átomo
        const startRatio = this.atomA.radius / len;
        const endRatio = 1 - this.atomB.radius / len;

        const sx = ax + dx * startRatio;
        const sy = ay + dy * startRatio;
        const ex = ax + dx * endRatio * this.animProgress + dx * startRatio * (1 - this.animProgress);
        const ey = ay + dy * endRatio * this.animProgress + dy * startRatio * (1 - this.animProgress);

        ctx.save();
        ctx.lineCap = 'round';

        // Color del enlace: mezcla de los colores de ambos átomos
        const gradient = ctx.createLinearGradient(sx, sy, ex, ey);
        gradient.addColorStop(0, this.atomA.strokeColor);
        gradient.addColorStop(1, this.atomB.strokeColor);
        ctx.strokeStyle = gradient;

        const spacing = 5; // Espacio entre líneas paralelas

        if (this.type === BOND_SINGLE) {
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
        } else if (this.type === BOND_DOUBLE) {
            ctx.lineWidth = 2.5;
            for (let i = -1; i <= 1; i += 2) {
                const offset = i * spacing * 0.5;
                ctx.beginPath();
                ctx.moveTo(sx + nx * offset, sy + ny * offset);
                ctx.lineTo(ex + nx * offset, ey + ny * offset);
                ctx.stroke();
            }
        } else if (this.type === BOND_TRIPLE) {
            ctx.lineWidth = 2;
            for (let i = -1; i <= 1; i++) {
                const offset = i * spacing;
                ctx.beginPath();
                ctx.moveTo(sx + nx * offset, sy + ny * offset);
                ctx.lineTo(ex + nx * offset, ey + ny * offset);
                ctx.stroke();
            }
        }

        ctx.restore();
    }
}

/**
 * Gestor de enlaces — funciones para crear/eliminar enlaces
 */
const BondManager = {
    bonds: [],

    /** Intentar crear enlace entre dos átomos */
    tryBond(atomA, atomB) {
        // No crear enlace consigo mismo
        if (atomA === atomB) return false;

        // Verificar si ya existe enlace entre ellos
        const existing = this.bonds.find(b => b.connects(atomA, atomB));
        if (existing) return false;

        // Verificar valencia
        if (!atomA.canBond || !atomB.canBond) return false;

        // Verificar distancia
        if (atomA.distanceTo(atomB) > BOND_DISTANCE) return false;

        // Crear enlace
        const bond = new Bond(atomA, atomB);
        atomA.usedValence++;
        atomB.usedValence++;
        atomA.bonds.push(bond);
        atomB.bonds.push(bond);
        this.bonds.push(bond);

        // Triggerear glow
        atomA.glowIntensity = 1;
        atomB.glowIntensity = 1;

        return true;
    },

    /** Eliminar un enlace */
    removeBond(bond) {
        // Restaurar valencia
        bond.atomA.usedValence -= bond.type;
        bond.atomB.usedValence -= bond.type;

        // Quitar de las listas de los átomos
        bond.atomA.bonds = bond.atomA.bonds.filter(b => b !== bond);
        bond.atomB.bonds = bond.atomB.bonds.filter(b => b !== bond);

        // Quitar de la lista global
        this.bonds = this.bonds.filter(b => b !== bond);
    },

    /** Eliminar todos los enlaces de un átomo */
    removeAtomBonds(atom) {
        const bondsToRemove = [...atom.bonds];
        bondsToRemove.forEach(b => this.removeBond(b));
    },

    /** Limpiar todos los enlaces */
    clearAll() {
        this.bonds = [];
    },

    /** Buscar enlace en un punto (para tap/click en enlaces) */
    findBondAt(px, py) {
        return this.bonds.find(b => b.containsPoint(px, py));
    },

    /** Dibujar todos los enlaces */
    drawAll(ctx) {
        this.bonds.forEach(b => b.draw(ctx));
    }
};
