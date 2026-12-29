import * as THREE from 'three';
import springUrl from './spring.webp?inline';

// Sample the same orthophoto for the outline, surface relief and animated water mask.
export const slope = 0.35,
  lift = 0.053;

export function springTerrain(group) {
  const clock = { value: 0 };
  let disposed = false;
  const texture = new THREE.TextureLoader().load(springUrl, build);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  function build(map) {
    if (disposed) {
      map.dispose();
      return;
    }
    const canvas = document.createElement('canvas');
    const w = (canvas.width = 560),
      h = (canvas.height = 374);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(map.image, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const pixel = (x, y) =>
      4 * (Math.min(w - 1, Math.max(0, Math.round(x))) + w * Math.min(h - 1, Math.max(0, Math.round(y))));
    const rings = 48,
      slices = 224;
    const pos = [],
      uv = [],
      indices = [],
      rim = [];
    for (let j = 0; j < slices; j++) {
      const angle = (j * 2 * Math.PI) / slices,
        c = Math.cos(angle),
        s = Math.sin(angle);
      let edge = 1.45;
      while (edge > 0.4) {
        const ux = (1 + edge * c) / 2,
          vy = (1 + edge * s) / 2;
        if (ux > 0 && ux < 1 && vy > 0 && vy < 1) {
          const n = pixel(ux * w, vy * h);
          if (Math.min(data[n], data[n + 1], data[n + 2]) < 178) break;
        }
        edge -= 0.004;
      }
      for (let i = 0; i <= rings; i++) {
        const r = (edge * i) / rings,
          u = (1 + r * c) / 2,
          v = (1 + r * s) / 2;
        const x = (u - 0.5) * 0.4,
          z = (v - 0.5) * 0.27,
          n = pixel(u * w, v * h);
        const green = data[n + 1],
          red = data[n],
          blue = data[n + 2];
        const water =
          Math.max(0, Math.min(1, (green - red - 7) / 17)) * Math.max(0, Math.min(1, (blue - red + 7) / 17));
        const high = Math.max(0, (i / rings - 0.52) / 0.48);
        const rock =
          (Math.sin(37 * x + 19 * z) + 0.5 * Math.sin(92 * x - 115 * z) + 0.22 * Math.cos(310 * x + 90 * z)) /
          1.72;
        const y =
          0.011 +
          (1 - water) * (0.0026 + 0.009 * high * (0.64 + 0.36 * rock) + (0.0018 * (red + green)) / 510);
        pos.push(x, y, z);
        uv.push(u, 1 - v);
        if (i === rings) rim.push([x, y, z]);
        if (i > 0) {
          const a = j * (rings + 1) + i,
            b = ((j + 1) % slices) * (rings + 1) + i;
          indices.push(a - 1, b, a, b - 1, b, a - 1);
        }
      }
    }
    const surface = new THREE.BufferGeometry();
    surface.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    surface.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    const skin = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
    skin.onBeforeCompile = (shader) => {
      shader.uniforms.uSpringClock = clock;
      shader.fragmentShader =
        'uniform float uSpringClock;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `vec2 p=vMapUv; float t=uSpringClock;
        float rim=smoothstep(.62,.97,length((p-.5)*2.));
        vec3 detail=texture2D(map,p).rgb;
        vec3 sampleColor=texture2D(map,p,1.75*(1.-rim)).rgb;
        float lum=dot(sampleColor,vec3(.23,.65,.12));
        vec3 bank=mix(vec3(.126,.151,.086),vec3(.254,.256,.146),smoothstep(.045,.6,lum));
        bank=mix(bank,detail,.115+.46*rim);
        float wave=sin(p.y*120.+sin(p.x*26.+t*.5)*1.6+t*.75);
        vec3 water=mix(vec3(.020,.087,.082),vec3(.06,.18,.153),smoothstep(.02,.35,lum));
        water+=vec3(.002,.005,.004)*wave;
        diffuseColor.rgb*=mix(bank,water,smoothstep(.005,.035,min(sampleColor.g-sampleColor.r,sampleColor.b-sampleColor.r+.018)));`,
        );
    };
    const top = new THREE.Mesh(surface, skin);
    top.userData.noFrame = true;
    group.add(top);
    const sides = [],
      colors = [],
      index = [];
    const layers = [0, 0.12, 0.22, 0.31, 0.38, 0.55, 0.62, 0.84, 1];
    const palette = [
      '#705036',
      '#8c6844',
      '#ba9668',
      '#907350',
      '#c5a780',
      '#9b815c',
      '#ceba94',
      '#a88a63',
      '#c4ad89',
    ];
    for (let j = 0; j < slices; j++) {
      const [x, y, z] = rim[j];
      layers.forEach((level, i) => {
        const k = 0.976 + 0.024 * level + 0.008 * Math.sin(i * 3 + j * 0.08);
        const drop = lift + y * Math.cos(slope) - z * k * Math.sin(slope) - 0.0006;
        sides.push(
          x * k,
          y - drop * Math.cos(slope) * (1 - level),
          z * k + drop * Math.sin(slope) * (1 - level),
        );
        const col = new THREE.Color(palette[i]).multiplyScalar(0.86 + 0.14 * Math.sin(j * 0.27 + i * 0.66));
        colors.push(col.r, col.g, col.b);
        if (i) {
          const a = j * layers.length + i,
            b = ((j + 1) % slices) * layers.length + i;
          index.push(a - 1, a, b, b, b - 1, a - 1);
        }
      });
    }
    const strata = new THREE.BufferGeometry();
    strata.setAttribute('position', new THREE.Float32BufferAttribute(sides, 3));
    strata.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    strata.setIndex(index);
    strata.computeVertexNormals();
    const rock = new THREE.Mesh(
      strata,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, side: THREE.DoubleSide }),
    );
    rock.userData.noFrame = true;
    rock.castShadow = true;
    group.add(rock);
  }
  return {
    update(t) {
      clock.value = t;
    },
    dispose() {
      disposed = true;
      texture.dispose();
    },
  };
}
