import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { EXPRESSIONS, mixExpression } from '../face';
import { Lakshmana, type LakshmanaProps } from './Lakshmana';
import { blinkAt, mixPose, POSES, walkPose } from './poses';

/** Art-test frames and clip (docs/MYTHOLOGY_PLAN.md). The backdrop is a placeholder, not a story setting. */
const Backdrop: React.FC<{ horizon?: number }> = ({ horizon = 1500 }) => (
  <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#15393F" />
        <stop offset="0.7" stopColor="#4F7A6B" />
        <stop offset="1" stopColor="#B9B78A" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#sky)" />
    {[[60, 260], [250, 170], [820, 190], [1020, 300]].map(([x, r]) => (
      <g key={x} opacity={0.5}>
        <rect x={x - 18} y={500} width={36} height={horizon - 500} fill="#1F453F" />
        <circle cx={x} cy={520} r={r} fill="#1F453F" />
      </g>
    ))}
    <path d={`M 0,${horizon - 40} Q 540,${horizon - 130} 1080,${horizon - 30} L 1080,1920 L 0,1920 Z`} fill="#6B6A3E" />
    <path d={`M 0,${horizon + 130} Q 540,${horizon + 40} 1080,${horizon + 150} L 1080,1920 L 0,1920 Z`} fill="#55552F" />
  </svg>
);

/** Places the figure: `focusY` (character units) lands on screen height `screenY`. */
const Figure: React.FC<LakshmanaProps & { x?: number; screenY: number; focusY: number; zoom: number }> = ({
  x = 540, screenY, focusY, zoom, ...character
}) => (
  <g transform={`translate(${x} ${screenY}) scale(${zoom}) translate(0 ${-focusY})`}>
    <Lakshmana {...character} />
  </g>
);

const Shadow: React.FC<{ x: number; y: number; zoom: number }> = ({ x, y, zoom }) => (
  <ellipse cx={x} cy={y} rx={150 * zoom} ry={24 * zoom} fill="#1C1A0C" opacity={0.35} />
);

const Stage: React.FC<{ children: React.ReactNode; backdrop?: boolean }> = ({ children, backdrop = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#E8DCC0' }}>
    {backdrop && <Backdrop />}
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>
  </AbsoluteFill>
);

const Label: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={34} fill="#3A2418">{text}</text>
);

const Cell: React.FC<{ x: number; y: number; label: string; children: React.ReactNode }> = ({ x, y, label, children }) => (
  <g>
    <svg x={x} y={y} width={540} height={900} viewBox="0 0 540 900" overflow="hidden">{children}</svg>
    <Label x={x + 270} y={y + 935} text={label} />
  </g>
);

export const PoseSheet: React.FC = () => {
  const full = { x: 270, screenY: 890, focusY: 1000, zoom: 0.84 };
  return (
    <Stage backdrop={false}>
      <Cell x={0} y={0} label="stand (resting hands)"><Figure {...full} /></Cell>
      <Cell x={540} y={0} label="bow, quiver, sword"><Figure {...full} x={235} pose={POSES.holdBow} armed /></Cell>
      <Cell x={0} y={960} label="walk"><Figure {...full} x={245} pose={walkPose(0.25, POSES.holdBow)} armed /></Cell>
      <Cell x={540} y={960} label="folded hands"><Figure {...full} pose={POSES.foldedHands} expression={EXPRESSIONS.devoted} /></Cell>
    </Stage>
  );
};

export const FaceSheet: React.FC = () => {
  const face = { x: 270, screenY: 480, focusY: 112, zoom: 3.1 };
  return (
    <Stage backdrop={false}>
      <Cell x={0} y={0} label="devoted"><Figure {...face} /></Cell>
      <Cell x={540} y={0} label="soft smile"><Figure {...face} expression={EXPRESSIONS.softSmile} /></Cell>
      <Cell x={0} y={960} label="moved"><Figure {...face} expression={EXPRESSIONS.moved} /></Cell>
      <Cell x={540} y={960} label="blink (eyes closed)"><Figure {...face} blink={1} /></Cell>
    </Stage>
  );
};

export const HandSheet: React.FC = () => (
  <Stage backdrop={false}>
    <Cell x={0} y={0} label="resting"><Figure x={270 - 163 * 4.6} screenY={450} focusY={535} zoom={4.6} pose={{ ...POSES.stand, right: { ...POSES.stand.right, upper: 22, fore: 14, hand: 14 } }} /></Cell>
    <Cell x={540} y={0} label="holding the bow"><svg width={540} height={900} overflow="hidden"><Figure x={270 - 215 * 3.4} screenY={450} focusY={505} zoom={3.4} pose={POSES.holdBow} armed /></svg></Cell>
    <Cell x={270} y={960} label="folded hands"><Figure x={270} screenY={450} focusY={335} zoom={3.4} pose={POSES.foldedHands} /></Cell>
  </Stage>
);

export const WideShot: React.FC = () => (
  <Stage>
    <Shadow x={520} y={1640} zoom={1} />
    <Figure x={520} screenY={1640} focusY={996} zoom={0.98} pose={POSES.holdBow} armed />
  </Stage>
);

export const CloseUp: React.FC<{ blink?: number }> = ({ blink = 0 }) => (
  <Stage>
    <Figure screenY={900} focusY={190} zoom={4.1} pose={POSES.foldedHands} expression={EXPRESSIONS.devoted} blink={blink} />
  </Stage>
);

export const CLIP_FRAMES = 390;
const WALK_END = 100;
const CUT = 140;
const ease = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) } as const;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const ArtTestClip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breath = (Math.sin((frame / fps) * Math.PI * 0.75) + 1) / 2;
  const blink = blinkAt(frame, [48, 122, 168, 236, 292, 358]);

  if (frame < CUT) {
    // Wide shot: walk in with the bow, stop, stand.
    const cycle = Math.min(frame, WALK_END) / (fps * 1.15);
    const settle = interpolate(frame, [WALK_END - 14, WALK_END + 8], [0, 1], ease);
    const pose = mixPose(walkPose(cycle, POSES.holdBow), POSES.holdBow, settle);
    const zoom = interpolate(frame, [0, WALK_END], [0.62, 0.98], { ...clamp, easing: Easing.out(Easing.sin) });
    const ground = interpolate(zoom, [0.62, 0.98], [1520, 1640]);
    return (
      <Stage>
        <Shadow x={520} y={ground} zoom={zoom} />
        <Figure x={520} screenY={ground} focusY={996} zoom={zoom} pose={pose} armed breath={breath} blink={blink} />
      </Stage>
    );
  }

  // Closer shot, weapons set aside: hands fold, camera pushes in, expressions change.
  const fold = interpolate(frame, [CUT + 14, CUT + 44], [0, 1], ease);
  const push = interpolate(frame, [CUT + 48, CUT + 100], [0, 1], ease);
  const toSmile = interpolate(frame, [250, 268], [0, 1], ease);
  const toMoved = interpolate(frame, [315, 340], [0, 1], ease);
  const expression = mixExpression(
    mixExpression(EXPRESSIONS.devoted, EXPRESSIONS.softSmile, toSmile),
    EXPRESSIONS.moved,
    toMoved,
  );
  return (
    <Stage>
      <Figure
        screenY={interpolate(push, [0, 1], [900, 925])}
        focusY={interpolate(push, [0, 1], [390, 195])}
        zoom={interpolate(push, [0, 1], [2.1, 4.2]) + interpolate(frame, [CUT + 100, CLIP_FRAMES], [0, 0.22], clamp)}
        pose={mixPose(POSES.stand, POSES.foldedHands, fold)}
        expression={expression}
        blink={blink}
        breath={breath}
      />
    </Stage>
  );
};
