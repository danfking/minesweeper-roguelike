// Particle system — pooled Pixi.js Graphics circles for visual bursts
// Mine explosion (red/orange), cascade sparkle (cyan), score slam (gold)

import * as PIXI from 'pixi.js';
import { eventBus } from '../core/event-bus.js';

const MAX_PARTICLES = 100;
const GRAVITY = 200; // pixels/sec^2
const FRICTION = 0.98;

// Particle pool
const pool = [];
const active = [];
let container = null;
let app = null;

/**
 * A single particle — reusable object to avoid GC pressure.
 */
function createParticle() {
    const gfx = new PIXI.Graphics();
    gfx.circle(0, 0, 3).fill(0xffffff);
    gfx.visible = false;

    return {
        gfx,
        x: 0, y: 0,
        vx: 0, vy: 0,
        life: 0, maxLife: 0,
        color: 0xffffff,
        size: 3,
        gravity: true,
    };
}

/**
 * Get a particle from the pool or create a new one (up to MAX_PARTICLES total).
 */
function acquire() {
    let p;
    if (pool.length > 0) {
        p = pool.pop();
    } else if (active.length + pool.length < MAX_PARTICLES) {
        p = createParticle();
        container.addChild(p.gfx);
    } else {
        // At capacity — steal the oldest active particle
        p = active.shift();
    }
    p.gfx.visible = true;
    active.push(p);
    return p;
}

/**
 * Return a particle to the pool.
 */
function release(p) {
    p.gfx.visible = false;
    const idx = active.indexOf(p);
    if (idx !== -1) active.splice(idx, 1);
    pool.push(p);
}

/**
 * Initialize the particle system. Call once after Pixi app is created.
 * @param {import('pixi.js').Application} pixiApp
 */
export function initParticles(pixiApp) {
    app = pixiApp;

    container = new PIXI.Container();
    container.zIndex = 900; // above game, below score animator
    container.eventMode = 'none';
    app.stage.addChild(container);

    // Ticker update
    app.ticker.add((ticker) => {
        updateParticles(ticker.deltaMS / 1000);
    });

    // Listen for particle events
    eventBus.on('particles:burst', (data) => {
        handleBurst(data);
    });

    eventBus.on('particles:mine-explosion', ({ x, y }) => {
        burst(x, y, 20, [0xff3333, 0xff6600, 0xff9900, 0xffcc00], {
            speed: 180,
            sizeRange: [2, 5],
            lifeRange: [0.4, 0.8],
            gravity: true,
        });
    });

    eventBus.on('particles:cascade-sparkle', ({ x, y }) => {
        burst(x, y, 5, [0x00fff5, 0x00ccff, 0x88ffff], {
            speed: 60,
            sizeRange: [1, 3],
            lifeRange: [0.3, 0.6],
            gravity: false,
        });
    });
}

/**
 * Handle a generic burst event from the score animator.
 */
function handleBurst({ x, y, count, color }) {
    // Default to gold particles from score counter area
    const cx = x ?? app.screen.width / 2;
    const cy = y ?? 30;
    const n = count ?? 15;
    const colors = color ? [color] : [0xffd700, 0xffaa00, 0xffcc44];

    burst(cx, cy, n, colors, {
        speed: 120,
        sizeRange: [2, 4],
        lifeRange: [0.4, 0.8],
        gravity: true,
    });
}

/**
 * Emit a burst of particles.
 * @param {number} x - Center X
 * @param {number} y - Center Y
 * @param {number} count - Number of particles
 * @param {number[]} colors - Array of hex colors to pick from
 * @param {object} opts - speed, sizeRange, lifeRange, gravity
 */
export function burst(x, y, count, colors, opts = {}) {
    const speed = opts.speed ?? 120;
    const sizeRange = opts.sizeRange ?? [2, 4];
    const lifeRange = opts.lifeRange ?? [0.4, 0.8];
    const useGravity = opts.gravity ?? true;

    for (let i = 0; i < count; i++) {
        const p = acquire();

        const angle = Math.random() * Math.PI * 2;
        const spd = speed * (0.5 + Math.random() * 0.5);

        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd;
        p.size = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
        p.maxLife = lifeRange[0] + Math.random() * (lifeRange[1] - lifeRange[0]);
        p.life = p.maxLife;
        p.color = colors[Math.floor(Math.random() * colors.length)];
        p.gravity = useGravity;

        // Redraw with correct color and size
        p.gfx.clear();
        p.gfx.circle(0, 0, p.size).fill(p.color);
        p.gfx.x = p.x;
        p.gfx.y = p.y;
        p.gfx.alpha = 1;
    }
}

/**
 * Update all active particles.
 * @param {number} dt - Delta time in seconds
 */
function updateParticles(dt) {
    for (let i = active.length - 1; i >= 0; i--) {
        const p = active[i];

        p.life -= dt;
        if (p.life <= 0) {
            release(p);
            continue;
        }

        // Physics
        if (p.gravity) {
            p.vy += GRAVITY * dt;
        }
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Visual
        const lifePct = p.life / p.maxLife;
        p.gfx.x = p.x;
        p.gfx.y = p.y;
        p.gfx.alpha = lifePct;
        p.gfx.scale.set(lifePct);
    }
}
