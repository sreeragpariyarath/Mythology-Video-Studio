import { lerp } from '../shapes';

/**
 * Arm angles are degrees from straight down; positive is away from the body.
 * `upperLength` and `foreLength` below 1 foreshorten a segment that points towards the viewer.
 */
/** `hidden` is for an arm that passes behind another figure. */
export type HandShape = 'relaxed' | 'grip' | 'joined' | 'open' | 'point' | 'clasp' | 'support' | 'hidden';
export type Arm = {
  upper: number; fore: number; hand: number;
  upperLength: number; foreLength: number; shape: HandShape;
};
/** `left` and `right` mean screen left and screen right. */
export type Pose = {
  left: Arm; right: Arm;
  headTilt: number;
  bob: number;
  leftStep: number; rightStep: number;
};

const arm = (upper: number, fore: number, extra: Partial<Arm> = {}): Arm => ({
  upper, fore, hand: fore, upperLength: 1, foreLength: 1, shape: 'relaxed', ...extra,
});

const stand: Pose = { left: arm(10, 4), right: arm(10, 4), headTilt: 0, bob: 0, leftStep: 0, rightStep: 0 };

const holdBow: Pose = { ...stand, right: arm(17, 43, { shape: 'grip' }) };

const joined = arm(12.5, -110, { hand: -172, upperLength: 0.95, foreLength: 0.81, shape: 'joined' });
const foldedHands: Pose = { ...stand, left: joined, right: joined, headTilt: 3.5 };

/** Both hands under a leaf plate held before the waist; the forearms point at the viewer. */
const carried = arm(10, -75, { foreLength: 0.4, shape: 'support' });
const offer: Pose = { ...stand, left: carried, right: carried, headTilt: 3 };

export const POSES = { stand, holdBow, foldedHands, offer };
export type PoseName = keyof typeof POSES;

const mixArm = (a: Arm, b: Arm, t: number): Arm => ({
  upper: lerp(a.upper, b.upper, t),
  fore: lerp(a.fore, b.fore, t),
  // When joining or parting, the hands turn upright before the wrists meet, so they never cross.
  hand: lerp(a.hand, b.hand, b.shape === 'joined' ? Math.min(1, t * 1.7) : a.shape === 'joined' ? Math.max(0, t * 1.7 - 0.7) : t),
  upperLength: lerp(a.upperLength, b.upperLength, t),
  foreLength: lerp(a.foreLength, b.foreLength, t),
  // Joined palms appear only once the hands have met; other shapes switch half way.
  shape: b.shape === 'joined' ? (t > 0.9 ? b.shape : a.shape) : a.shape === 'joined' ? (t < 0.1 ? a.shape : b.shape) : t < 0.5 ? a.shape : b.shape,
});

export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  left: mixArm(a.left, b.left, t),
  right: mixArm(a.right, b.right, t),
  headTilt: lerp(a.headTilt, b.headTilt, t),
  bob: lerp(a.bob, b.bob, t),
  leftStep: lerp(a.leftStep, b.leftStep, t),
  rightStep: lerp(a.rightStep, b.rightStep, t),
});

/** Walk towards the viewer. `cycle` counts full cycles (two steps each). */
export const walkPose = (cycle: number, base: Pose = stand): Pose => {
  const s = Math.sin(cycle * Math.PI * 2);
  const swing = (a: Arm, amount: number): Arm => ({
    ...a, upper: a.upper + amount * 2.5, fore: a.fore + amount * 5, hand: a.hand + amount * 5,
    foreLength: a.foreLength * (1 - Math.max(0, amount) * 0.09),
  });
  return {
    ...base,
    left: swing(base.left, -s),
    right: base.right.shape === 'grip' ? swing(base.right, s * 0.35) : swing(base.right, s),
    headTilt: s * 0.8,
    bob: -9 * Math.abs(s),
    leftStep: Math.max(0, s),
    rightStep: Math.max(0, -s),
  };
};

/** Blink amount 0..1 for a blink starting on each listed frame. */
export const blinkAt = (frame: number, starts: number[]): number => {
  const shape = [0.5, 1, 1, 0.7, 0.35];
  for (const start of starts) {
    const i = frame - start;
    if (i >= 0 && i < shape.length) return shape[i];
  }
  return 0;
};
