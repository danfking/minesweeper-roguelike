// Screen shake effect — offsets the Pixi stage container briefly
// Triggered by score-slam and mine-hit events via event bus

import { eventBus } from '../core/event-bus.js';

let app = null;
let shakeTime = 0;
let shakeIntensity = 0;
let shakeDecay = 0;
let originalX = 0;
let originalY = 0;

const SHAKE_DURATION = 300; // ms
const DECAY_RATE = 1 / SHAKE_DURATION;

/**
 * Initialize screen shake. Call once after Pixi app is created.
 * @param {import('pixi.js').Application} pixiApp
 */
export function initScreenShake(pixiApp) {
    app = pixiApp;
    originalX = app.stage.x;
    originalY = app.stage.y;

    // Listen for shake events
    eventBus.on('screen-shake', ({ intensity }) => {
        triggerShake(intensity);
    });

    eventBus.on('mine-hit', ({ livesLost }) => {
        // Mine hits shake proportional to lives lost (1 life = 0.5 intensity)
        triggerShake(Math.min(1, (livesLost || 1) * 0.5));
    });

    // Update shake every frame
    app.ticker.add((ticker) => {
        updateShake(ticker.deltaMS);
    });
}

/**
 * Start a new shake. If already shaking, use the stronger intensity.
 * @param {number} intensity - Shake strength 0-1
 */
function triggerShake(intensity) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTime = SHAKE_DURATION;
    shakeDecay = shakeIntensity;
}

/**
 * Update shake offset each frame.
 * @param {number} deltaMS
 */
function updateShake(deltaMS) {
    if (shakeTime <= 0) return;

    shakeTime -= deltaMS;

    if (shakeTime <= 0) {
        // Reset to original position
        shakeTime = 0;
        shakeIntensity = 0;
        app.stage.x = originalX;
        app.stage.y = originalY;
        return;
    }

    // Decay intensity over time
    const progress = shakeTime / SHAKE_DURATION;
    const currentIntensity = shakeDecay * progress;

    // Random offset within intensity range (pixels)
    const maxOffset = currentIntensity * 12; // up to 12px at full intensity
    const offsetX = (Math.random() * 2 - 1) * maxOffset;
    const offsetY = (Math.random() * 2 - 1) * maxOffset;

    app.stage.x = originalX + offsetX;
    app.stage.y = originalY + offsetY;
}
