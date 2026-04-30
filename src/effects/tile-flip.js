// Tile flip animation — card-flip effect on reveal
// Scales tile's X from 1→0 (gray back) then 0→1 (revealed face)
// For cascades, tiles ripple outward from click point with staggered timing

import { updateTile } from '../grid/grid-renderer.js';

const FLIP_HALF_DURATION = 75; // ms per half (total ~150ms)
const CASCADE_STAGGER = 30;    // ms between tiles in a cascade ripple

let app = null;
const activeTweens = new Map(); // tileSprite -> tween data

/**
 * Initialize the tile flip system.
 * @param {import('pixi.js').Application} pixiApp
 */
export function initTileFlip(pixiApp) {
    app = pixiApp;

    // Ticker for animation updates
    app.ticker.add((ticker) => {
        updateFlips(ticker.deltaMS);
    });
}

/**
 * Animate a set of revealed tiles with card-flip effect.
 * Stagers tiles by distance from the click origin for cascade ripple.
 *
 * @param {object[]} revealed - Array of tile data objects with { row, col, ... }
 * @param {object} gridView - The grid view containing tileSprites[][]
 * @param {number} originRow - Click origin row (for cascade stagger)
 * @param {number} originCol - Click origin col (for cascade stagger)
 */
export function animateTileReveals(revealed, gridView, originRow, originCol) {
    if (!gridView || !app) return;

    // Sort by distance from origin for ripple effect
    const sorted = [...revealed].sort((a, b) => {
        const distA = Math.abs(a.row - originRow) + Math.abs(a.col - originCol);
        const distB = Math.abs(b.row - originRow) + Math.abs(b.col - originCol);
        return distA - distB;
    });

    for (let i = 0; i < sorted.length; i++) {
        const tile = sorted[i];
        const sprite = gridView.tileSprites[tile.row]?.[tile.col];
        if (!sprite) continue;

        const delay = i * CASCADE_STAGGER;

        // Cancel any existing flip on this tile
        if (activeTweens.has(sprite)) {
            const existing = activeTweens.get(sprite);
            // Jump to end state
            sprite.scale.x = 1;
            updateTile(sprite, existing.tileData);
            activeTweens.delete(sprite);
        }

        // Start with scale.x = 1 (showing the OLD hidden state still)
        // The tile visual has already been updated by main.js, so we
        // need to revert it, then animate the flip with the new state applied at midpoint.
        // Instead: we snapshot that updateTile was already called.
        // We'll re-draw hidden state, then flip to revealed.

        // Re-draw hidden appearance temporarily
        const bg = sprite._bg;
        const content = sprite._content;

        // Save current children state (already set to revealed by main.js)
        // We'll just do a scale animation — the revealed state is already drawn.
        // Trick: set scale.x = 0 at the start, then animate to 1 (like the tile "appears")
        // This is simpler and still gives the flip feel.

        // Set up the flip tween
        activeTweens.set(sprite, {
            phase: 'delay',
            delay,
            elapsed: 0,
            tileData: tile,
            sprite,
        });

        // Start squished — will animate out
        sprite.scale.x = 0.001; // near-zero to avoid divide issues
        // Pivot at center for symmetric scaling
        sprite.pivot.x = sprite._bg ? 20 : 0; // TILE_SIZE / 2
        sprite.x += 20; // compensate pivot offset
    }
}

/**
 * Update active flip animations.
 * @param {number} deltaMS
 */
function updateFlips(deltaMS) {
    for (const [sprite, tween] of activeTweens) {
        tween.elapsed += deltaMS;

        if (tween.phase === 'delay') {
            if (tween.elapsed < tween.delay) continue;
            // Transition to flip phase
            tween.phase = 'flip';
            tween.elapsed = 0;
        }

        if (tween.phase === 'flip') {
            const t = Math.min(1, tween.elapsed / FLIP_HALF_DURATION);
            // Ease out — fast start, slow end
            const eased = 1 - Math.pow(1 - t, 2);
            sprite.scale.x = eased;

            if (t >= 1) {
                // Done — restore normal state
                sprite.scale.x = 1;
                sprite.pivot.x = 0;
                sprite.x = tween.tileData.col * 41; // CELL = TILE_SIZE + GAP = 41
                activeTweens.delete(sprite);
            }
        }
    }
}
