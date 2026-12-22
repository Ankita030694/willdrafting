import React from "react";
import { theme } from "../theme";
import {
  Avatar,
  Card,
  CardTitle,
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
import { PEOPLE } from "./StepsA";

const HEIRS = [PEOPLE.sunita, PEOPLE.ananya, PEOPLE.arjun];
const SHARE_COLORS = [theme.rose, "#D9A441", theme.sage];
const TRACK = { x: 330, w: 290 };

// Step 4 — Allocations: one asset is split between the heirs by percentage.
export const Shares: React.FC = () => {
  const { ramp, pop } = useAnim();
  const t = ramp(30, 58);
  const pct = [33.4 + 16.6 * t, 33.3 - 8.3 * t, 33.3 - 8.3 * t];
  const done = pop(62);
  return (
    <StepLayout
      text={{
        kicker: "STEP 4",
        lines: [[{ t: "Decide who" }], [{ t: "gets " }, { t: "what", c: theme.rose }]],
        sub: "Split each asset between your loved ones, down to the last percent.",
      }}
    >
      <Plane>
        <Card style={{ left: 110, top: 60, width: 860, height: 640 }}>
          <CardTitle sub="Flat, New Delhi · ₹1.20 Cr">Allocations</CardTitle>
          <div
            style={{
              position: "absolute",
              left: 48,
              top: 138,
              width: 764,
              height: 26,
              borderRadius: 13,
              overflow: "hidden",
              display: "flex",
              gap: 4,
            }}
          >
            {pct.map((p, i) => (
              <div key={i} style={{ width: `${p}%`, background: SHARE_COLORS[i], borderRadius: 6 }} />
            ))}
          </div>

          {HEIRS.map((h, i) => (
            <div
              key={h.name}
              style={{
                position: "absolute",
                left: 48,
                top: 194 + i * 112,
                width: 764,
                height: 96,
                borderRadius: 22,
                background: theme.cream,
                border: "2px solid #ECE6DA",
                boxSizing: "border-box",
              }}
            >
              <div style={{ position: "absolute", left: 16, top: 15 }}>
                <Avatar name={h.name} color={SHARE_COLORS[i]} size={62} />
              </div>
              <div style={{ position: "absolute", left: 94, top: 18 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: theme.navy }}>{h.name.split(" ")[0]}</div>
                <div style={{ fontSize: 18, fontWeight: 500, color: theme.muted }}>{h.rel}</div>
              </div>
              {/* slider */}
              <div
                style={{
                  position: "absolute",
                  left: TRACK.x - 48,
                  top: 43,
                  width: TRACK.w,
                  height: 10,
                  borderRadius: 5,
                  background: "#E6E0D6",
                }}
              >
                <div style={{ width: `${pct[i]}%`, height: "100%", borderRadius: 5, background: SHARE_COLORS[i] }} />
                <div
                  style={{
                    position: "absolute",
                    left: `calc(${pct[i]}% - 15px)`,
                    top: -10,
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    background: theme.white,
                    border: `3px solid ${SHARE_COLORS[i]}`,
                    boxSizing: "border-box",
                    boxShadow: "0 4px 10px rgba(23,34,40,0.18)",
                  }}
                />
              </div>
              <div style={{ position: "absolute", right: 22, top: 14, textAlign: "right" }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: theme.navy, letterSpacing: "-0.02em" }}>
                  {Math.round(pct[i])}%
                </div>
                <div style={{ fontSize: 18, fontWeight: 600, color: theme.muted }}>₹{Math.round(pct[i] * 1.2)} L</div>
              </div>
            </div>
          ))}

          <div
            style={{
              position: "absolute",
              left: 48,
              top: 548,
              opacity: Math.min(1, done * 1.5),
              transform: `scale(${0.7 + 0.3 * done})`,
              transformOrigin: "0 50%",
            }}
          >
            <Pill bg="#E4EDEA" color={theme.sage} size={22} style={{ padding: "10px 20px 10px 10px" }}>
              <Tick at={62} size={32} />
              100% allocated
            </Pill>
          </div>
          <Pointer
            keys={[
              { f: 8, x: 700, y: 560 },
              { f: 28, x: TRACK.x + TRACK.w * 0.334, y: 244, click: true },
              { f: 60, x: TRACK.x + TRACK.w * 0.5, y: 244 },
              { f: 78, x: 520, y: 590 },
            ]}
          />
        </Card>
      </Plane>
      <Floater at={70} x={650} y={8} z={150}>
        <FloatCard>
          <Icon name="chart" color={theme.rose} />4 assets · 3 loved ones
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};

const CANDIDATES = [
  { ...PEOPLE.sunita, at: 26, role: "Primary executor", bg: theme.rose },
  { ...PEOPLE.ananya, at: 9999, role: "", bg: "" },
  { ...PEOPLE.vikram, at: 62, role: "Backup executor", bg: theme.sage },
];

// Step 5 — Executors: a primary and a backup executor are chosen.
export const Executor: React.FC = () => {
  const { frame, pop } = useAnim();
  return (
    <StepLayout
      text={{
        kicker: "STEP 5",
        lines: [[{ t: "Choose your" }], [{ t: "executor", c: theme.rose }]],
        sub: "The person you trust to carry out your Will. Add a backup too.",
      }}
    >
      <Plane>
        <Card style={{ left: 110, top: 90, width: 860, height: 570 }}>
          <CardTitle sub="Who will carry out your Will?">Executors</CardTitle>
          {CANDIDATES.map((c, i) => {
            const on = frame >= c.at;
            const p = pop(c.at);
            return (
              <div
                key={c.name}
                style={{
                  position: "absolute",
                  left: 48,
                  top: 136 + i * 120,
                  width: 764,
                  height: 104,
                  borderRadius: 24,
                  boxSizing: "border-box",
                  padding: "0 22px",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  background: on ? theme.white : theme.cream,
                  border: `2.5px solid ${on ? c.bg : "#ECE6DA"}`,
                  boxShadow: on ? "0 16px 34px rgba(198,83,120,0.18)" : "none",
                  transform: `scale(${1 + 0.02 * Math.sin(Math.min(1, p) * Math.PI)})`,
                }}
              >
                <Avatar name={c.name} color={c.color} size={64} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: theme.navy }}>{c.name}</div>
                  <div style={{ fontSize: 19, fontWeight: 500, color: theme.muted }}>{c.rel}</div>
                </div>
                {on ? (
                  <Pill bg={c.bg} color={theme.white} size={20} style={{ transform: `scale(${p})` }}>
                    ✓ {c.role}
                  </Pill>
                ) : (
                  <Pill bg="transparent" color={theme.slate} size={20} style={{ border: "2px solid #D9D2C5" }}>
                    Select
                  </Pill>
                )}
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: 48,
              top: 506,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 20,
              fontWeight: 500,
              color: theme.muted,
            }}
          >
            <Icon name="shield" size={24} color={theme.muted} />
            Pick someone you trust to carry out your wishes.
          </div>
          <Pointer
            keys={[
              { f: 6, x: 560, y: 500 },
              { f: 26, x: 720, y: 190, click: true },
              { f: 62, x: 720, y: 430, click: true },
              { f: 82, x: 600, y: 520 },
            ]}
          />
        </Card>
      </Plane>
      <Floater at={84} x={630} y={36} z={150}>
        <FloatCard>
          <Tick at={86} size={30} />
          Executor and backup set
        </FloatCard>
      </Floater>
    </StepLayout>
  );
};

const WISHES = [
  { label: "Jewellery & Heirlooms", icon: "gem", at: 48, col: 0, row: 0 },
  { label: "Charitable Donations", icon: "heart", at: 9999, col: 1, row: 0 },
  { label: "Pet Care & Trust", icon: "paw", at: 9999, col: 0, row: 1 },
  { label: "Message to Family", icon: "chat", at: 100, col: 1, row: 1 },
];
const caps: React.CSSProperties = {
  position: "absolute",
  left: 48,
  fontSize: 17,
  fontWeight: 700,
  letterSpacing: "0.1em",
  color: theme.muted,
};

// Step 6 — Guardians and Special Wishes.
export const GuardianWishes: React.FC = () => {
  const { frame, pop, ease } = useAnim();
  const picked = frame >= 22;
  const p = pop(22);
  return (
    <StepLayout
      text={{
        kicker: "STEP 6",
        lines: [[{ t: "Name a " }, { t: "guardian", c: theme.rose }], [{ t: "Add your wishes" }]],
        sub: "Say who cares for children under 18, and add anything personal.",
      }}
    >
      <Plane>
        <Card style={{ left: 110, top: 44, width: 860, height: 670 }}>
          <CardTitle>Guardian & Wishes</CardTitle>
          <div style={{ ...caps, top: 108 }}>GUARDIAN FOR ARJUN (12)</div>
          <div
            style={{
              position: "absolute",
              left: 48,
              top: 140,
              width: 764,
              height: 100,
              borderRadius: 24,
              boxSizing: "border-box",
              padding: "0 22px",
              display: "flex",
              alignItems: "center",
              gap: 18,
              background: picked ? theme.white : theme.cream,
              border: `2.5px solid ${picked ? theme.rose : "#ECE6DA"}`,
              boxShadow: picked ? "0 16px 34px rgba(198,83,120,0.18)" : "none",
            }}
          >
            <Avatar name={PEOPLE.meera.name} color={PEOPLE.meera.color} size={62} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 26, fontWeight: 700, color: theme.navy }}>{PEOPLE.meera.name}</div>
              <div style={{ fontSize: 19, fontWeight: 500, color: theme.muted }}>
                {PEOPLE.meera.rel}
                {picked ? " · Full custody & trust" : ""}
              </div>
            </div>
            {picked ? (
              <Pill bg={theme.rose} color={theme.white} size={20} style={{ transform: `scale(${p})` }}>
                ✓ Guardian
              </Pill>
            ) : (
              <Pill bg="transparent" color={theme.slate} size={20} style={{ border: "2px solid #D9D2C5" }}>
                Select
              </Pill>
            )}
          </div>

          <div style={{ ...caps, top: 270 }}>SPECIAL WISHES</div>
          {WISHES.map((w) => {
            const on = frame >= w.at;
            return (
              <div
                key={w.label}
                style={{
                  position: "absolute",
                  left: 48 + w.col * 390,
                  top: 302 + w.row * 106,
                  width: 374,
                  height: 90,
                  borderRadius: 22,
                  boxSizing: "border-box",
                  padding: "0 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 22,
                  fontWeight: 700,
                  color: theme.navy,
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
                  <Icon name={w.icon} size={26} color={on ? theme.white : theme.slate} />
                </div>
                <span style={{ flex: 1 }}>{w.label}</span>
                {on ? <Tick at={w.at} size={26} color={theme.rose} /> : null}
              </div>
            );
          })}
          <div style={{ opacity: ease(50, 10) }}>
            <Field
              label="Your wish"
              value="Ma's gold bangles go to Ananya"
              from={58}
              to={92}
              style={{ left: 48, top: 522, width: 764 }}
            />
          </div>
          <Pointer
            keys={[
              { f: 6, x: 560, y: 470 },
              { f: 22, x: 720, y: 192, click: true },
              { f: 48, x: 235, y: 350, click: true },
              { f: 64, x: 700, y: 640 },
              { f: 100, x: 625, y: 456, click: true },
            ]}
          />
        </Card>
      </Plane>
    </StepLayout>
  );
};
