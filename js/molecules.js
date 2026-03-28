/* ========================================
   MOLECULES.JS — Base de datos y detección de moléculas
   ======================================== */

/**
 * Base de datos de moléculas conocidas
 * Cada molécula se identifica por su firma: un objeto con la cuenta de cada elemento
 * ordenada alfabéticamente (ej: {C:1, H:4} para CH₄)
 */
const MOLECULE_DB = [
    {
        id: 'H2',
        formula: 'H₂',
        name: 'Hidrógeno molecular',
        atoms: { H: 2 },
        bonds: [{ type: 1 }], // 1 enlace simple H-H
        fact: 'Descubierto por Henry Cavendish en 1766, lo llamó "aire inflamable". Es el elemento más abundante del universo.',
        emoji: '💨'
    },
    {
        id: 'O2',
        formula: 'O₂',
        name: 'Oxígeno molecular',
        atoms: { O: 2 },
        bonds: [{ type: 2 }],
        fact: 'Antoine Lavoisier le dio el nombre en 1777. Significa "formador de ácidos" en griego.',
        emoji: '🌬️'
    },
    {
        id: 'N2',
        formula: 'N₂',
        name: 'Nitrógeno molecular',
        atoms: { N: 2 },
        bonds: [{ type: 3 }],
        fact: 'Daniel Rutherford lo aisló en 1772 y lo llamó "aire nocivo". Compone el 78% de la atmósfera.',
        emoji: '🌫️'
    },
    {
        id: 'H2O',
        formula: 'H₂O',
        name: 'Agua',
        atoms: { H: 2, O: 1 },
        bonds: [{ type: 1 }, { type: 1 }],
        fact: 'La composición del agua fue un misterio hasta que Lavoisier la descompuso en hidrógeno y oxígeno en 1783.',
        emoji: '💧'
    },
    {
        id: 'CO2',
        formula: 'CO₂',
        name: 'Dióxido de carbono',
        atoms: { C: 1, O: 2 },
        bonds: [{ type: 2 }, { type: 2 }],
        fact: 'Joseph Black lo aisló en 1750 y lo llamó "aire fijo". Es el gas que exhalas al respirar.',
        emoji: '☁️'
    },
    {
        id: 'CH4',
        formula: 'CH₄',
        name: 'Metano',
        atoms: { C: 1, H: 4 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Alessandro Volta lo descubrió en 1776 en los pantanos de Italia. Es el principal componente del gas natural.',
        emoji: '🔥'
    },
    {
        id: 'NH3',
        formula: 'NH₃',
        name: 'Amoníaco',
        atoms: { H: 3, N: 1 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Conocido desde la antigüedad, su nombre viene del dios egipcio Amón. Se usaba como sales aromáticas.',
        emoji: '⚗️'
    },
    {
        id: 'HCl',
        formula: 'HCl',
        name: 'Ácido clorhídrico',
        atoms: { H: 1, Cl: 1 },
        bonds: [{ type: 1 }],
        fact: 'Jabir ibn Hayyan lo preparó en el siglo VIII. Tu estómago produce HCl para digerir la comida.',
        emoji: '🧫'
    },
    {
        id: 'CO',
        formula: 'CO',
        name: 'Monóxido de carbono',
        atoms: { C: 1, O: 1 },
        bonds: [{ type: 3 }],
        fact: 'Descubierto por Joseph Priestley en 1772. Es inodoro y peligroso, se lo conoce como "el asesino silencioso".',
        emoji: '⚠️'
    },
    {
        id: 'H2O2',
        formula: 'H₂O₂',
        name: 'Peróxido de hidrógeno',
        atoms: { H: 2, O: 2 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Louis Jacques Thénard lo descubrió en 1818. Es el "agua oxigenada" que usas para desinfectar heridas.',
        emoji: '🫧'
    },
    {
        id: 'SO2',
        formula: 'SO₂',
        name: 'Dióxido de azufre',
        atoms: { O: 2, S: 1 },
        bonds: [{ type: 2 }, { type: 2 }],
        fact: 'Los romanos lo usaban para blanquear togas quemando azufre. Es el olor de los volcanes.',
        emoji: '🌋'
    },
    {
        id: 'H2S',
        formula: 'H₂S',
        name: 'Sulfuro de hidrógeno',
        atoms: { H: 2, S: 1 },
        bonds: [{ type: 1 }, { type: 1 }],
        fact: 'El famoso olor a huevos podridos. Conocido desde la alquimia medieval como "gas hepático".',
        emoji: '🥚'
    },
    {
        id: 'O3',
        formula: 'O₃',
        name: 'Ozono',
        atoms: { O: 3 },
        bonds: [{ type: 1 }, { type: 2 }],
        fact: 'Christian Schönbein lo descubrió en 1839. Su nombre viene del griego "ozein" que significa "oler".',
        emoji: '🛡️'
    },
    {
        id: 'HCN',
        formula: 'HCN',
        name: 'Cianuro de hidrógeno',
        atoms: { C: 1, H: 1, N: 1 },
        bonds: [{ type: 1 }, { type: 3 }],
        fact: 'Carl Scheele lo aisló en 1782 del pigmento azul de Prusia. Huele a almendras amargas.',
        emoji: '☠️'
    },
    {
        id: 'C2H6',
        formula: 'C₂H₆',
        name: 'Etano',
        atoms: { C: 2, H: 6 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Michael Faraday lo sintetizó por primera vez en 1834. Es un componente del gas natural.',
        emoji: '⛽'
    },
    {
        id: 'C2H4',
        formula: 'C₂H₄',
        name: 'Etileno',
        atoms: { C: 2, H: 4 },
        bonds: [{ type: 2 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Es la hormona que hace madurar las frutas. Por eso una banana madura cerca de otras las acelera.',
        emoji: '🍌'
    },
    {
        id: 'CH3OH',
        formula: 'CH₃OH',
        name: 'Metanol',
        atoms: { C: 1, H: 4, O: 1 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'Los antiguos egipcios lo obtenían destilando madera. También se llama "alcohol de madera".',
        emoji: '🪵'
    },
    {
        id: 'C2H5OH',
        formula: 'C₂H₅OH',
        name: 'Etanol',
        atoms: { C: 2, H: 6, O: 1 },
        bonds: [{ type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }, { type: 1 }],
        fact: 'La bebida fermentada más antigua data de 7000 a.C. en China. Es el alcohol de las bebidas.',
        emoji: '🍺'
    },
    {
        id: 'C6H12O6',
        formula: 'C₆H₁₂O₆',
        name: 'Glucosa',
        atoms: { C: 6, H: 12, O: 6 },
        bonds: [], // Muchos enlaces, se valida por fórmula
        fact: 'Andreas Marggraf la aisló de las pasas en 1747. Es la fuente de energía favorita de tus células.',
        emoji: '🍬'
    },
    {
        id: 'Cl2',
        formula: 'Cl₂',
        name: 'Cloro molecular',
        atoms: { Cl: 2 },
        bonds: [{ type: 1 }],
        fact: 'Carl Wilhelm Scheele lo descubrió en 1774. Se usa para potabilizar el agua desde 1908.',
        emoji: '🏊'
    }
];

/**
 * Motor de detección de moléculas
 */
const MoleculeDetector = {
    /**
     * Generar la firma (conteo de átomos) de un grupo de átomos
     * @param {Atom[]} atoms - Lista de átomos a analizar
     * @returns {Object} - Ej: {C: 1, H: 4}
     */
    getSignature(atoms) {
        const sig = {};
        atoms.forEach(atom => {
            sig[atom.element] = (sig[atom.element] || 0) + 1;
        });
        return sig;
    },

    /**
     * Obtener el conteo total de enlaces por tipo
     * @param {Atom[]} atoms
     * @returns {Object} - Ej: {1: 4, 2: 0, 3: 0}
     */
    getBondSignature(atoms) {
        const bondSet = new Set();
        const sig = { 1: 0, 2: 0, 3: 0 };
        atoms.forEach(atom => {
            atom.bonds.forEach(bond => {
                if (!bondSet.has(bond)) {
                    bondSet.add(bond);
                    sig[bond.type] = (sig[bond.type] || 0) + 1;
                }
            });
        });
        return sig;
    },

    /**
     * Verificar si todos los átomos están conectados (forman un solo grafo)
     * Usa BFS (Breadth-First Search)
     */
    isConnected(atoms) {
        if (atoms.length <= 1) return true;

        const visited = new Set();
        const queue = [atoms[0]];
        visited.add(atoms[0].id);

        while (queue.length > 0) {
            const current = queue.shift();
            current.bonds.forEach(bond => {
                const neighbor = bond.atomA === current ? bond.atomB : bond.atomA;
                // Solo contar vecinos que estén en nuestro grupo
                if (!visited.has(neighbor.id) && atoms.includes(neighbor)) {
                    visited.add(neighbor.id);
                    queue.push(neighbor);
                }
            });
        }

        return visited.size === atoms.length;
    },

    /**
     * Comparar dos firmas
     */
    signaturesMatch(sigA, sigB) {
        const keysA = Object.keys(sigA).sort();
        const keysB = Object.keys(sigB).sort();

        if (keysA.length !== keysB.length) return false;
        return keysA.every((key, i) => key === keysB[i] && sigA[key] === sigB[key]);
    },

    /**
     * Obtener todos los grupos conectados de átomos
     */
    getConnectedGroups(allAtoms) {
        const visited = new Set();
        const groups = [];

        allAtoms.forEach(atom => {
            if (visited.has(atom.id)) return;

            // BFS para encontrar el grupo
            const group = [];
            const queue = [atom];
            visited.add(atom.id);

            while (queue.length > 0) {
                const current = queue.shift();
                group.push(current);

                current.bonds.forEach(bond => {
                    const neighbor = bond.atomA === current ? bond.atomB : bond.atomA;
                    if (!visited.has(neighbor.id)) {
                        visited.add(neighbor.id);
                        queue.push(neighbor);
                    }
                });
            }

            groups.push(group);
        });

        return groups;
    },

    /**
     * Detectar si algún grupo de átomos forma una molécula conocida
     * @param {Atom[]} allAtoms - Todos los átomos en el canvas
     * @returns {Object|null} - La molécula encontrada o null
     */
    detect(allAtoms) {
        if (allAtoms.length === 0) return null;

        // Obtener todos los grupos conectados
        const groups = this.getConnectedGroups(allAtoms);

        // Para cada grupo, verificar contra la base de datos
        for (const group of groups) {
            if (group.length < 2) continue; // Un átomo solo no es molécula

            // Verificar conectividad
            if (!this.isConnected(group)) continue;

            // Obtener firma de átomos
            const sig = this.getSignature(group);

            // Buscar en la base de datos verificando átomos y enlaces
            const match = MOLECULE_DB.find(mol => {
                // 1. Debe coincidir la cantidad exacta de átomos
                if (!this.signaturesMatch(sig, mol.atoms)) return false;
                
                // 2. Si la base de datos especifica los enlaces, deben coincidir exactamente
                if (mol.bonds && mol.bonds.length > 0) {
                    const currentBonds = this.getBondSignature(group);
                    const expectedBonds = { 1: 0, 2: 0, 3: 0 };
                    mol.bonds.forEach(b => expectedBonds[b.type]++);
                    
                    if (currentBonds[1] !== expectedBonds[1] ||
                        currentBonds[2] !== expectedBonds[2] ||
                        currentBonds[3] !== expectedBonds[3]) {
                        return false;
                    }
                }
                
                return true;
            });

            if (match) {
                return { molecule: match, atoms: group };
            }
        }

        return null;
    }
};
