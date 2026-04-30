// Spinning Background Shader — Balatro-inspired hypnotic geometric pattern
// Renders as a full-screen Pixi.js Mesh behind everything else

import { Mesh, MeshGeometry, Shader, GlProgram, Buffer, Texture } from 'pixi.js';

const vertex = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;

uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;

void main(void) {
    mat3 mvp = uProjectionMatrix * uWorldTransformMatrix;
    gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
    vUV = aUV;
}
`;

const fragment = `
precision mediump float;

in vec2 vUV;
out vec4 finalColor;

uniform float uTime;
uniform float uSpinSpeed;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uContrast;
uniform float uPixelFilter;

void main(void) {
    // Pixelate UV coordinates (Balatro-style chunky pixels)
    vec2 uv = vUV;
    if (uPixelFilter > 0.0) {
        float pixels = uPixelFilter;
        uv = floor(uv * pixels) / pixels;
    }

    // Center UV and convert to polar coordinates
    vec2 centered = uv - 0.5;
    float dist = length(centered);
    float angle = atan(centered.y, centered.x);

    // Spinning distortion — multiple overlapping trig waves
    float t = uTime * uSpinSpeed;
    float wave1 = sin(angle * 6.0 + t + dist * 8.0) * 0.5 + 0.5;
    float wave2 = sin(angle * 3.0 - t * 0.7 + dist * 12.0) * 0.5 + 0.5;
    float wave3 = cos(angle * 8.0 + t * 1.3 - dist * 6.0) * 0.5 + 0.5;

    // Combine waves into a pattern value
    float pattern = (wave1 + wave2 + wave3) / 3.0;

    // Apply contrast boost
    pattern = pow(pattern, uContrast);

    // Radial fade — darker in corners, brighter near center
    float radial = 1.0 - smoothstep(0.0, 0.75, dist);
    pattern *= 0.6 + 0.4 * radial;

    // Three-color blend based on pattern value
    vec3 color;
    if (pattern < 0.5) {
        color = mix(uColor3, uColor1, pattern * 2.0);
    } else {
        color = mix(uColor1, uColor2, (pattern - 0.5) * 2.0);
    }

    // Subtle pulsing glow
    float glow = 0.03 * sin(t * 2.0) + 1.0;
    color *= glow;

    finalColor = vec4(color, 1.0);
}
`;

// Default Balatro-inspired colors
const DEFAULT_COLORS = {
    color1: [0.102, 0.102, 0.306],  // #1a1a4e deep blue
    color2: [0.0, 1.0, 0.96],       // #00fff5 cyan
    color3: [0.039, 0.039, 0.180],   // #0a0a2e dark purple
};

/**
 * Create a full-screen background mesh with spinning shader.
 * @param {object} [options]
 * @param {number} [options.width=800] - Background width
 * @param {number} [options.height=600] - Background height
 * @param {number} [options.spinSpeed=0.3] - Rotation speed
 * @param {number[]} [options.color1] - Primary color [r,g,b] 0-1
 * @param {number[]} [options.color2] - Secondary color [r,g,b] 0-1
 * @param {number[]} [options.color3] - Tertiary color [r,g,b] 0-1
 * @param {number} [options.contrast=1.5] - Pattern contrast
 * @param {number} [options.pixelFilter=200] - Pixelation level (0=off)
 * @returns {Mesh}
 */
export function createBackground({
    width = 800,
    height = 600,
    spinSpeed = 0.3,
    color1 = DEFAULT_COLORS.color1,
    color2 = DEFAULT_COLORS.color2,
    color3 = DEFAULT_COLORS.color3,
    contrast = 1.5,
    pixelFilter = 200,
} = {}) {
    // Full-screen quad geometry
    const geometry = new MeshGeometry({
        positions: new Float32Array([0, 0, width, 0, width, height, 0, height]),
        uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
        indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
    });

    const shader = Shader.from({
        gl: { vertex, fragment },
        resources: {
            bgUniforms: {
                uTime: { value: 0.0, type: 'f32' },
                uSpinSpeed: { value: spinSpeed, type: 'f32' },
                uColor1: { value: new Float32Array(color1), type: 'vec3<f32>' },
                uColor2: { value: new Float32Array(color2), type: 'vec3<f32>' },
                uColor3: { value: new Float32Array(color3), type: 'vec3<f32>' },
                uContrast: { value: contrast, type: 'f32' },
                uPixelFilter: { value: pixelFilter, type: 'f32' },
            },
        },
    });

    const mesh = new Mesh({
        geometry,
        shader,
        texture: Texture.WHITE,
    });

    return mesh;
}

/**
 * Resize the background mesh to fill the screen.
 * @param {Mesh} mesh - The background mesh
 * @param {number} width - New width
 * @param {number} height - New height
 */
export function resizeBackground(mesh, width, height) {
    const positions = mesh.geometry.positions;
    // Update quad vertices: [0,0], [w,0], [w,h], [0,h]
    positions[2] = width;
    positions[4] = width;
    positions[5] = height;
    positions[7] = height;

    // Pixi.js 8 Buffer needs update notification
    const posBuffer = mesh.geometry.getBuffer('aPosition');
    if (posBuffer) posBuffer.update();
}
