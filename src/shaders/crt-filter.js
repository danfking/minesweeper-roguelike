// CRT Post-Processing Filter for Pixi.js 8.x
// Applies scanlines, chromatic aberration, vignette, flicker, and barrel distortion

import { Filter, GlProgram } from 'pixi.js';

const vertex = `
in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition(void) {
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void) {
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void) {
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const fragment = `
precision mediump float;

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform float uIntensity;
uniform vec2 uResolution;

// Barrel distortion — curves UV coords outward from center
vec2 barrelDistortion(vec2 uv, float amt) {
    vec2 cc = uv - 0.5;
    float dist = dot(cc, cc);
    return uv + cc * dist * amt;
}

void main(void) {
    float intensity = uIntensity;

    // Barrel distortion (subtle CRT curvature)
    vec2 uv = barrelDistortion(vTextureCoord, 0.15 * intensity);

    // Discard pixels outside the distorted area
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        finalColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    // Chromatic aberration — offset R and B channels
    float aberration = 0.002 * intensity;
    float r = texture(uTexture, vec2(uv.x + aberration, uv.y)).r;
    float g = texture(uTexture, uv).g;
    float b = texture(uTexture, vec2(uv.x - aberration, uv.y)).b;
    vec3 color = vec3(r, g, b);

    // Scanlines — horizontal darkening bands
    float scanline = sin(uv.y * uResolution.y * 1.5) * 0.5 + 0.5;
    scanline = pow(scanline, 1.8) * 0.15 * intensity + (1.0 - 0.15 * intensity);
    color *= scanline;

    // Vignette — darken edges
    vec2 vignetteUV = uv * (1.0 - uv);
    float vignette = vignetteUV.x * vignetteUV.y * 15.0;
    vignette = pow(vignette, 0.25 * intensity);
    color *= vignette;

    // Subtle flicker — slight brightness oscillation
    float flicker = 1.0 - 0.02 * intensity * sin(uTime * 8.0 + uv.y * 2.0);
    color *= flicker;

    // Slight phosphor glow (brighten slightly to compensate for scanline darkening)
    color *= 1.0 + 0.05 * intensity;

    finalColor = vec4(color, 1.0);
}
`;

// CRT intensity presets
export const CRT_PRESETS = {
    off: 0.0,
    subtle: 0.3,
    classic: 0.6,
    heavy: 1.0,
};

/**
 * Create a CRT post-processing filter.
 * @param {object} [options]
 * @param {number} [options.intensity=0.6] - CRT effect strength (0-1)
 * @param {number} [options.width=800] - Render width
 * @param {number} [options.height=600] - Render height
 * @returns {Filter}
 */
export function createCRTFilter({ intensity = CRT_PRESETS.classic, width = 800, height = 600 } = {}) {
    const filter = new Filter({
        glProgram: new GlProgram({ vertex, fragment }),
        resources: {
            crtUniforms: {
                uTime: { value: 0.0, type: 'f32' },
                uIntensity: { value: intensity, type: 'f32' },
                uResolution: { value: new Float32Array([width, height]), type: 'vec2<f32>' },
            },
        },
    });

    return filter;
}
