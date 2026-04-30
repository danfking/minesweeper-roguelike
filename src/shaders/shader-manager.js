// Shader Manager — creates and manages CRT filter + spinning background
// Central control point for all visual shaders in Boom Town

import { createCRTFilter, CRT_PRESETS } from './crt-filter.js';
import { createBackground, resizeBackground } from './background.js';

let crtFilter = null;
let backgroundMesh = null;
let app = null;

// Zone color palettes [r, g, b] in 0-1 range
const ZONE_PALETTES = [
    // Zone 0 (Outskirts): Deep blue, cyan, dark purple
    { c1: [0.102, 0.102, 0.306], c2: [0.0, 1.0, 0.96], c3: [0.039, 0.039, 0.180] },
    // Zone 1 (Underground): Dark green, amber, deep teal
    { c1: [0.039, 0.180, 0.102], c2: [1.0, 0.667, 0.0], c3: [0.039, 0.102, 0.180] },
    // Zone 2 (The Core): Dark red, orange, deep crimson
    { c1: [0.180, 0.039, 0.039], c2: [1.0, 0.267, 0.0], c3: [0.102, 0.039, 0.039] },
];

// Color lerp state
let colorLerp = null; // { from, to, elapsed, duration }

/**
 * Initialize all shaders and attach them to the Pixi app.
 * @param {import('pixi.js').Application} pixiApp - The Pixi.js application
 */
export function initShaders(pixiApp) {
    app = pixiApp;
    const width = app.renderer.width;
    const height = app.renderer.height;

    // Check URL params for CRT disable
    const params = new URLSearchParams(window.location.search);
    const crtParam = params.get('crt');

    // Create CRT filter (applied to entire stage)
    if (crtParam !== 'off') {
        const intensity = CRT_PRESETS[crtParam] ?? CRT_PRESETS.classic;
        crtFilter = createCRTFilter({ intensity, width, height });
        app.stage.filters = [crtFilter];
    }

    // Create background mesh (bottom-most child)
    backgroundMesh = createBackground({ width, height });
    app.stage.addChildAt(backgroundMesh, 0);
}

/**
 * Update time uniforms each frame.
 * @param {number} dt - Delta time in seconds (from ticker)
 */
export function updateShaders(dt) {
    if (crtFilter) {
        const uniforms = crtFilter.resources.crtUniforms.uniforms;
        uniforms.uTime += dt;
    }

    if (backgroundMesh) {
        const uniforms = backgroundMesh.shader.resources.bgUniforms.uniforms;
        uniforms.uTime += dt;
    }

    // Animate color lerp transition
    if (colorLerp) {
        colorLerp.elapsed += dt;
        const t = Math.min(1, colorLerp.elapsed / colorLerp.duration);
        // Smooth ease-in-out
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const c1 = lerpColor(colorLerp.from.c1, colorLerp.to.c1, eased);
        const c2 = lerpColor(colorLerp.from.c2, colorLerp.to.c2, eased);
        const c3 = lerpColor(colorLerp.from.c3, colorLerp.to.c3, eased);
        setBackgroundColors(c1, c2, c3);

        if (t >= 1) colorLerp = null;
    }
}

/**
 * Change the background color palette (for zone transitions).
 * @param {number[]} c1 - Primary color [r,g,b] 0-1
 * @param {number[]} c2 - Secondary color [r,g,b] 0-1
 * @param {number[]} c3 - Tertiary color [r,g,b] 0-1
 */
export function setBackgroundColors(c1, c2, c3) {
    if (!backgroundMesh) return;
    const uniforms = backgroundMesh.shader.resources.bgUniforms.uniforms;
    uniforms.uColor1.set(c1);
    uniforms.uColor2.set(c2);
    uniforms.uColor3.set(c3);
}

/**
 * Smoothly transition background colors to a zone palette.
 * @param {number} zoneIndex - Zone 0, 1, or 2
 * @param {number} [duration=1.0] - Transition duration in seconds
 */
export function transitionToZone(zoneIndex, duration = 1.0) {
    if (!backgroundMesh) return;
    const palette = ZONE_PALETTES[zoneIndex] ?? ZONE_PALETTES[0];

    // Read current colors from uniforms as the "from" state
    const uniforms = backgroundMesh.shader.resources.bgUniforms.uniforms;
    const from = {
        c1: [uniforms.uColor1[0], uniforms.uColor1[1], uniforms.uColor1[2]],
        c2: [uniforms.uColor2[0], uniforms.uColor2[1], uniforms.uColor2[2]],
        c3: [uniforms.uColor3[0], uniforms.uColor3[1], uniforms.uColor3[2]],
    };

    colorLerp = { from, to: palette, elapsed: 0, duration };
}

/**
 * Linearly interpolate between two [r, g, b] arrays.
 */
function lerpColor(a, b, t) {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ];
}

/**
 * Set CRT filter intensity level.
 * @param {'off'|'subtle'|'classic'|'heavy'} level
 */
export function setCRTIntensity(level) {
    if (level === 'off') {
        if (crtFilter && app) {
            app.stage.filters = [];
            crtFilter = null;
        }
        return;
    }

    const intensity = CRT_PRESETS[level] ?? CRT_PRESETS.classic;

    if (!crtFilter && app) {
        // Re-create if previously disabled
        crtFilter = createCRTFilter({
            intensity,
            width: app.renderer.width,
            height: app.renderer.height,
        });
        app.stage.filters = [crtFilter];
    } else if (crtFilter) {
        crtFilter.resources.crtUniforms.uniforms.uIntensity = intensity;
    }
}

/**
 * Handle renderer resize — update background mesh and CRT resolution.
 * @param {number} width
 * @param {number} height
 */
export function resizeShaders(width, height) {
    if (backgroundMesh) {
        resizeBackground(backgroundMesh, width, height);
    }

    if (crtFilter) {
        const res = crtFilter.resources.crtUniforms.uniforms.uResolution;
        res[0] = width;
        res[1] = height;
    }
}

/**
 * Ensure background stays behind everything (call after adding grid to stage).
 */
export function sendBackgroundToBack() {
    if (backgroundMesh && app) {
        app.stage.setChildIndex(backgroundMesh, 0);
    }
}
