import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { BEAT, clamp, Icon, Line, Pill, Pointer, useAnim } from "./kit";

// Cream canvas with slow-moving colour washes and a faint dot grid.
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const a = frame / 260;
  return (
    <AbsoluteFill style={{ background: theme.cream }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${22 + Math.sin(a) * 8}% ${18 + Math.cos(a * 1.3) * 8}%, #FBE6ED 0%, transparent 42%),
            radial-gradient(circle at ${82 + Math.cos(a * 0.8) * 7}% ${84 + Math.sin(a * 1.1) * 7}%, #E6EFEB 0%, transparent 40%),
            radial-gradient(circle at ${70 + Math.sin(a * 1.4) * 10}% ${12 + Math.cos(a) * 6}%, #FDF2E3 0%, transparent 34%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(23,34,40,0.09) 1.3px, transparent 1.3px)",
          backgroundSize: "38px 38px",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 20%, transparent 78%)",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 78%)",
        }}
      />
    </AbsoluteFill>
  );
};

const JARGON = [
  { t: "Probate", x: 250, y: 210, z: -220, r: -8 },
  { t: "Testator", x: 1400, y: 190, z: 90, r: 6 },
  { t: "Codicil", x: 1660, y: 770, z: -140, r: -5 },
  { t: "Section 63", x: 230, y: 720, z: 130, r: 7 },
  { t: "Succession Act", x: 1160, y: 850, z: -70, r: -4 },
  { t: "Intestate", x: 620, y: 110, z: -320, r: 5 },
  { t: "Residuary estate", x: 440, y: 890, z: -260, r: -6 },
  { t: "Attestation", x: 1090, y: 90, z: -180, r: 4 },
];

const centred: React.CSSProperties = { justifyContent: "center" };

// 0–120: the problem ("sounds complicated", surrounded by legal jargon), then the promise.
export const Hook: React.FC = () => {
  const { frame, pop, ramp } = useAnim();
  const sweep = ramp(52, 70, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1400 }}>
        {JARGON.map((j, i) => {
          const p = pop(6 + i * 3, 12);
          const dx = (j.x - 960) * sweep * 1.4;
          const dy = (j.y - 540) * sweep * 1.4;
          return (
            <div
              key={j.t}
              style={{
                position: "absolute",
                left: j.x - 120,
                top: j.y - 30,
                // Move by transform only; see the note on Plane in kit.tsx.
                transform: `translate3d(${dx}px, ${dy + Math.sin(frame / 20 + i) * 9}px, ${j.z + sweep * 500}px) rotateZ(${j.r}deg) rotateY(${(j.x - 960) / -50}deg) scale(${0.5 + 0.5 * p})`,
                opacity: Math.min(1, p * 1.4) * (1 - sweep),
                filter: `blur(${Math.abs(j.z) / 70 + sweep * 10}px)`,
                padding: "14px 28px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.75)",
                border: "1.5px solid rgba(255,255,255,0.95)",
                boxShadow: "0 20px 40px -14px rgba(140,50,85,0.3)",
                fontFamily: theme.font,
                fontSize: 32,
                fontWeight: 600,
                color: theme.slate,
                whiteSpace: "nowrap",
              }}
            >
              {j.t}
            </div>
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Line words={[{ t: "Writing a Will" }]} at={4} exitAt={52} size={104} style={centred} />
        <Line
          words={[{ t: "sounds " }, { t: "complicated.", c: theme.rose }]}
          at={12}
          exitAt={52}
          size={104}
          stagger={5}
          style={centred}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Line words={[{ t: "It's really just" }]} at={64} exitAt={106} size={104} style={centred} />
        <Line
          words={[{ t: "a few " }, { t: "simple ", c: theme.rose }, { t: "questions.", c: theme.rose }]}
          at={70}
          exitAt={106}
          size={104}
          stagger={5}
          style={centred}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Logo plus wordmark. `p` moves it from large and centred (0) to small in the top-left corner (1).
// The wordmark is about 5.33em wide, which is what centres the large state.
export const Lockup: React.FC<{ p: number; appear: number; opacity?: number }> = ({ p, appear, opacity = 1 }) => {
  const big = { img: 230, font: 116, gap: 34 };
  const width = big.img + big.gap + big.font * 5.33;
  const height = big.font * 1.3;
  // Scale about the top-left corner, with an offset so the entrance pop grows from the centre.
  const grow = 0.6 + 0.4 * appear;
  const scale = interpolate(p, [0, 1], [1, 0.27]) * grow;
  const left = interpolate(p, [0, 1], [(1920 - width) / 2, 72]) + ((1 - grow) * width) / 2;
  const top = interpolate(p, [0, 1], [400, 48]) + ((1 - grow) * height) / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        display: "flex",
        alignItems: "center",
        gap: big.gap,
        transform: `translate(${left}px, ${top}px) scale(${scale})`,
        transformOrigin: "0 0",
        opacity: Math.min(1, appear * 1.6) * opacity,
        whiteSpace: "nowrap",
      }}
    >
      <Img src={staticFile("logo.png")} style={{ width: big.img, height: (big.img * 538) / 800 }} />
      <div
        style={{
          fontFamily: theme.font,
          fontSize: big.font,
          fontWeight: 700,
          letterSpacing: "-0.035em",
          color: theme.navy,
        }}
      >
        Will<span style={{ color: theme.rose }}>Drafting</span>
      </div>
    </div>
  );
};

export const Tagline: React.FC<{ at: number; exitAt?: number; top?: number }> = ({ at, exitAt, top = 640 }) => {
  const { frame, ease } = useAnim();
  const e = ease(at, 16);
  const x = exitAt === undefined ? 0 : interpolate(frame, [exitAt, exitAt + 10], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        width: "100%",
        textAlign: "center",
        fontFamily: theme.font,
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: "0.16em",
        color: theme.rose,
        opacity: e * (1 - x),
        filter: `blur(${(1 - e) * 10 + x * 10}px)`,
        transform: `translateY(${(1 - e) * 18}px)`,
      }}
    >
      INDIA'S FIRST ONLINE WILL DRAFTING PLATFORM
    </div>
  );
};

const STOPS = ["About you", "Family", "Assets", "Shares", "Executor", "Guardian", "Health check", "Your Will", "Plan", "Sign"];

// Bottom progress rail. `progress` is the fractional index of the current step.
export const Rail: React.FC<{ progress: number; show: number }> = ({ progress, show }) => {
  const W = 1560;
  const gap = W / (STOPS.length - 1);
  const active = Math.round(progress);
  return (
    <div
      style={{
        position: "absolute",
        left: (1920 - W) / 2,
        top: 962,
        width: W,
        height: 80,
        opacity: show,
        transform: `translateY(${(1 - show) * 40}px)`,
        fontFamily: theme.font,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 13, width: W, height: 4, borderRadius: 2, background: "#E6DED2" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 13,
          width: Math.max(0, Math.min(W, progress * gap)),
          height: 4,
          borderRadius: 2,
          background: theme.rose,
        }}
      />
      {STOPS.map((s, i) => {
        const done = i < active;
        const on = i === active;
        const size = on ? 30 : 18;
        return (
          <React.Fragment key={s}>
            <div
              style={{
                position: "absolute",
                left: i * gap - size / 2,
                top: 15 - size / 2,
                width: size,
                height: size,
                borderRadius: size / 2,
                boxSizing: "border-box",
                background: done || on ? theme.rose : theme.cream,
                border: `3px solid ${done || on ? theme.rose : "#D9D0C2"}`,
                boxShadow: on ? "0 0 0 8px rgba(198,83,120,0.18)" : "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: i * gap - 90,
                top: 42,
                width: 180,
                textAlign: "center",
                fontSize: 20,
                fontWeight: on ? 800 : 600,
                color: on ? theme.navy : done ? theme.slate : "#A9B0B4",
              }}
            >
              {s}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const RECAP = [
  { word: "Answer.", icon: "chat", at: 0 },
  { word: "Review.", icon: "shield", at: BEAT * 2 },
  { word: "Sign.", icon: "pen", at: BEAT * 4 },
];

// 0–120: three words, one every two beats, summing up the whole process.
export const Recap: React.FC = () => {
  const { frame, pop, ease } = useAnim();
  const exit = interpolate(frame, [106, 118], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 90, opacity: 1 - exit, filter: `blur(${exit * 14}px)` }}>
        {RECAP.map((r, i) => {
          const p = pop(r.at + 2, 11);
          const last = i === RECAP.length - 1;
          return (
            <div
              key={r.word}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 30,
                opacity: Math.min(1, p * 1.6),
                transform: `translateY(${(1 - p) * 60}px) scale(${0.8 + 0.2 * p})`,
              }}
            >
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 36,
                  background: last ? theme.rose : theme.white,
                  boxShadow: "0 30px 60px -20px rgba(140,50,85,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name={r.icon} size={58} color={last ? theme.white : theme.rose} stroke={1.8} />
              </div>
              <div
                style={{
                  fontFamily: theme.font,
                  fontSize: 120,
                  fontWeight: 700,
                  letterSpacing: "-0.04em",
                  color: last ? theme.rose : theme.navy,
                }}
              >
                {r.word}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 800,
          fontFamily: theme.font,
          fontSize: 40,
          fontWeight: 600,
          color: theme.slate,
          opacity: ease(BEAT * 6, 14) * (1 - exit),
          filter: `blur(${(1 - ease(BEAT * 6, 14)) * 10 + exit * 10}px)`,
        }}
      >
        That's your Will, done properly.
      </div>
    </AbsoluteFill>
  );
};

// 0–120: the site's own headline, then the single call to action. The click lands on a beat.
export const Cta: React.FC = () => {
  const { frame, pop, ramp } = useAnim();
  const exit = interpolate(frame, [108, 120], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const btn = pop(40, 11);
  const pressed = frame >= 90;
  return (
    <AbsoluteFill style={{ opacity: 1 - exit, filter: `blur(${exit * 16}px)`, transform: `scale(${1 + exit * 0.08})` }}>
      <AbsoluteFill style={{ alignItems: "center", top: 300 }}>
        <Line words={[{ t: "Plan with love," }]} at={4} size={112} style={centred} />
        <div style={{ position: "relative" }}>
          <Line
            words={[{ t: "protect with " }, { t: "WILL", c: theme.rose }]}
            at={12}
            size={112}
            stagger={6}
            style={centred}
          />
          <svg width={280} height={30} viewBox="0 0 120 12" style={{ position: "absolute", right: -6, bottom: -22 }}>
            <path
              d="M2 9.5C32 3 88 3 118 9.5"
              fill="none"
              stroke={theme.rose}
              strokeOpacity={0.5}
              strokeWidth={3.5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - ramp(26, 42)}
            />
          </svg>
        </div>
        <div
          style={{
            marginTop: 80,
            padding: "30px 64px",
            borderRadius: 999,
            background: pressed ? theme.roseDeep : theme.rose,
            color: theme.white,
            fontFamily: theme.font,
            fontSize: 44,
            fontWeight: 700,
            boxShadow: "0 30px 60px -16px rgba(198,83,120,0.6)",
            opacity: Math.min(1, btn * 1.6),
            transform: `scale(${(0.6 + 0.4 * btn) * (1 - 0.05 * interpolate(frame, [88, 90, 96], [0, 1, 0], clamp))})`,
          }}
        >
          Start your Will →
        </div>
      </AbsoluteFill>
      <Pointer
        keys={[
          { f: 56, x: 1400, y: 900 },
          { f: 90, x: 1010, y: 690, click: true },
        ]}
      />
    </AbsoluteFill>
  );
};

// Closing card: logo, tagline and the URL.
export const End: React.FC = () => {
  const { frame, pop } = useAnim();
  const url = pop(34, 12);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + frame / 6000})` }}>
      <Lockup p={0} appear={pop(0, 11)} />
      <Tagline at={16} top={628} />
      <div
        style={{
          position: "absolute",
          top: 730,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          opacity: Math.min(1, url * 1.5),
          transform: `scale(${0.7 + 0.3 * url})`,
        }}
      >
        <Pill bg={theme.navy} color={theme.white} size={34} style={{ padding: "18px 44px", letterSpacing: "0.01em" }}>
          www.willdrafting.in
        </Pill>
      </div>
    </AbsoluteFill>
  );
};
