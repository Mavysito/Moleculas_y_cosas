# 🧪 Molecule Game — Descripción del Proyecto

## Concepto

Una **Progressive Web App (PWA)** para celular donde el usuario arrastra átomos (círculos coloreados con su símbolo químico) sobre un lienzo táctil. Al acercar átomos compatibles, se forman **enlaces químicos** visibles (líneas entre los átomos). Cuando la combinación de átomos y enlaces coincide con una molécula real, se desbloquea en una **Biblioteca** con su nombre, fórmula y un dato histórico.

---

## Mecánicas del Juego

### Crear átomos
- Panel inferior con botones: **H, C, O, N, S, Cl**
- Al tocar un botón, aparece el átomo en el canvas
- Cada átomo se ve como un círculo coloreado con su símbolo

### Mover átomos
- Arrastrar con el dedo (touch) o mouse
- Los átomos se mueven libremente por el canvas

### Formar enlaces
- Al soltar un átomo **cerca de otro** (< 60px), se forma un enlace automáticamente
- Solo si ambos átomos tienen **valencia disponible**
- El enlace se ve como una línea entre los dos átomos
- Tocar un enlace existente permite cambiarlo: simple → doble → triple
- Mantener presionado un enlace lo elimina

### Reglas de valencia
| Átomo | Valencia máxima | Ejemplo |
|-------|----------------|---------|
| H     | 1              | puede formar 1 enlace |
| O     | 2              | puede formar 2 enlaces |
| N     | 3              | puede formar 3 enlaces |
| C     | 4              | puede formar 4 enlaces |
| S     | 2              | puede formar 2 enlaces |
| Cl    | 1              | puede formar 1 enlace |

### Detectar moléculas
- El sistema cuenta los átomos por tipo y verifica que todos estén conectados
- Si la fórmula resultante coincide con una molécula conocida → ¡Descubrimiento!
- Animación especial + se desbloquea en la Biblioteca

---

## Biblioteca

- **Vista grilla:** Tarjetas con todas las moléculas posibles
  - Las descubiertas se ven coloridas con su nombre
  - Las no descubiertas se ven grises con "???"
- **Vista detalle:** Al tocar una molécula descubierta:
  - Nombre completo
  - Fórmula química
  - Representación visual
  - Dato histórico curioso
- **Progreso:** Contador "X/20 moléculas descubiertas"
- **Persistencia:** El progreso se guarda en el celular (localStorage)

---

## Moléculas incluidas (20)

| # | Fórmula | Nombre |
|---|---------|--------|
| 1 | H₂ | Hidrógeno molecular |
| 2 | O₂ | Oxígeno molecular |
| 3 | N₂ | Nitrógeno molecular |
| 4 | H₂O | Agua |
| 5 | CO₂ | Dióxido de carbono |
| 6 | CH₄ | Metano |
| 7 | NH₃ | Amoníaco |
| 8 | HCl | Ácido clorhídrico |
| 9 | CO | Monóxido de carbono |
| 10 | H₂O₂ | Peróxido de hidrógeno |
| 11 | SO₂ | Dióxido de azufre |
| 12 | H₂S | Sulfuro de hidrógeno |
| 13 | O₃ | Ozono |
| 14 | HCN | Cianuro de hidrógeno |
| 15 | C₂H₆ | Etano |
| 16 | C₂H₄ | Etileno |
| 17 | CH₃OH | Metanol |
| 18 | C₂H₅OH | Etanol |
| 19 | C₆H₁₂O₆ | Glucosa |
| 20 | NaCl | Cloruro de sodio |

---

## Tecnología

- **HTML5 Canvas** para renderizado de átomos y enlaces
- **Vanilla JavaScript** (sin frameworks)
- **CSS** con estética oscura tipo "laboratorio" con acentos neón
- **PWA** (manifest.json + Service Worker) para instalar en el celular
- **localStorage** para guardar progreso del jugador

---

## Estructura de archivos

```
Molecule_game/
├── index.html          ← Página principal
├── styles.css          ← Estilos globales
├── manifest.json       ← Config PWA
├── sw.js               ← Service Worker (offline)
├── js/
│   ├── app.js          ← Punto de entrada y coordinación
│   ├── atoms.js        ← Definiciones y clase Atom
│   ├── bonds.js        ← Sistema de enlaces
│   ├── canvas.js       ← Renderizado y eventos táctiles
│   ├── molecules.js    ← Base de datos + detección
│   └── library.js      ← Biblioteca de descubrimientos
└── descripcion.md      ← Este archivo
```

---

## Para instalar en el celular

1. Subir a un hosting gratuito (GitHub Pages, Netlify, o Vercel)
2. Abrir el link en Chrome del celular
3. Chrome muestra "Agregar a pantalla de inicio"
4. Se instala como una app, con ícono y pantalla completa
5. Funciona incluso sin internet