import { EXPRESSIONS, type Expression } from '../face';
import { type Arm, type Pose, POSES } from '../lakshmana/poses';

/** Rama's poses, using the same pose format as Lakshmana, so mixPose, walkPose and blinkAt apply. */
const arm = (upper: number, fore: number, extra: Partial<Arm> = {}): Arm => ({
  upper, fore, hand: fore, upperLength: 1, foreLength: 1, shape: 'relaxed', ...extra,
});

const stand: Pose = POSES.stand;
const holdBow: Pose = POSES.holdBow;

/** Points to screen right; the head leans the same way. */
const point: Pose = { ...stand, right: arm(58, 98, { shape: 'point', hand: 96 }), headTilt: 3 };

const openArm = arm(8, 38, { shape: 'open', hand: 30, foreLength: 0.72 });
const openHands: Pose = { ...stand, left: openArm, right: openArm, headTilt: -2.5 };

/** Reaches to screen right to take Lakshmana's hand. */
const holdHand: Pose = { ...stand, right: arm(24, 40, { shape: 'clasp', foreLength: 0.9 }), headTilt: 4 };

/** Lakshmana's side of the same moment: his screen-left hand meets Rama's. */
const handHeld: Pose = { ...stand, left: arm(24, 40, { foreLength: 0.9 }), headTilt: -3 };

/**
 * Rama faces the viewer and holds Lakshmana, who is seen from behind. His left arm crosses
 * Lakshmana's back; his right arm passes behind and is drawn by the Embrace component.
 */
const embrace: Pose = {
  ...stand,
  left: arm(-14, -103, { hand: -106 }),
  right: arm(10, 4, { shape: 'hidden' }),
  headTilt: 6,
};

export const RAMA_POSES = { stand, holdBow, point, openHands, holdHand, embrace };
export const PARTNER_POSES = { handHeld };

export const RAMA_EXPRESSIONS = {
  calm: { eyeOpen: 0.84, lowerLid: 0.3, browInner: 1, browOuter: 1, smile: 0.45, mouthWidth: 1, mouthOpen: 0, wet: 0 },
  warmSmile: EXPRESSIONS.softSmile,
  deeplyMoved: { eyeOpen: 0.7, lowerLid: 0.4, browInner: 10, browOuter: -3, smile: 0.3, mouthWidth: 1, mouthOpen: 0, wet: 1 },
} satisfies Record<string, Expression>;
