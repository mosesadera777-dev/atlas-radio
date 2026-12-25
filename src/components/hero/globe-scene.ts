import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { BANDS, sampleLevels } from "@/lib/audio-levels";
import { LAND_WEIGHT, LINE_STEP, PARALLELS } from "@/lib/globe";

/*
 * The live globe behind the needle.
 *
 * The sound travels across it. Every twentieth of a second the spectrum is
 * written into one row of a small texture. A point on the globe reads the row
 * from the moment when the sound would have left the tuned city, and the band
 * from its direction: low tones run south, high ones north, both halves of the
 * globe alike. So the last three seconds of music are visible as waves in the
 * engraving, with the needle as their axis.
 */
const MOMENTS = 64;
const MOMENT_MS = 50;
const SPEED = 1.05; // radians per second at which waves cross the globe
const STEP_LON = 1.25; // degrees between two points of a line
const RAD = Math.PI / 180;
/** The drawing fills this much of the canvas, so that waves have room at the edge. */
export const FILL = 0.94;

const vertexShader = /* glsl */ `
  attribute float land;

  uniform float uTime;
  uniform float uNow;
  uniform float uPlaying;
  uniform float uHair;
  uniform vec3 uCity;
  uniform vec2 uPointer;
  uniform float uTouch;
  uniform sampler2D uSound;

  varying float vLand;
  varying float vFade;

  const float STEP = ${LINE_STEP.toFixed(5)};

  vec3 ball(float lat, float lon) {
    float c = cos(lat);
    return vec3(c * sin(lon), sin(lat), c * cos(lon));
  }

  void main() {
    float lat = position.x;
    float lon = position.y;
    vec3 p = ball(lat, lon);
    vec3 seen = (modelViewMatrix * vec4(p, 0.0)).xyz;

    // How far from the tuned city, and in which direction
    float far = acos(clamp(dot(p, uCity), -1.0, 1.0));
    vec3 north = normalize(vec3(0.0, 1.0, 0.0) - uCity * uCity.y);
    vec3 east = cross(north, uCity);
    float bearing = abs(atan(dot(p, east), dot(p, north))) / 3.14159;
    float ago = far / ${SPEED.toFixed(2)};

    float sound = texture2D(uSound, vec2(0.96 - 0.92 * bearing, uNow - (ago + 0.06) / ${((MOMENTS * MOMENT_MS) / 1000).toFixed(2)})).r;
    // Switched off, the city still sends a quiet pulse every few seconds.
    float beat = (mod(uTime - ago, 4.4) - 0.5) / 0.24;
    float force = mix(0.3 * exp(-beat * beat), sound, uPlaying) * exp(-0.5 * far) * smoothstep(0.0, 0.12, far);
    float wave = sin(far * 40.0 - uTime * 40.0 * ${SPEED.toFixed(2)} * 0.5);

    // The cursor spreads the lines like a lens
    vec2 away = seen.xy - uPointer;
    float near = exp(-dot(away, away) * 16.0) * uTouch;

    float along = max(0.3, length((modelViewMatrix * vec4(ball(lat + 1.5708, lon), 0.0)).xy));
    float hair = uHair / along;
    float sea = hair + STEP * (0.26 * force * (0.5 + 0.5 * wave) + 0.07 * near);
    float ground = STEP * ${(LAND_WEIGHT / 2).toFixed(3)} * (1.0 + 0.42 * force * wave + 0.4 * near);
    float width = mix(sea, max(ground, hair), land);

    lat += STEP * 0.55 * force * wave + away.y * near * 0.3 + position.z * width;
    p = ball(lat, lon);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);

    vLand = max(land, clamp(force * (0.5 + 0.5 * wave) * 1.1 + near * 0.35, 0.0, 0.85));
    vFade = mix(smoothstep(0.0, 0.3, seen.z), smoothstep(0.0, 0.06, seen.z), land);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vLand;
  varying float vFade;

  void main() {
    vec3 color = mix(vec3(0.659, 0.624, 0.569), vec3(0.945, 0.922, 0.878), vLand);
    gl_FragColor = vec4(color, mix(0.5, 1.0, vLand) * vFade);
  }
`;

/** Two rows of points per parallel. `position` holds latitude, longitude and the side of the line. */
function engrave(): BufferGeometry {
  const steps = 360 / STEP_LON;
  const points = PARALLELS.length * (steps + 1) * 2;
  const position = new Float32Array(points * 3);
  const land = new Float32Array(points);
  const index = new Uint16Array(PARALLELS.length * steps * 6);
  let v = 0;
  let t = 0;
  for (const parallel of PARALLELS) {
    for (let i = 0; i <= steps; i++) {
      const lon = -180 + i * STEP_LON;
      // The share of land around this point gives every coast a tapered end.
      let share = 0;
      for (const [west, east] of parallel.land) {
        for (const turn of [-360, 0, 360]) {
          const from = Math.max(west + turn, lon - STEP_LON / 2);
          const to = Math.min(east + turn, lon + STEP_LON / 2);
          share += Math.max(0, to - from) / STEP_LON;
        }
      }
      for (const side of [-1, 1]) {
        position.set([parallel.lat * RAD, lon * RAD, side], v * 3);
        land[v++] = Math.min(1, share);
      }
      if (i < steps) {
        const a = v - 2;
        index.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], t);
        t += 6;
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("land", new BufferAttribute(land, 1));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

export interface GlobeScene {
  resize: (size: number) => void;
  /** Turns the globe. `lon` is the longitude behind the needle, `lean` its tilt, both in degrees. */
  look: (lon: number, lean: number, lat: number) => void;
  /** Cursor position in globe radii from the center, or null when it has left. */
  point: (at: { x: number; y: number } | null) => void;
  render: (now: number, playing: boolean) => void;
  dispose: () => void;
}

/** Throws if the browser has no WebGL. */
export function createGlobe(canvas: HTMLCanvasElement): GlobeScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, depth: false, stencil: false, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);

  const sound = new DataTexture(new Uint8Array(BANDS * MOMENTS), BANDS, MOMENTS, RedFormat);
  sound.minFilter = sound.magFilter = LinearFilter;
  sound.wrapT = RepeatWrapping;
  const rows = sound.image.data as Uint8Array;

  const uniforms = {
    uTime: { value: 0 },
    uNow: { value: 0 },
    uPlaying: { value: 0 },
    uHair: { value: 0.002 },
    uCity: { value: new Vector3(0, 0, 1) },
    uPointer: { value: new Vector2(9, 9) },
    uTouch: { value: 0 },
    uSound: { value: sound },
  };
  const geometry = engrave();
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false; // its "positions" are not positions
  mesh.rotation.order = "XYZ";

  const scene = new Scene();
  scene.add(mesh);
  const extent = 1 / FILL;
  const camera = new OrthographicCamera(-extent, extent, extent, -extent, 0, 4);
  camera.position.z = 2;

  const target = new Vector2(9, 9); // the light under the cursor follows it with a little lag
  let touch = 0; // how strong it should become: 0 or 1
  let last = 0;
  let row = -1;

  return {
    resize(size) {
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(size, size, false);
      uniforms.uHair.value = 0.55 / ((size / 2) * FILL);
    },
    look(lon, lean, lat) {
      mesh.rotation.set(lean * RAD, -lon * RAD, 0);
      const c = Math.cos(lat * RAD);
      uniforms.uCity.value.set(c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD));
    },
    point(at) {
      touch = at && at.x * at.x + at.y * at.y < 1.1 ? 1 : 0;
      if (at && touch) {
        if (uniforms.uTouch.value < 0.02) uniforms.uPointer.value.set(at.x, at.y);
        target.set(at.x, at.y);
      }
    },
    render(now, playing) {
      const dt = Math.min(100, now - last);
      last = now;
      const ease = (speed: number) => 1 - Math.exp(-dt * speed);
      uniforms.uTouch.value += (touch - uniforms.uTouch.value) * ease(0.006);
      uniforms.uPointer.value.lerp(target, ease(0.012));
      uniforms.uPlaying.value += ((playing ? 1 : 0) - uniforms.uPlaying.value) * ease(0.003);

      // One row per moment. A slow frame fills the rows it missed.
      const { bands } = sampleLevels(now);
      const moment = Math.floor(now / MOMENT_MS);
      if (row < 0 || moment - row > MOMENTS) row = moment - 1;
      for (; row < moment; ) {
        row++;
        for (let i = 0; i < BANDS; i++) {
          rows[(row % MOMENTS) * BANDS + i] = Math.max(0, Math.min(255, (bands[i] * 1.35 - 0.1) * 255));
        }
        sound.needsUpdate = true;
      }
      uniforms.uTime.value = (now / 1000) % 3600;
      uniforms.uNow.value = ((now / MOMENT_MS) % MOMENTS) / MOMENTS;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      sound.dispose();
      renderer.dispose();
    },
  };
}
