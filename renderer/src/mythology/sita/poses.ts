import type { Expression } from '../face';
import { type Pose, POSES } from '../lakshmana/poses';

/**
 * Sita's poses, using the same pose format as Lakshmana, so mixPose, walkPose and blinkAt apply.
 * Walk is walkPose(cycle, SITA_POSES.stand); a head turn is the `turn` prop with SITA_POSES.look.
 */
const stand: Pose = {
  ...POSES.stand,
  left: { ...POSES.stand.left, upper: 11, fore: 3, hand: 3 },
  right: { ...POSES.stand.right, upper: 11, fore: 3, hand: 3 },
};
const look: Pose = { ...stand, headTilt: 3.5 };

export const SITA_POSES = { stand, look };

export const SITA_EXPRESSIONS = {
  calm: { eyeOpen: 0.86, lowerLid: 0.3, browInner: 2, browOuter: 1, smile: 0.4, mouthWidth: 0.95, mouthOpen: 0, wet: 0 },
  glad: { eyeOpen: 0.8, lowerLid: 0.9, browInner: 3.5, browOuter: 5, smile: 1.15, mouthWidth: 1.2, mouthOpen: 0.42, wet: 0 },
} satisfies Record<string, Expression>;
