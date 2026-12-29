// The rigid tile is centered on its own face for picking. Its motion is about E.
import * as THREE from 'three';
import { mix, gap, local } from './survey.js';
import { rotate } from './drawing.js';

export function trianglePiece(world) {
  const obj = new THREE.Group();
  const vertices = new Float32Array(18);
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  shape.setIndex([3, 4, 5, 2, 1, 0, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 2, 0, 3, 2, 3, 5]);
  const face = new THREE.Mesh(
    shape,
    new THREE.MeshStandardMaterial({
      color: 0xffe7ad,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.49,
      depthWrite: false,
      roughness: 0.48,
    }),
  );
  face.renderOrder = 7;
  face.castShadow = true;
  obj.add(face);
  const edgeShape = new THREE.BoxGeometry(1, 0.0009, 0.0013);
  const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0xffdc75, transparent: true, depthWrite: false });
  const edges = [0, 1, 2].map(() => {
    const edge = new THREE.Mesh(edgeShape, edgeMaterial);
    edge.renderOrder = 7;
    obj.add(edge);
    return edge;
  });
  world.add(obj);
  obj.traverse((part) => {
    part.userData.noFrame = true;
  });
  let lastA, center;
  function place(A, D, E, angle, held) {
    if (!lastA || gap(lastA, A) > 0) {
      lastA = A.slice();
      center = mix(mix(A, D), E, 1 / 3);
      const corners = [A, D, E].map((p) => [p[0] - center[0], p[1] - center[1]]);
      corners.forEach((a, i) => {
        vertices.set([a[0], 0, -a[1]], 3 * i);
        vertices.set([a[0], 0.0018, -a[1]], 3 * (i + 3));
        const b = corners[(i + 1) % 3],
          m = mix(a, b);
        edges[i].position.set(m[0], 0.0021, -m[1]);
        edges[i].rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]);
        edges[i].scale.x = gap(a, b);
      });
      shape.attributes.position.needsUpdate = true;
      shape.computeVertexNormals();
      shape.computeBoundingBox();
      shape.computeBoundingSphere();
    }
    obj.position.copy(local(rotate(center, E, angle)));
    obj.position.y += held ? 0.003 : 0.0004;
    obj.rotation.y = angle;
  }
  return { obj, place };
}
