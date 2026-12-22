import React from "react";
import { Easing, interpolate } from "remotion";
import { theme } from "../theme";
import {
  Card,
  CardTitle,
  clamp,
  FloatCard,
  Floater,
  Icon,
  Pill,
  Plane,
  Pointer,
  StepLayout,
  Tick,
  useAnim,
} from "./kit";

const CHECKS = [
  "Your details are complete",
  "Every asset is 100% allocated",
  "Executor and backup appointed",
  "Guardian named for minor child",
  "No legal heir left out",
];
const RING = 2 * Math.PI * 96;

// Legal Health Check: the answers are scanned and scored before drafting. Score hits 100 on the beat.
export const HealthCheck: React.FC = () => {
  const { frame, pop, ramp } = useAnim();
  const score = ramp(18, 90, Easing.out(Easing.quad));
  const ready = pop(90);
  return (
    <StepLayout
      text={{
        kicker: "AUTOMATIC CHECK",
        lines: [[{ t: "A legal" }], [{ t: "health check", c: theme.rose }]],
        sub: "We scan your answers for gaps before anything is drafted.",
      }}
    >
      <Plane>
        <Card style={{ left: 110, top: 90, width: 860, height: 580 }}>
          <CardTitle sub="Checked automatically before drafting">Legal Health Check</CardTitle>
          {CHECKS.map((c, i) => {
            const at = 22 + i * 14;
            const done = frame >= at;
            const active = frame >= at - 14;
            return (
              <div
                key={c}
                style={{
                  position: "absolute",
                  left: 48,
                  top: 146 + i * 78,
                  width: 470,
                  height: 62,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  fontSize: 23,
                  fontWeight: 600,
                  color: done ? theme.navy : theme.muted,
                }}
              >
                {done ? (
                  <Tick at={at} size={34} />
                ) : (
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      boxSizing: "border-box",
                      border: "4px solid #E6E0D6",
                      borderTopColor: active ? theme.rose : "#E6E0D6",
                      transform: `rotate(${frame * 14}deg)`,
                      flexShrink: 0,
                    }}
                  />
                )}
                {c}
              </div>
            );
          })}

          <svg width={260} height={260} style={{ position: "absolute", left: 560, top: 150 }}>
            <circle cx={130} cy={130} r={96} fill="none" stroke={theme.rosePale} strokeWidth={18} />
            <circle
              cx={130}
              cy={130}
              r={96}
              fill="none"
              stroke={score >= 1 ? theme.sage : theme.rose}
              strokeWidth={18}
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - score)}
              transform="rotate(-90 130 130)"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 560,
              top: 150,
              width: 260,
              height: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ fontSize: 76, fontWeight: 700, color: theme.navy, letterSpacing: "-0.04em", lineHeight: 1 }}>
              {Math.round(score * 100)}
            </div>
            <div style={{ fontSize: 19, fontWeight: 600, color: theme.muted }}>Health score</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 560,
              top: 436,
              width: 260,
              display: "flex",
              justifyContent: "center",
              opacity: Math.min(1, ready * 1.5),
              transform: `scale(${0.6 + 0.4 * ready})`,
            }}
          >
            <Pill bg={theme.sage} color={theme.white} size={22}>
              ✓ Ready to draft
            </Pill>
          </div>
        </Card>
      </Plane>
      <Floater at={94} x={600} y={34} z={150}>
        <FloatCard>
          <Icon name="shield" color={theme.sage} />
          No gaps found
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};

const PAGE = { x: 290, y: 16, w: 500, h: 707 };
const CLAUSES = [
  { label: "Declaration", icon: "doc", from: [10, 70] },
  { label: "Family", icon: "user", from: [800, 30] },
  { label: "Assets & shares", icon: "home", from: [-20, 330] },
  { label: "Executor", icon: "shield", from: [850, 300] },
  { label: "Guardian", icon: "heart", from: [30, 590] },
  { label: "Witnesses", icon: "pen", from: [800, 580] },
];
const LINES = [100, 92, 64];

// The Will assembles: each clause flies into the page and becomes text. "Draft ready" lands on the beat.
export const WillDraft: React.FC = () => {
  const { frame, ease, pop, ramp } = useAnim();
  const stamp = pop(90, 10);
  return (
    <StepLayout
      text={{
        kicker: "DRAFTED FOR YOU",
        lines: [[{ t: "Your Will" }], [{ t: "writes itself", c: theme.rose }]],
        sub: "Your answers become a complete Will, clause by clause.",
      }}
    >
      <Plane>
        <Card style={{ left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, borderRadius: 14 }}>
          <div
            style={{
              position: "absolute",
              top: 46,
              width: "100%",
              textAlign: "center",
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: "0.09em",
              color: theme.navy,
            }}
          >
            LAST WILL AND TESTAMENT
          </div>
          <div
            style={{
              position: "absolute",
              top: 78,
              width: "100%",
              textAlign: "center",
              fontSize: 17,
              fontWeight: 500,
              color: theme.muted,
            }}
          >
            of Rajesh Sharma, New Delhi
          </div>
          <div style={{ position: "absolute", left: 50, top: 118, width: 400, height: 2, background: "#ECE6DA" }} />
          {CLAUSES.map((c, i) => {
            const land = 16 + i * 12;
            const p = ease(land - 2, 12);
            return (
              <div key={c.label} style={{ position: "absolute", left: 50, top: 142 + i * 90, width: 400 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: theme.rose,
                    opacity: p,
                    marginBottom: 10,
                  }}
                >
                  {i + 1}. {c.label.toUpperCase()}
                </div>
                {LINES.map((w, k) => (
                  <div
                    key={k}
                    style={{
                      width: `${w}%`,
                      height: 9,
                      borderRadius: 5,
                      background: "#E4DED3",
                      marginBottom: 10,
                      transformOrigin: "0 50%",
                      transform: `scaleX(${ease(land + k * 3, 12)})`,
                    }}
                  />
                ))}
              </div>
            );
          })}
        </Card>
      </Plane>

      {/* clause chips fly from around the page into their slot */}
      {CLAUSES.map((c, i) => {
        const land = 16 + i * 12;
        const appear = pop(2 + i * 2, 12);
        const t = ramp(land - 14, land);
        const gone = interpolate(frame, [land - 3, land + 3], [1, 0], clamp);
        const dx = (PAGE.x + 44 - c.from[0]) * t;
        const dy = (PAGE.y + 128 + i * 90 - c.from[1]) * t + Math.sin(frame / 18 + i) * 6 * (1 - t);
        return (
          <Plane
            key={c.label}
            z={170 * (1 - t) + 8}
            at={{ x: c.from[0], y: c.from[1] }}
            shift={{ x: dx, y: dy }}
            opacity={Math.min(1, appear * 1.5) * gone}
          >
            <div style={{ transform: `scale(${0.6 + 0.4 * appear - 0.15 * t})`, transformOrigin: "0 0" }}>
              <FloatCard style={{ padding: "12px 20px", fontSize: 21 }}>
                <Icon name={c.icon} size={24} color={theme.rose} />
                {c.label}
              </FloatCard>
            </div>
          </Plane>
        );
      })}

      <Plane z={50} at={{ x: PAGE.x + 300, y: PAGE.y + 590 }} opacity={Math.min(1, stamp * 2)}>
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 12,
            border: `4px solid ${theme.rose}`,
            color: theme.rose,
            background: "rgba(255,255,255,0.9)",
            fontFamily: theme.font,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.08em",
            transform: `rotate(-9deg) scale(${2.2 - 1.2 * stamp})`,
          }}
        >
          DRAFT READY
        </div>
      </Plane>
    </StepLayout>
  );
};

// Plan names, prices and inclusions mirror src/lib/plans.ts and Step13PlanSelect in the website.
const PLANS = [
  {
    kicker: "ESSENTIAL",
    name: "Auto Verified",
    price: "₹2,490",
    feats: ["Full legal Will (PDF)", "Signing & witness guide", "Succession Act compliant"],
  },
  {
    kicker: "ADVOCATE REVIEW",
    name: "Lawyer Verified",
    price: "₹4,990",
    feats: ["Everything in Auto Verified", "Line-by-line review by a High Court advocate"],
  },
  {
    kicker: "TALK IT THROUGH",
    name: "Connect to Lawyer",
    price: "₹9,990",
    feats: ["Everything in Lawyer Verified", "An advocate connects with you on call"],
  },
];

// Plan Selection: three plan cards, the middle one is picked.
export const Plans: React.FC = () => {
  const { frame, pop, ease } = useAnim();
  const lift = ease(52, 14);
  return (
    <StepLayout
      flat
      text={{
        kicker: "CHOOSE A PLAN",
        lines: [[{ t: "Pick how it's" }], [{ t: "verified", c: theme.rose }]],
        sub: "Go with the automatic check, or have an advocate review every line.",
      }}
    >
      {PLANS.map((p, i) => {
        const on = i === 1 && frame >= 52;
        const inP = pop(6 + i * 5, 14);
        return (
          <Plane
            key={p.name}
            z={i === 1 ? lift * 90 : -lift * 40}
            shift={{ x: 0, y: (1 - inP) * 60 }}
            opacity={Math.min(1, inP * 1.4)}
          >
            <Card
              style={{
                left: 6 + i * 362,
                top: 120,
                width: 340,
                height: 500,
                boxSizing: "border-box",
                padding: "34px 30px",
                border: `3px solid ${on ? theme.rose : "rgba(23,34,40,0.06)"}`,
                opacity: i !== 1 ? 1 - lift * 0.25 : 1,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "0.12em", color: theme.rose }}>{p.kicker}</div>
              <div style={{ fontSize: 31, fontWeight: 700, color: theme.navy, letterSpacing: "-0.02em", marginTop: 8 }}>
                {p.name}
              </div>
              <div style={{ fontSize: 56, fontWeight: 700, color: theme.navy, letterSpacing: "-0.04em", marginTop: 14 }}>
                {p.price}
              </div>
              <div style={{ height: 2, background: "#ECE6DA", margin: "22px 0" }} />
              {p.feats.map((f) => (
                <div
                  key={f}
                  style={{
                    display: "flex",
                    gap: 12,
                    fontSize: 21,
                    lineHeight: 1.3,
                    fontWeight: 500,
                    color: theme.slate,
                    marginBottom: 16,
                  }}
                >
                  <Icon name="check" size={24} color={theme.sage} stroke={3} />
                  {f}
                </div>
              ))}
              {on ? (
                <div style={{ position: "absolute", left: 30, bottom: 28, transform: `scale(${pop(52)})`, transformOrigin: "0 100%" }}>
                  <Pill bg={theme.rose} color={theme.white} size={20}>
                    ✓ Selected
                  </Pill>
                </div>
              ) : null}
            </Card>
          </Plane>
        );
      })}
      <Plane z={100}>
        <Pointer
          keys={[
            { f: 10, x: 930, y: 680 },
            { f: 52, x: 540, y: 520, click: true },
            { f: 84, x: 640, y: 690 },
          ]}
        />
      </Plane>
    </StepLayout>
  );
};

const SIGN_PAGE = { x: 300, y: 30, w: 480, h: 670 };
const SIGNS = [
  {
    role: "TESTATOR",
    name: "Rajesh Sharma",
    from: 40,
    to: 56,
    d: "M10 50 C30 10 45 10 50 40 C55 65 70 20 85 30 C100 40 95 55 115 35 C130 20 140 45 160 38 C185 30 200 50 240 28 C255 20 270 30 285 24",
  },
  {
    role: "WITNESS 1",
    name: "Amit Verma",
    from: 58,
    to: 72,
    d: "M12 44 C25 15 40 60 55 35 C65 18 80 58 98 36 C112 20 122 52 140 40 C165 24 190 46 215 34 L270 30",
  },
  {
    role: "WITNESS 2",
    name: "Neha Gupta",
    from: 74,
    to: 88,
    d: "M8 40 C20 55 30 10 48 36 C60 54 75 14 92 40 C105 58 125 22 150 38 C170 50 200 26 232 40 C250 46 262 34 280 38",
  },
];

// Download, print, and sign with two witnesses. "Signed & witnessed" lands on the beat.
export const Sign: React.FC = () => {
  const { frame, pop, ramp } = useAnim();
  const downloaded = frame >= 18;
  const stamp = pop(90, 10);
  return (
    <StepLayout
      text={{
        kicker: "LAST STEP",
        lines: [[{ t: "Print, " }, { t: "sign", c: theme.rose }, { t: "," }], [{ t: "and it's done" }]],
        sub: "Download the PDF, print it, and sign in front of two witnesses.",
      }}
    >
      <Plane>
        <Card style={{ left: SIGN_PAGE.x, top: SIGN_PAGE.y, width: SIGN_PAGE.w, height: SIGN_PAGE.h, borderRadius: 14 }}>
          <div
            style={{
              position: "absolute",
              top: 44,
              width: "100%",
              textAlign: "center",
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: "0.09em",
              color: theme.navy,
            }}
          >
            IN WITNESS WHEREOF
          </div>
          {[100, 88, 60].map((w, k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 44,
                top: 92 + k * 19,
                width: (392 * w) / 100,
                height: 9,
                borderRadius: 5,
                background: "#E4DED3",
              }}
            />
          ))}
          {SIGNS.map((s, i) => (
            <div key={s.role} style={{ position: "absolute", left: 44, top: 176 + i * 156, width: 392 }}>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "0.1em", color: theme.muted }}>{s.role}</div>
              <svg width={300} height={70} viewBox="0 0 300 70" style={{ display: "block", marginTop: 4 }}>
                <path
                  d={s.d}
                  fill="none"
                  stroke={i === 0 ? theme.navy : theme.slate}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - ramp(s.from, s.to, Easing.inOut(Easing.quad))}
                />
              </svg>
              <div style={{ height: 2, background: theme.navy, opacity: 0.35 }} />
              <div style={{ fontSize: 18, fontWeight: 600, color: theme.slate, marginTop: 8 }}>{s.name}</div>
            </div>
          ))}
        </Card>
      </Plane>

      <Floater at={4} x={-10} y={120} z={150}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "18px 28px",
            borderRadius: 20,
            background: downloaded ? theme.sage : theme.navy,
            color: theme.white,
            fontFamily: theme.font,
            fontSize: 24,
            fontWeight: 700,
            boxShadow: "0 24px 44px -12px rgba(23,34,40,0.45)",
            whiteSpace: "nowrap",
          }}
        >
          <Icon name={downloaded ? "check" : "download"} color={theme.white} stroke={2.6} />
          {downloaded ? "Will.pdf saved" : "Download PDF"}
        </div>
      </Floater>
      <Plane z={160}>
        <Pointer
          keys={[
            { f: 6, x: 240, y: 330 },
            { f: 18, x: 150, y: 160, click: true },
            { f: 34, x: 250, y: 420 },
          ]}
        />
      </Plane>
      <Floater at={26} x={0} y={236} z={120} phase={2}>
        <FloatCard>
          <Icon name="print" color={theme.rose} />
          Print on plain paper
        </FloatCard>
      </Floater>
      <Floater at={56} x={770} y={250} z={140} phase={1}>
        <FloatCard>
          <Icon name="user" color={theme.rose} />2 witnesses present
        </FloatCard>
      </Floater>

      <Plane z={50} at={{ x: SIGN_PAGE.x + 190, y: SIGN_PAGE.y + 596 }} opacity={Math.min(1, stamp * 2)}>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 12,
            border: `4px solid ${theme.sage}`,
            color: theme.sage,
            background: "rgba(255,255,255,0.92)",
            fontFamily: theme.font,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.08em",
            whiteSpace: "nowrap",
            transform: `rotate(-7deg) scale(${2.2 - 1.2 * stamp})`,
          }}
        >
          SIGNED & WITNESSED
        </div>
      </Plane>
    </StepLayout>
  );
};
