import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const FOV = (50 * Math.PI) / 180;
const CAMERA_Z = 8.5;
const COLOR_LOW = [0.18, 0.002, 0.044];
const COLOR_MID = [127 / 255, 1 / 255, 31 / 255];
const COLOR_HIGH = [245 / 255, 235 / 255, 208 / 255];

const TERRAIN_VERTEX = `
attribute vec3 aPoint;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float uTime;
uniform float uTravel;
uniform float uPixelRatio;
uniform float uProjectionScale;
uniform vec3 uPointer;
varying float vAlpha;
varying float vGlow;
varying float vSize;

float terrain(vec2 p, float t) {
  float h = sin(p.x * 0.23 + t * 0.5) * 0.55;
  h += sin(p.y * 0.31 + p.x * 0.07 - t * 0.38) * 0.48;
  h += sin((p.x - p.y) * 0.57 + t * 0.85) * 0.17;
  h += cos(length(p * vec2(0.16, 0.24)) * 1.9 - t * 0.7) * 0.24;
  return h;
}

void main() {
  vec3 position = vec3(aPoint.x, 0.0, aPoint.y);
  float height = terrain(vec2(position.x, position.z - uTravel), uTime);
  vec2 toPointer = position.xz - uPointer.xy;
  float lift = exp(-dot(toPointer, toPointer) * 0.09) * 1.4 * uPointer.z;
  position.y = height + lift;

  vec4 viewPosition = uView * vec4(position, 1.0);
  gl_Position = uProjection * viewPosition;
  float depth = -viewPosition.z;
  // World-space particle size projected to pixels, so density reads the same on every screen
  gl_PointSize = clamp((0.018 + aPoint.z * 0.022) * uProjectionScale / depth, 1.0, 9.0 * uPixelRatio);
  vSize = gl_PointSize;
  vAlpha = smoothstep(1.2, 4.5, depth) * (1.0 - smoothstep(16.0, 38.0, depth));
  vGlow = clamp(height * 0.55 + 0.45 + lift * 0.6, 0.0, 1.0);
}
`;

const DUST_VERTEX = `
attribute vec4 aPoint;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float uTime;
uniform float uPixelRatio;
uniform float uProjectionScale;
varying float vAlpha;
varying float vGlow;
varying float vSize;

void main() {
  float seed = aPoint.w;
  vec3 position = aPoint.xyz;
  position.y = mod(position.y + uTime * (0.12 + seed * 0.18), 6.0) - 0.5;
  position.x += sin(uTime * 0.25 + seed * 6.2831) * 0.6;
  position.z += cos(uTime * 0.2 + seed * 12.566) * 0.4;

  vec4 viewPosition = uView * vec4(position, 1.0);
  gl_Position = uProjection * viewPosition;
  float depth = -viewPosition.z;
  gl_PointSize = clamp((0.04 + seed * 0.09) * uProjectionScale / depth, 1.0, 28.0 * uPixelRatio);
  vSize = gl_PointSize;
  float lifetime = smoothstep(-0.5, 0.6, position.y) * (1.0 - smoothstep(4.2, 5.5, position.y));
  vAlpha = lifetime * smoothstep(1.0, 3.0, depth) * (1.0 - smoothstep(14.0, 28.0, depth)) * 0.55;
  vGlow = 0.55 + seed * 0.45;
}
`;

const FRAGMENT = `
precision mediump float;
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uHigh;
uniform float uIntensity;
varying float vAlpha;
varying float vGlow;
varying float vSize;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  // Pixel-sized sprites stay solid; only larger ones get a soft bokeh falloff
  float soft = mix(1.0, pow(1.0 - d * 2.0, 1.6), smoothstep(2.0, 7.0, vSize));
  vec3 color = mix(uLow, uMid, smoothstep(0.0, 0.55, vGlow));
  color = mix(color, uHigh, smoothstep(0.6, 1.0, vGlow));
  float alpha = soft * vAlpha * uIntensity * (0.3 + vGlow * 0.7);
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  if (import.meta.env.DEV) console.warn('[ParticleField]', gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createLayer(gl, vertexSource, size, data) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const uniforms = {};
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < uniformCount; i += 1) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  return {
    program,
    buffer,
    uniforms,
    size,
    count: data.length / size,
    attribute: gl.getAttribLocation(program, 'aPoint'),
  };
}

function setPerspective(out, aspect) {
  const near = 0.1;
  const far = 80;
  const f = 1 / Math.tan(FOV / 2);
  const rangeInv = 1 / (near - far);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * rangeInv;
  out[11] = -1;
  out[14] = 2 * far * near * rangeInv;
}

// Column-major view matrix with a fixed world-up; also returns the camera basis for pointer ray casting
function setLookAt(out, eye, target) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let length = Math.hypot(zx, zy, zz);
  zx /= length;
  zy /= length;
  zz /= length;

  let xx = zz;
  let xz = -zx;
  length = Math.hypot(xx, xz);
  xx /= length;
  xz /= length;

  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = 0;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * eye[0] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;

  return { right: [xx, 0, xz], up: [yx, yy, yz], forward: [-zx, -zy, -zz] };
}

function buildTerrain(compact) {
  const cols = compact ? 110 : 200;
  const rows = compact ? 100 : 140;
  // Horizontal reach relative to depth: wide enough for the widest screens plus camera sway
  const reach = compact ? 0.8 : 2.2;
  const margin = compact ? 1.5 : 2.5;
  const tanHalf = Math.tan(FOV / 2);
  const data = new Float32Array(cols * rows * 3);
  for (let row = 0, i = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1, i += 3) {
      // Rows bunch up near the camera and each row spans only its visible width, so on-screen
      // density stays even instead of thinning out in the foreground
      const t = Math.min(1, Math.max(0, (row + 0.5 + (Math.random() - 0.5) * 0.7) / rows));
      const depth = 2.2 + 42 * Math.pow(t, 1.7);
      const halfWidth = depth * tanHalf * reach + margin;
      data[i] = ((col + 0.5 + (Math.random() - 0.5) * 0.7) / cols - 0.5) * 2 * halfWidth;
      data[i + 1] = CAMERA_Z - depth;
      data[i + 2] = Math.random();
    }
  }
  return data;
}

function buildDust(compact) {
  const count = compact ? 90 : 220;
  const spread = compact ? 12 : 28;
  const data = new Float32Array(count * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = (Math.random() - 0.5) * spread;
    data[i + 1] = Math.random() * 6;
    data[i + 2] = 4 - Math.random() * 28;
    data[i + 3] = Math.random();
  }
  return data;
}

function createScene(container, reduceMotion) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'default',
  });
  if (!gl) return null;

  const compact = container.clientWidth < 768;
  const terrain = createLayer(gl, TERRAIN_VERTEX, 3, buildTerrain(compact));
  const dust = createLayer(gl, DUST_VERTEX, 4, buildDust(compact));
  if (!terrain || !dust) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  canvas.className = 'block h-full w-full';
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 1.8s cubic-bezier(0.22, 1, 0.36, 1)';
  container.appendChild(canvas);

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const projection = new Float32Array(16);
  const view = new Float32Array(16);
  const eye = [0, 0, 0];
  const target = [0, 0, 0];
  const pointer = { x: 0, y: 0, inside: 0 };
  const camera = { x: 0, y: 0 };
  const bump = { x: 0, z: -6, strength: 0 };
  let aspect = 1;
  let pixelRatio = 1;
  let projectionScale = 1;
  let heroHeight = 1;
  let time = 2.5;
  let travel = 0;
  let frameId = 0;
  let last = 0;
  let running = false;
  let inView = true;
  let lost = false;
  let revealed = false;

  const drawLayer = (layer, intensity) => {
    const u = layer.uniforms;
    gl.useProgram(layer.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, layer.buffer);
    gl.enableVertexAttribArray(layer.attribute);
    gl.vertexAttribPointer(layer.attribute, layer.size, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(u.uProjection, false, projection);
    gl.uniformMatrix4fv(u.uView, false, view);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uPixelRatio, pixelRatio);
    gl.uniform1f(u.uProjectionScale, projectionScale);
    gl.uniform3fv(u.uLow, COLOR_LOW);
    gl.uniform3fv(u.uMid, COLOR_MID);
    gl.uniform3fv(u.uHigh, COLOR_HIGH);
    gl.uniform1f(u.uIntensity, intensity);
    if (u.uTravel) gl.uniform1f(u.uTravel, travel);
    if (u.uPointer) gl.uniform3f(u.uPointer, bump.x, bump.z, bump.strength);
    gl.drawArrays(gl.POINTS, 0, layer.count);
  };

  const draw = () => {
    const scroll = Math.min(1, Math.max(0, window.scrollY / heroHeight));
    const px = Math.min(1, Math.max(-1, pointer.x));
    const py = Math.min(1, Math.max(-1, pointer.y));
    camera.x += (px - camera.x) * 0.04;
    camera.y += (py - camera.y) * 0.04;

    eye[0] = camera.x * 1.6;
    eye[1] = 2.4 + camera.y * 0.5 - scroll * 0.9;
    eye[2] = CAMERA_Z - scroll * 3.2;
    target[0] = camera.x * 0.5;
    target[1] = -1.2 - scroll * 0.8;
    target[2] = -8;
    const { right, up, forward } = setLookAt(view, eye, target);

    // Cast the pointer into the scene and raise a soft swell where it meets the ground plane
    const tanHalf = Math.tan(FOV / 2);
    const sx = px * tanHalf * aspect;
    const sy = py * tanHalf;
    const dx = forward[0] + right[0] * sx + up[0] * sy;
    const dy = forward[1] + right[1] * sx + up[1] * sy;
    const dz = forward[2] + right[2] * sx + up[2] * sy;
    let strength = pointer.inside;
    if (dy < -0.02) {
      const t = -eye[1] / dy;
      bump.x += (eye[0] + dx * t - bump.x) * 0.12;
      bump.z += (eye[2] + dz * t - bump.z) * 0.12;
    } else {
      strength = 0;
    }
    bump.strength += (strength - bump.strength) * 0.06;

    gl.clear(gl.COLOR_BUFFER_BIT);
    drawLayer(terrain, 0.95);
    drawLayer(dust, 0.75);

    if (!revealed) {
      revealed = true;
      requestAnimationFrame(() => {
        canvas.style.opacity = '1';
      });
    }
  };

  const tick = (now) => {
    frameId = requestAnimationFrame(tick);
    const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const scroll = Math.min(1, Math.max(0, window.scrollY / heroHeight));
    time += delta;
    travel += delta * (0.8 + scroll * 2.2);
    draw();
  };

  const start = () => {
    if (running || lost || reduceMotion || !inView || document.hidden) return;
    running = true;
    last = performance.now();
    frameId = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(frameId);
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height || lost) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspect = width / height;
    // Pixels per world unit at depth 1
    projectionScale = canvas.height / (2 * Math.tan(FOV / 2));
    heroHeight = container.offsetParent?.offsetHeight || height;
    setPerspective(projection, aspect);
    if (!running) draw();
  };

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.inside = event.clientY >= rect.top && event.clientY <= rect.bottom ? 1 : 0;
  };

  const handlePointerLeave = () => {
    pointer.inside = 0;
  };

  const handleVisibility = () => (document.hidden ? stop() : start());

  const handleContextLost = (event) => {
    event.preventDefault();
    lost = true;
    stop();
    canvas.style.opacity = '0';
  };

  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) start();
    else stop();
  });

  resizeObserver.observe(container);
  intersectionObserver.observe(container);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', handleVisibility);
  if (!reduceMotion) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
  }
  resize();
  start();

  return () => {
    stop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pointermove', handlePointerMove);
    document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
    if (!lost) {
      [terrain, dust].forEach((layer) => {
        gl.deleteBuffer(layer.buffer);
        gl.deleteProgram(layer.program);
      });
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
}

/**
 * Zero-dependency WebGL backdrop: a flowing particle terrain with drifting bokeh dust.
 * The camera parallaxes with the pointer and dollies forward as the hero scrolls away.
 * Renders a single static frame under reduced motion; renders nothing without WebGL.
 */
export default function ParticleField({ className = '' }) {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let dispose = null;
    // Shader compilation waits for idle time so it never competes with the intro animation
    const init = () => {
      dispose = createScene(container, reduceMotion);
    };
    const idleId = window.requestIdleCallback
      ? window.requestIdleCallback(init, { timeout: 700 })
      : window.setTimeout(init, 200);

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      dispose?.();
    };
  }, [reduceMotion]);

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
