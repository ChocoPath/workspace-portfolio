import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Eases the camera toward `preset` and adds subtle mouse parallax on the overview.
export default function CameraRig({ preset, parallax, reducedMotion }) {
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(...preset.target));
  const goalPos = new THREE.Vector3();
  const goalLook = new THREE.Vector3();

  useFrame((_, delta) => {
    goalPos.set(...preset.position);
    goalLook.set(...preset.target);
    if (parallax && !reducedMotion) {
      goalPos.x += pointer.x * 0.3;
      goalPos.y += pointer.y * 0.15;
    }
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.5);
    camera.position.lerp(goalPos, t);
    look.current.lerp(goalLook, t);
    camera.lookAt(look.current);
  });

  return null;
}
