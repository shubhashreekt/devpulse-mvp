import { useState } from "react";

// ── REAL DATA FROM WORKBOOK ──────────────────────────────────────────────────
const developers = [
  { id: "DEV-001", name: "Ava Chen",     level: "SDE2", team: "Payments API",  service: "backend",  manager: "Rina Kapoor"  },
  { id: "DEV-002", name: "Noah Patel",   level: "SDE1", team: "Payments API",  service: "backend",  manager: "Rina Kapoor"  },
  { id: "DEV-006", name: "Ishan Mehta",  level: "SDE3", team: "Payments API",  service: "backend",  manager: "Rina Kapoor"  },
  { id: "DEV-003", name: "Mia Lopez",    level: "SDE1", team: "Checkout Web",  service: "frontend", manager: "Samir Gupta"  },
  { id: "DEV-004", name: "Lucas Reed",   level: "SDE2", team: "Checkout Web",  service: "frontend", manager: "Samir Gupta"  },
  { id: "DEV-008", name: "Zara Khan",    level: "SDE1", team: "Checkout Web",  service: "frontend", manager: "Samir Gupta"  },
  { id: "DEV-005", name: "Emma Roy",     level: "SDE1", team: "Mobile Growth", service: "mobile",   manager: "Priya Nair"   },
  { id: "DEV-007", name: "Owen Brooks",  level: "SDE2", team: "Mobile Growth", service: "mobile",   manager: "Priya Nair"   },
];

// Calculated from Metric_Examples sheet in workbook
const metricsData = {
  "DEV-001": {
    "2026-03": { cycleTime: 3.95, leadTime: 2.40, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
    "2026-04": { cycleTime: 3.90, leadTime: 3.35, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
  },
  "DEV-002": {
    "2026-03": { cycleTime: 5.90, leadTime: 4.30, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
    "2026-04": { cycleTime: 5.40, leadTime: 3.75, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
  },
  "DEV-006": {
    "2026-03": { cycleTime: 3.75, leadTime: 2.35, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
    "2026-04": { cycleTime: 3.70, leadTime: 2.35, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
  },
  "DEV-003": {
    "2026-03": { cycleTime: 4.05, leadTime: 3.85, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
    "2026-04": { cycleTime: 3.05, leadTime: 3.55, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
  },
  "DEV-004": {
    "2026-03": { cycleTime: 3.85, leadTime: 2.10, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
    "2026-04": { cycleTime: 3.55, leadTime: 2.90, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
  },
  "DEV-008": {
    "2026-03": { cycleTime: 3.80, leadTime: 3.15, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
    "2026-04": { cycleTime: 3.85, leadTime: 3.40, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
  },
  "DEV-005": {
    "2026-03": { cycleTime: 5.95, leadTime: 4.95, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
    "2026-04": { cycleTime: 6.50, leadTime: 4.70, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Needs review",   issuesDone: 2, escapedBugs: 0 },
  },
  "DEV-007": {
    "2026-03": { cycleTime: 4.55, leadTime: 4.30, prThroughput: 2, deployFreq: 2, bugRate: 0.50, pattern: "Quality watch",  issuesDone: 2, escapedBugs: 1 },
    "2026-04": { cycleTime: 4.80, leadTime: 3.65, prThroughput: 2, deployFreq: 2, bugRate: 0.00, pattern: "Healthy flow",   issuesDone: 2, escapedBugs: 0 },
  },
};

// ── METRIC DEFINITIONS ───────────────────────────────────────────────────────
const metricDefs = {
  cycleTime:     { label: "Cycle Time",         unit: "days", icon: "🔄", target: "< 4 days",  good: v => v < 4,    warn: v => v < 6    },
  leadTime:      { label: "Lead Time",          unit: "days", icon: "⏱",  target: "< 3 days",  good: v => v < 3,    warn: v => v < 5    },
  prThroughput:  { label: "PR Throughput",      unit: "/mo",  icon: "📬", target: "> 3 / mo",  good: v => v >= 3,   warn: v => v >= 2   },
  deployFreq:    { label: "Deploy Frequency",   unit: "/mo",  icon: "🚀", target: "> 3 / mo",  good: v => v >= 3,   warn: v => v >= 2   },
  bugRate:       { label: "Bug Rate",           unit: "%",    icon: "🐛", target: "0%",         good: v => v === 0,  warn: v => v < 0.3  },
};

function getStatus(key, val) {
  const d = metricDefs[key];
  if (d.good(val)) return "good";
  if (d.warn(val)) return "warn";
  return "bad";
}

function formatVal(key, val) {
  if (key === "bugRate") return (val * 100).toFixed(0) + "%";
  return val.toFixed(2) + " " + metricDefs[key].unit;
}

// ── INTERPRETATION ENGINE ────────────────────────────────────────────────────
function interpret(devId, month, metrics) {
  const prev = month === "2026-04"
    ? metricsData[devId]?.["2026-03"]
    : null;

  const story = [];
  const steps = [];

  // Pattern-based story
  if (metrics.pattern === "Healthy flow") {
    story.push("Metrics are in a healthy range this month. Code is moving through review and reaching production at a good pace.");
  } else if (metrics.pattern === "Quality watch") {
    story.push(`${metrics.escapedBugs} escaped bug(s) found in production this month. Speed looks fine but quality needs attention.`);
  } else if (metrics.pattern === "Needs review") {
    story.push("Cycle time and lead time are both elevated. Work may be sitting in review or facing deployment delays.");
  }

  // Lead time analysis
  if (getStatus("leadTime", metrics.leadTime) !== "good") {
    story.push(`Lead time of ${metrics.leadTime.toFixed(2)} days suggests PRs are spending time waiting — either in review queue or in the deployment pipeline.`);
    steps.push("Break PRs into smaller units (< 400 lines) to reduce review wait time and speed up the path to production.");
  }

  // Cycle time analysis
  if (getStatus("cycleTime", metrics.cycleTime) !== "good") {
    story.push(`Cycle time of ${metrics.cycleTime.toFixed(2)} days means tickets are taking longer once work starts. This could be scope, blockers, or context switching.`);
    steps.push("Split large tickets into smaller sub-tasks so each unit moves faster from In Progress to Done.");
  }

  // Bug rate analysis
  if (metrics.bugRate > 0) {
    story.push(`Bug rate is ${(metrics.bugRate * 100).toFixed(0)}% this month — meaning bugs reached production. This is a signal to review test coverage before the next release.`);
    steps.push("Add test coverage for the areas where bugs escaped. Review pre-merge checklists with the team.");
  }

  // Trend from previous month
  if (prev) {
    if (metrics.cycleTime > prev.cycleTime + 0.5)
      story.push(`Cycle time increased from ${prev.cycleTime.toFixed(2)} to ${metrics.cycleTime.toFixed(2)} days compared to last month.`);
    if (metrics.cycleTime < prev.cycleTime - 0.5)
      story.push(`Cycle time improved from ${prev.cycleTime.toFixed(2)} to ${metrics.cycleTime.toFixed(2)} days — good improvement over last month.`);
  }

  if (steps.length === 0)
    steps.push("Keep the current pace. Share workflow tips with teammates — your metrics are a good reference point.");

  return { story, steps: steps.slice(0, 2) };
}

// ── COLORS ───────────────────────────────────────────────────────────────────
const C = { good: "#4ade80", warn: "#fbbf24", bad: "#f87171", bg: "#030712", card: "#0d1117", border: "#161b22", muted: "#8b949e", accent: "#58a6ff", text: "#e6edf3" };
const patternColor = { "Healthy flow": "#4ade80", "Quality watch": "#fbbf24", "Needs review": "#f87171" };

// ── METRIC CARD ───────────────────────────────────────────────────────────────
function MetricCard({ k, val }) {
  const def    = metricDefs[k];
  const status = getStatus(k, val);
  const color  = C[status];
  return (
    <div style={{ background: C.card, border: `1px solid ${color}28`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 18 }}>{def.icon}</span>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color, background: color + "18", padding: "2px 8px", borderRadius: 99, textTransform: "uppercase" }}>{status}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 2 }}>{formatVal(k, val)}</div>
      <div style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{def.label}</div>
      <div style={{ fontSize: 10, color: "#484f58", marginTop: 4 }}>Target {def.target}</div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [devId, setDevId]   = useState("DEV-002");
  const [month, setMonth]   = useState("2026-04");
  const [tab, setTab]       = useState("metrics");

  const dev     = developers.find(d => d.id === devId);
  const metrics = metricsData[devId]?.[month];
  const { story, steps } = metrics ? interpret(devId, month, metrics) : { story: [], steps: [] };

  const tabs = [
    { key: "metrics",  label: "📊 Metrics"    },
    { key: "story",    label: "💡 Insight"    },
    { key: "steps",    label: "🎯 Next Steps" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'JetBrains Mono', 'Courier New', monospace", fontSize: 13 }}>

      {/* Header */}
      <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.accent }}>DevPulse</span>
          <span style={{ fontSize: 10, color: C.muted, marginLeft: 10 }}>Developer Productivity MVP</span>
        </div>
        <span style={{ fontSize: 10, color: C.muted, background: C.border, padding: "3px 10px", borderRadius: 6 }}>
          Data: Workbook v3
        </span>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "20px 14px" }}>

        {/* Selectors */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 10, color: C.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Developer</div>
            <select value={devId} onChange={e => setDevId(e.target.value)} style={{
              width: "100%", background: C.card, border: `1px solid ${C.border}`,
              color: C.text, padding: "8px 12px", borderRadius: 8, fontSize: 12,
              fontFamily: "inherit", cursor: "pointer",
            }}>
              {developers.map(d => (
                <option key={d.id} value={d.id}>{d.name} — {d.team} ({d.level})</option>
              ))}
            </select>
          </div>
          <div style={{ minWidth: 140 }}>
            <div style={{ fontSize: 10, color: C.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Month</div>
            <select value={month} onChange={e => setMonth(e.target.value)} style={{
              width: "100%", background: C.card, border: `1px solid ${C.border}`,
              color: C.text, padding: "8px 12px", borderRadius: 8, fontSize: 12,
              fontFamily: "inherit", cursor: "pointer",
            }}>
              <option value="2026-03">March 2026</option>
              <option value="2026-04">April 2026</option>
            </select>
          </div>
        </div>

        {/* Profile */}
        {metrics && (
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 20px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{dev.name}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>
                {dev.level} · {dev.team} · {dev.service} · Manager: {dev.manager}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Pattern</div>
              <div style={{
                fontSize: 13, fontWeight: 700,
                color: patternColor[metrics.pattern] || C.muted,
                background: (patternColor[metrics.pattern] || C.muted) + "18",
                padding: "4px 14px", borderRadius: 99,
                border: `1px solid ${(patternColor[metrics.pattern] || C.muted)}44`,
              }}>
                {metrics.pattern}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4, marginBottom: 18 }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              flex: 1, background: tab === t.key ? C.accent : "transparent",
              border: "none", borderRadius: 7, padding: "7px 0",
              color: tab === t.key ? "#fff" : C.muted,
              fontSize: 12, fontWeight: 600, fontFamily: "inherit", cursor: "pointer",
              transition: "all 0.15s",
            }}>{t.label}</button>
          ))}
        </div>

        {/* Tab: Metrics */}
        {tab === "metrics" && metrics && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: 10, marginBottom: 14 }}>
              {Object.keys(metricDefs).map(k => (
                <MetricCard key={k} k={k} val={metrics[k]} />
              ))}
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 16px", fontSize: 11, color: C.muted, lineHeight: 1.8 }}>
              <span style={{ color: C.accent, fontWeight: 700 }}>Source: </span>
              Lead Time & Deploy Frequency from Fact_CI_Deployments · Cycle Time from Fact_Jira_Issues · Bug Rate from Fact_Bug_Reports ÷ issues done · PR Throughput from Fact_Pull_Requests
            </div>
          </div>
        )}

        {/* Tab: Story / Insight */}
        {tab === "story" && metrics && (
          <div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>
                What the data is saying
              </div>
              {story.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: i < story.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  <span style={{ color: C.accent, flexShrink: 0 }}>→</span>
                  <span style={{ color: "#cdd9e5", lineHeight: 1.7 }}>{s}</span>
                </div>
              ))}
            </div>
            <div style={{ background: C.card, border: `1px solid #fbbf2422`, borderRadius: 10, padding: "12px 16px", fontSize: 11, color: C.muted, lineHeight: 1.8 }}>
              <span style={{ color: "#fbbf24", fontWeight: 700 }}>Important: </span>
              Metrics are one signal, not the full picture. Always combine with sprint context, team size, and 1:1 conversations before drawing conclusions.
            </div>
          </div>
        )}

        {/* Tab: Next Steps */}
        {tab === "steps" && metrics && (
          <div>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 14 }}>
              Suggested actions for <span style={{ color: C.accent }}>{dev.name}</span> based on {month} data:
            </div>
            {steps.map((s, i) => (
              <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 10, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div style={{ lineHeight: 1.7, color: "#cdd9e5" }}>{s}</div>
              </div>
            ))}
            <div style={{ background: C.card, border: `1px solid ${C.accent}22`, borderRadius: 10, padding: "12px 16px", marginTop: 4, fontSize: 11, color: C.muted, lineHeight: 1.8 }}>
              <span style={{ color: C.accent, fontWeight: 700 }}>Reminder: </span>
              These are suggestions based on data patterns. Discuss with your team lead before changing your workflow.
            </div>
          </div>
        )}

        {/* No data state */}
        {!metrics && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: C.muted }}>
            No data available for this developer and month combination.
          </div>
        )}

      </div>
    </div>
  );
}
