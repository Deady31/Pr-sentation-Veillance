import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Ultra-smooth analytical silk mesh shader — zero texture pixelation, native Retina DPR,
// subtle 1/255 screen-space dithering to prevent 8-bit banding.
const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;

// Smooth analytical 2D value-free gradient wave field (C-infinity smooth, zero pixelation)
vec2 silkWarp(vec2 p, float t) {
  float x1 = sin(p.y * 1.65 + t * 0.28) * 0.42 + cos(p.x * 1.15 - t * 0.21) * 0.34;
  float y1 = cos(p.x * 1.55 + t * 0.24) * 0.40 + sin(p.y * 1.25 + t * 0.19) * 0.32;
  vec2 q = p + vec2(x1, y1);
  float x2 = sin(q.y * 2.15 - t * 0.17 + 1.4) * 0.24 + cos(q.x * 1.85 + t * 0.15) * 0.18;
  float y2 = cos(q.x * 2.05 + t * 0.20 - 0.8) * 0.22 + sin(q.y * 1.75 - t * 0.16) * 0.18;
  return q + vec2(x2, y2);
}

// Micro screen-space dither to eliminate 8-bit gradient banding
float dither(vec2 fragCoord) {
  return fract(sin(dot(fragCoord, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.35;

  float t = u_time;
  vec2 w = silkWarp(p, t);

  // Flowing multi-ribbon mesh weights
  float ribbonA = 0.5 + 0.5 * sin(w.x * 1.45 + w.y * 0.95 + t * 0.14);
  float ribbonB = 0.5 + 0.5 * cos(w.x * 0.85 - w.y * 1.55 - t * 0.11);
  float ribbonC = 0.5 + 0.5 * sin((w.x + w.y) * 1.15 - t * 0.09);

  // Soft radial luminous anchor near upper center for crisp typography legibility
  float coreGlow = exp(-dot(p - vec2(-0.08 * sin(t * 0.12), 0.14), p - vec2(-0.08 * sin(t * 0.12), 0.14)) * 1.35);

  // Apple HealthTech Pearl, Glacier Silver & Whisper Sapphire palette
  vec3 cPorcelain = vec3(0.980, 0.986, 0.996);   // #FAFBFD
  vec3 cIceMist   = vec3(0.918, 0.945, 0.988);   // #EAF1FC
  vec3 cGlacier   = vec3(0.824, 0.886, 0.976);   // #D2E2F9
  vec3 cSapphire  = vec3(0.745, 0.828, 0.955);   // #BED3F4
  vec3 cSlateVeil = vec3(0.878, 0.902, 0.945);   // #E0E6F1

  vec3 col = mix(cPorcelain, cIceMist, smoothstep(0.15, 0.85, ribbonA));
  col = mix(col, cGlacier, smoothstep(0.32, 0.94, ribbonB) * 0.52);
  col = mix(col, cSapphire, smoothstep(0.55, 0.98, ribbonA * ribbonC) * 0.34);
  col = mix(col, cSlateVeil, smoothstep(0.45, 0.95, 1.0 - ribbonB) * 0.28);

  // Gentle specular pearl sheen across the upper canvas
  col = mix(col, vec3(0.994, 0.996, 1.0), coreGlow * 0.42);

  // Subtle corner framing depth (cool neutral, never murky)
  float edge = smoothstep(0.45, 1.35, length((uv - 0.5) * vec2(1.15, 1.0)));
  col = mix(col, vec3(0.865, 0.902, 0.960), edge * 0.24);

  // 1/255 dithering for silk-smooth 8-bit transitions
  col += dither(gl_FragCoord.xy) / 255.0;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isHidden = document.hidden;
    let rafId = 0;
    let elapsed = 12.0;
    let lastTs = 0;
    let disposed = false;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      const maxEdge = 2560;
      const scale = Math.min(1, maxEdge / Math.max(w, h));
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      render();
    };

    const render = () => {
      if (disposed || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (ts: number) => {
      rafId = 0;
      if (disposed || reducedMotion || isHidden) return;
      if (lastTs > 0) {
        elapsed += Math.min(0.05, (ts - lastTs) / 1000);
      }
      lastTs = ts;
      render();
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (reducedMotion || isHidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTs = 0;
        render();
      } else if (!rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      syncLoop();
    };

    const onMotion = () => {
      reducedMotion = motionQuery.matches;
      syncLoop();
    };

    resize();
    syncLoop();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotion);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotion);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F6F8FC]"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
