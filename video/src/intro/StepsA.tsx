import React from "react";
import { interpolate } from "remotion";
import { theme } from "../theme";
import {
  Avatar,
  Card,
  CardTitle,
  clamp,
  Field,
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

// The sample family used throughout the walkthrough.
export const PEOPLE = {
  sunita: { name: "Sunita Sharma", rel: "Spouse", color: theme.rose },
  ananya: { name: "Ananya Sharma", rel: "Daughter · 24", color: "#D9A441" },
  arjun: { name: "Arjun Sharma", rel: "Son · 12", color: theme.sage },
  vikram: { name: "Vikram Sharma", rel: "Brother", color: theme.slate },
  meera: { name: "Meera Kapoor", rel: "Maternal aunt", color: "#B07A5A" },
};

// Step 1 — About You: the testator types their basic details.
export const AboutYou: React.FC = () => {
  const { frame } = useAnim();
  const married = frame >= 94;
  return (
    <StepLayout
      text={{
        kicker: "STEP 1",
        lines: [[{ t: "Tell us" }], [{ t: "about " }, { t: "you", c: theme.rose }]],
        sub: "Your name, age and address. Plain questions, no legal jargon.",
      }}
    >
      <Plane>
        <Card style={{ left: 130, top: 110, width: 820, height: 510 }}>
          <CardTitle>About You</CardTitle>
          <Field label="Full legal name" value="Rajesh Sharma" from={16} to={44} style={{ left: 48, top: 112, width: 724 }} />
          <Field label="Date of birth" value="14 / 08 / 1978" from={50} to={64} style={{ left: 48, top: 236, width: 350 }} />
          <Field label="City" value="New Delhi" from={70} to={84} style={{ left: 422, top: 236, width: 350 }} />
          <div style={{ position: "absolute", left: 48, top: 362, fontSize: 19, fontWeight: 600, color: theme.slate }}>
            Marital status
          </div>
          <div
            style={{
              position: "absolute",
              left: 48,
              top: 397,
              width: 724,
              height: 64,
              borderRadius: 16,
              background: theme.cream,
              border: "2px solid #ECE6DA",
              display: "flex",
              padding: 5,
              boxSizing: "border-box",
            }}
          >
            {["Single", "Married", "Widowed"].map((s) => {
              const on = s === "Married" && married;
              return (
                <div
                  key={s}
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                    fontWeight: 700,
                    color: on ? theme.white : theme.slate,
                    background: on ? theme.rose : "transparent",
                    boxShadow: on ? "0 8px 18px rgba(198,83,120,0.35)" : "none",
                  }}
                >
                  {s}
                </div>
              );
            })}
          </div>
          <Pointer
            keys={[
              { f: 4, x: 640, y: 470 },
              { f: 14, x: 300, y: 180, click: true },
              { f: 48, x: 160, y: 304, click: true },
              { f: 68, x: 540, y: 304, click: true },
              { f: 94, x: 410, y: 430, click: true },
            ]}
          />
        </Card>
      </Plane>
      <Floater at={22} x={690} y={52} z={140}>
        <FloatCard>
          <Icon name="lock" color={theme.rose} />
          256-bit encrypted
        </FloatCard>
      </Floater>
      <Floater at={98} x={36} y={596} z={110} phase={2}>
        <FloatCard>
          <Tick at={100} size={30} />
          Saved automatically
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};

const RELATIONS = ["Spouse", "Son", "Daughter", "Father", "Mother"];
const MEMBERS = [
  { ...PEOPLE.sunita, chip: "Spouse", at: 22, x: 148, tag: "Legal heir" },
  { ...PEOPLE.ananya, chip: "Daughter", at: 46, x: 430, tag: "Legal heir" },
  { ...PEOPLE.arjun, chip: "Son", at: 70, x: 712, tag: "Minor" },
];

// Step 2 — My Family: relations are picked and a family tree builds.
export const Family: React.FC = () => {
  const { frame, pop, ramp } = useAnim();
  return (
    <StepLayout
      text={{
        kicker: "STEP 2",
        lines: [[{ t: "Add your" }], [{ t: "family", c: theme.rose }]],
        sub: "Spouse, children, parents. We work out who your legal heirs are.",
      }}
    >
      <Plane>
        <Card style={{ left: 110, top: 70, width: 860, height: 620 }}>
          <CardTitle>My Family</CardTitle>
          {RELATIONS.map((r, i) => {
            const m = MEMBERS.find((x) => x.chip === r);
            const on = m !== undefined && frame >= m.at;
            return (
              <div
                key={r}
                style={{
                  position: "absolute",
                  left: 48 + i * 156,
                  top: 126,
                  width: 140,
                  height: 58,
                  borderRadius: 29,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 700,
                  color: on ? theme.white : theme.slate,
                  background: on ? theme.rose : theme.cream,
                  border: `2px solid ${on ? theme.rose : "#ECE6DA"}`,
                }}
              >
                {on ? "✓ " : "+ "}
                {r}
              </div>
            );
          })}

          <svg width={860} height={620} style={{ position: "absolute", left: 0, top: 0 }}>
            {MEMBERS.map((m) => (
              <path
                key={m.name}
                d={`M430 284 C430 318 ${m.x} 304 ${m.x} 340`}
                fill="none"
                stroke={theme.roseLight}
                strokeWidth={3}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - ramp(m.at, m.at + 10)}
              />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 0, top: 232, width: 860, display: "flex", justifyContent: "center" }}>
            <Pill bg={theme.navy} color={theme.white} size={21} style={{ padding: "12px 24px" }}>
              Rajesh (You)
            </Pill>
          </div>

          {MEMBERS.map((m) => {
            const p = pop(m.at + 3);
            return (
              <div
                key={m.name}
                style={{
                  position: "absolute",
                  left: m.x - 118,
                  top: 340,
                  width: 236,
                  height: 226,
                  borderRadius: 24,
                  background: theme.cream,
                  border: "2px solid #ECE6DA",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: Math.min(1, p * 1.5),
                  transform: `scale(${0.7 + 0.3 * p}) translateY(${(1 - p) * 24}px)`,
                }}
              >
                <Avatar name={m.name} color={m.color} size={68} />
                <div style={{ fontSize: 23, fontWeight: 700, color: theme.navy, marginTop: 6 }}>{m.name}</div>
                <div style={{ fontSize: 19, fontWeight: 500, color: theme.muted }}>{m.rel}</div>
                <Pill
                  size={16}
                  bg={m.tag === "Minor" ? "#E4EDEA" : theme.rosePale}
                  color={m.tag === "Minor" ? theme.sage : theme.roseDeep}
                  style={{ marginTop: 4 }}
                >
                  {m.tag}
                </Pill>
              </div>
            );
          })}
          <Pointer
            keys={[
              { f: 6, x: 620, y: 420 },
              { f: 22, x: 118, y: 156, click: true },
              { f: 46, x: 430, y: 156, click: true },
              { f: 70, x: 274, y: 156, click: true },
              { f: 86, x: 380, y: 250 },
            ]}
          />
        </Card>
      </Plane>
      <Floater at={90} x={610} y={14} z={150}>
        <FloatCard>
          <Tick at={92} size={30} />3 legal heirs identified
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};

const TILES = [
  { label: "Real Estate", icon: "home", at: 20, col: 0, row: 0 },
  { label: "Bank & FDs", icon: "bank", at: 42, col: 1, row: 0 },
  { label: "Mutual Funds", icon: "chart", at: 62, col: 0, row: 1 },
  { label: "Jewellery", icon: "gem", at: 82, col: 1, row: 1 },
  { label: "Insurance", icon: "shield", at: 9999, col: 0, row: 2 },
  { label: "Vehicles", icon: "car", at: 9999, col: 1, row: 2 },
];
const ASSETS = [
  { name: "Flat, New Delhi", type: "Real estate", value: "₹1.20 Cr", icon: "home", at: 20 },
  { name: "Fixed deposit", type: "Bank", value: "₹25 L", icon: "bank", at: 42 },
  { name: "Mutual funds", type: "Investments", value: "₹18 L", icon: "chart", at: 62 },
  { name: "Gold jewellery", type: "Jewellery", value: "₹12 L", icon: "gem", at: 82 },
];

// Step 3 — Assets Register: asset types are picked and the estate total adds up.
export const Assets: React.FC = () => {
  const { frame, ease } = useAnim();
  // Running total in crore: 1.20 → 1.45 → 1.63 → 1.75.
  const total = interpolate(frame, [22, 34, 44, 54, 64, 74, 84, 94], [0, 1.2, 1.2, 1.45, 1.45, 1.63, 1.63, 1.75], clamp);
  return (
    <StepLayout
      text={{
        kicker: "STEP 3",
        lines: [[{ t: "List what" }], [{ t: "you " }, { t: "own", c: theme.rose }]],
        sub: "Property, bank accounts, investments, gold. All in one register.",
      }}
    >
      <Plane>
        <Card style={{ left: 50, top: 60, width: 980, height: 600 }}>
          <CardTitle>Assets Register</CardTitle>
          {TILES.map((t) => {
            const on = frame >= t.at;
            return (
              <div
                key={t.label}
                style={{
                  position: "absolute",
                  left: 48 + t.col * 216,
                  top: 128 + t.row * 134,
                  width: 200,
                  height: 118,
                  borderRadius: 22,
                  boxSizing: "border-box",
                  padding: "16px 18px",
                  background: on ? "#FDF1F5" : theme.cream,
                  border: `2px solid ${on ? theme.rose : "#ECE6DA"}`,
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    background: on ? theme.rose : theme.white,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name={t.icon} size={26} color={on ? theme.white : theme.slate} />
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: theme.navy, marginTop: 10 }}>{t.label}</div>
                {on ? (
                  <div style={{ position: "absolute", right: 12, top: 12 }}>
                    <Tick at={t.at} size={26} color={theme.rose} />
                  </div>
                ) : null}
              </div>
            );
          })}

          {ASSETS.map((a, i) => {
            const p = ease(a.at + 2, 14);
            return (
              <div
                key={a.name}
                style={{
                  position: "absolute",
                  left: 500 + (1 - p) * 50,
                  top: 128 + i * 96,
                  width: 432,
                  height: 82,
                  borderRadius: 20,
                  boxSizing: "border-box",
                  padding: "0 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: theme.white,
                  border: "2px solid #ECE6DA",
                  boxShadow: "0 10px 24px rgba(23,34,40,0.06)",
                  opacity: p,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: theme.rosePale,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name={a.icon} size={26} color={theme.roseDeep} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 23, fontWeight: 700, color: theme.navy }}>{a.name}</div>
                  <div style={{ fontSize: 17, fontWeight: 500, color: theme.muted }}>{a.type}</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: theme.navy }}>{a.value}</div>
              </div>
            );
          })}
          <Pointer
            keys={[
              { f: 6, x: 620, y: 500 },
              { f: 20, x: 148, y: 190, click: true },
              { f: 42, x: 364, y: 190, click: true },
              { f: 62, x: 148, y: 324, click: true },
              { f: 82, x: 364, y: 324, click: true },
              { f: 98, x: 430, y: 470 },
            ]}
          />
        </Card>
      </Plane>
      <Floater at={24} x={700} y={590} z={150} phase={1}>
        <FloatCard style={{ flexDirection: "column", alignItems: "flex-start", gap: 0, padding: "18px 30px" }}>
          <div style={{ fontSize: 19, fontWeight: 600, color: theme.muted }}>Total estate</div>
          <div
            style={{
              fontSize: 46,
              fontWeight: 700,
              color: theme.rose,
              letterSpacing: "-0.03em",
            }}
          >
            ₹{total.toFixed(2)} Cr
          </div>
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};
