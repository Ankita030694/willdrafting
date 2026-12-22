import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Backdrop, Cta, End, Hook, Lockup, Rail, Recap, Tagline } from "./Bookends";
import { BAR, clamp, STEP, useAnim } from "./kit";
import { AboutYou, Assets, Family } from "./StepsA";
import { Executor, GuardianWishes, Shares } from "./StepsB";
import { HealthCheck, Plans, Sign, WillDraft } from "./StepsC";

// Timeline in frames at 30fps. Every boundary sits on a bar line of the 120 BPM track.
const BRAND = BAR * 2;
const STEPS_START = BAR * 4;
const STEPS: [string, React.FC][] = [
  ["1 About you", AboutYou],
  ["2 Family", Family],
  ["3 Assets", Assets],
  ["4 Shares", Shares],
  ["5 Executor", Executor],
  ["6 Guardian and wishes", GuardianWishes],
  ["Health check", HealthCheck],
  ["Will drafted", WillDraft],
  ["Plan", Plans],
  ["Sign", Sign],
];
const RECAP = STEPS_START + STEPS.length * STEP;
const CTA = RECAP + STEP;
const END = CTA + STEP;
export const INTRO_FRAMES = END + STEP + BAR;

// The logo appears large, then tucks into the corner for the walkthrough.
const BrandLayer: React.FC = () => {
  const { frame, pop } = useAnim();
  const toCorner = interpolate(frame, [BRAND + 84, BRAND + 114], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = interpolate(frame, [RECAP - 6, RECAP + 6], [1, 0], clamp);
  if (frame < BRAND || out === 0) return null;
  return <Lockup p={toCorner} appear={pop(BRAND, 11)} opacity={out} />;
};

const RailLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const show =
    interpolate(frame, [STEPS_START - 4, STEPS_START + 12], [0, 1], clamp) *
    interpolate(frame, [RECAP - 8, RECAP + 4], [1, 0], clamp);
  // Glide to the next stop over the first half-bar of each step.
  const local = (frame - STEPS_START) / STEP;
  const idx = Math.max(0, Math.min(STEPS.length - 1, Math.floor(local)));
  const glide = interpolate(local - Math.floor(local), [0, 0.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const progress = idx === 0 ? 0 : idx - 1 + glide;
  return show > 0 ? <Rail progress={progress} show={show} /> : null;
};

// WillDrafting.in intro: hook → brand → ten-step walkthrough → recap → call to action.
export const WillDraftingIntro: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Sequence durationInFrames={BRAND} name="Hook">
      <Hook />
    </Sequence>
    <Sequence from={BRAND} durationInFrames={BRAND} name="Brand tagline">
      <Tagline at={24} exitAt={78} />
    </Sequence>
    {STEPS.map(([name, Step], i) => (
      <Sequence key={name} from={STEPS_START + i * STEP} durationInFrames={STEP + 4} name={name}>
        <Step />
      </Sequence>
    ))}
    <Sequence from={RECAP} durationInFrames={STEP} name="Recap">
      <Recap />
    </Sequence>
    <Sequence from={CTA} durationInFrames={STEP} name="Call to action">
      <Cta />
    </Sequence>
    <Sequence from={END} name="End card">
      <End />
    </Sequence>
    <BrandLayer />
    <RailLayer />
    <Html5Audio src={staticFile("music.mp3")} volume={0.85} />
  </AbsoluteFill>
);
