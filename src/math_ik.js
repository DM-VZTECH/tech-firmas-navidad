import * as THREE from 'three';

export const TAU = Math.PI * 2;

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeInOutSine(t) {
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
}

export function easeOutBack(t, s = 1.70158) {
  const x = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

export function easeOutBounce(t) {
  let x = clamp(t, 0, 1);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) {
    return n1 * x * x;
  } else if (x < 2 / d1) {
    return n1 * (x -= 1.5 / d1) * x + 0.75;
  } else if (x < 2.5 / d1) {
    return n1 * (x -= 2.25 / d1) * x + 0.9375;
  } else {
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  }
}

export function loopWave(t, freq = 1, phase = 0) {
  return Math.sin(TAU * freq * t + phase);
}

export function loopCos(t, freq = 1, phase = 0) {
  return Math.cos(TAU * freq * t + phase);
}

/**
 * Evaluates a smooth periodic keyframe track in [0, 1).
 * keyframes: Array of { t: number in [0..1], v: number } sorted ascending.
 */
export function evalPeriodicTrack(keyframes, t) {
  const wrapped = ((t % 1) + 1) % 1;
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (wrapped >= a.t && wrapped <= b.t) {
      const span = Math.max(1e-6, b.t - a.t);
      const u = easeInOutSine((wrapped - a.t) / span);
      return lerp(a.v, b.v, u);
    }
  }
  return keyframes[0].v;
}

/**
 * Windowed pulse in [0, 1] peaking smoothly inside [tStart, tEnd].
 */
export function windowPulse(t, tStart, tEnd) {
  if (t <= tStart || t >= tEnd) return 0;
  const u = (t - tStart) / (tEnd - tStart);
  return Math.sin(Math.PI * u);
}

export function windowRamp(t, tStart, tEnd) {
  if (t <= tStart) return 0;
  if (t >= tEnd) return 1;
  return easeInOutSine((t - tStart) / (tEnd - tStart));
}

const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _bend = new THREE.Vector3();

/**
 * Analytical 3D 2-bone Inverse Kinematics solver connecting vector joints smoothly.
 * Computes elbow & clamped wrist world/local positions from rootPos -> targetPos.
 */
export function solveTwoBoneIK(rootPos, targetPos, lenA, lenB, poleDir, outElbow, outWrist) {
  _dir.subVectors(targetPos, rootPos);
  let dist = _dir.length();
  const minReach = Math.abs(lenA - lenB) + 0.04;
  const maxReach = (lenA + lenB) * 0.992;

  if (dist < 1e-5) {
    _dir.set(0, -1, 0);
    dist = minReach;
  } else {
    _dir.divideScalar(dist);
  }

  const clampedDist = clamp(dist, minReach, maxReach);
  outWrist.copy(rootPos).addScaledVector(_dir, clampedDist);

  // Law of cosines for elbow angle
  const cosAngle = clamp(
    (lenA * lenA + clampedDist * clampedDist - lenB * lenB) / (2 * lenA * clampedDist),
    -1,
    1
  );
  const along = lenA * cosAngle;
  const perp = Math.sqrt(Math.max(0, lenA * lenA - along * along));

  // Orthogonalize pole direction relative to _dir
  _pole.copy(poleDir).normalize();
  const dot = _pole.dot(_dir);
  _proj.copy(_pole).addScaledVector(_dir, -dot);
  if (_proj.lengthSq() < 1e-6) {
    _proj.set(0, 0, -1);
    const d2 = _proj.dot(_dir);
    _proj.addScaledVector(_dir, -d2);
  }
  _proj.normalize();

  _bend.copy(rootPos).addScaledVector(_dir, along).addScaledVector(_proj, perp);
  outElbow.copy(_bend);
}

/**
 * Orients a bone group positioned at startPos so its +Y (or -Y) axis points cleanly toward endPos.
 */
const _up = new THREE.Vector3(0, 1, 0);
const _boneVec = new THREE.Vector3();

export function orientLimbSegment(group, startPos, endPos, axisSign = -1) {
  group.position.copy(startPos);
  _boneVec.subVectors(endPos, startPos);
  const len = _boneVec.length();
  if (len > 1e-5) {
    _boneVec.divideScalar(len);
    if (axisSign < 0) _boneVec.negate();
    group.quaternion.setFromUnitVectors(_up, _boneVec);
  }
  return len;
}
