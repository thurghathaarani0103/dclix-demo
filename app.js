const $ = (q) => document.querySelector(q),
  KEY = "dclix-crm-v6",
  TODAY = new Date().toLocaleDateString("en-CA"); // local date as YYYY-MM-DD
const STAGES = [
  "Sales Win",
  "Pending Onboarding",
  "Onboarding In Progress",
  "Onboarding Completed",
  "Initial Follow-up",
  "System Adoption",
  "Usage Monitoring",
  "Engagement & Support",
  "Active Clubs",
];
const CHECKS = [
  "Mark deal as Won|Confirm club details|Assign onboarding staff",
  "Club Login Credentials Created|WhatsApp Group Created|Send Training Time Template|Send Student Data Information Message|Send Basic Setup Information Message",
  "Export Student Data|Send Registration Link|Collect Club Social Media Information|Complete All Setup",
  "", // Onboarding Completed has no checklist
  "Contact club after onboarding|Confirm system access & login|Check initial student registration|Identify support or training needs|Agree on next follow-up and action",
  "Encourage active usage|Monitor student registrations|Check app downloads and transactions (FPX/manual)|Follow up if usage is low",
  "Review registration and usage trends|Identify inactive or declining clubs|Monitor payment activity|Flag clubs that need attention",
  "Manage support requests|Follow up on unresolved issues|Arrange additional training|Maintain regular engagement",
  "Meets active criteria|Continue periodic engagement|Create subscription renewal follow-up",
].map((s) => (s ? s.split("|") : []));
const HINTS = {
  "Club Login Credentials Created": "Create the club's D-Clix login credentials.",
  "WhatsApp Group Created": "Create a WhatsApp group with the club representative and relevant staff.",
  "Send Training Time Template": "Send a template message to propose and confirm training date and time.",
  "Send Student Data Information Message": "Send a request student data information message to the club (e.g. Excel/CSV).",
  "Send Basic Setup Information Message": "Send a basic setup information message to the club (e.g. account access, initial configuration, key setup steps).",
  "Export Student Data": "Export and prepare the student data received from the club.",
  "Send Registration Link": "Send the D-Clix registration link to the club (for student registration).",
  "Collect Club Social Media Information": "Obtain the club's social media details (e.g. Facebook, Instagram, TikTok, YouTube) for collaboration.",
  "Complete All Setup": "Complete the required club account and system setup (e.g. grading, classes, fees, access and other configurations).",
};
const NEXT = [
  "Assign staff",
  "Contact club",
  "Conduct training",
  "Confirm completion",
  "Check system usage",
  "Monitor registrations",
  "Review usage trends",
  "Follow up on support",
  "Subscription renewal follow-up",
];
const HEALTH = ["Healthy", "Monitor", "At Risk"],
  HC = ["#16a34a", "#eab308", "#e11d48"],
  SPORTS = ["Silat", "Taekwondo", "Karate", "Hockey", "Martial Arts", "Wushu", "Muay Thai", "Judo"],
  TYPES = ["Call", "WhatsApp", "Email", "Meeting"];
const day = (d, n) =>
  new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
// Demo clubs, 3 per stage. name|sport|state|contact|students|ticked|due in days|health
const DEMO = `Tiger Silat Academy|Silat|Johor|Hafiz bin Omar|20|0||0
Harimau Muay Thai|Muay Thai|Kedah|Ravi a/l Kumar|28|0||0
Rising Taekwondo Academy|Taekwondo|Selangor|Nur Aina|45|0||0
Iron Hockey Club|Hockey|Perak|Daniel Raj|32|0|0|0
ABC Taekwondo Club|Taekwondo|Selangor|Ali bin Ahmad|50|1|2|0
Satria Karate Club|Karate|Perak|Lim Wei Jie|35|3|-2|1
Dragon Wushu Centre|Wushu|Penang|Tan Mei Ling|42|0|3|0
Phoenix Martial Arts|Martial Arts|Melaka|Kumaran Nair|38|2|0|1
Heritage Silat Academy|Silat|Kelantan|Wan Azlan|64|3|1|0
Summit Karate Dojo|Karate|Sabah|Grace Wong|55|0|0|0
Jaguh Silat Club|Silat|Selangor|Faizal Hassan|72|0|2|0
Penang Tigers Hockey|Hockey|Penang|Arvind Singh|48|0|4|1
Cahaya Taekwondo Club|Taekwondo|Johor|Siti Hajar|80|3|0|0
Borneo Karate Academy|Karate|Sarawak|Jason Lau|66|2|-3|1
Perwira Silat Gayong|Silat|Pahang|Azman Yusof|90|1|5|0
Lion Wushu Academy|Wushu|Perak|Chong Kah Yee|74|2|1|0
Titan Muay Thai Gym|Muay Thai|Selangor|Hariz Iskandar|58|1|-4|2
Sakura Judo Dojo|Judo|Kuala Lumpur|Kenji Lim|62|2|3|0
Storm Hockey Academy|Hockey|Selangor|Vikram Das|410|3|0|0
Elite Taekwondo Club|Taekwondo|Johor|Park Min Ho|320|2|1|0
Warrior Martial Arts|Martial Arts|Penang|Shalini Devi|286|1|-1|2
Dynamic Silat Club|Silat|Negeri Sembilan|Rosli Ahmad|198|2|3|0
Northern Karate Club|Karate|Kedah|Teoh Jun Hao|176|1|5|1
Gemilang Hockey Club|Hockey|Melaka|Nadia Zainal|120|2|-2|1
Elite Judo Club|Judo|Melaka|Siti Aminah|160|3||0
Panthera Taekwondo|Taekwondo|Selangor|Michael Tan|145|3||0
Mutiara Silat Academy|Silat|Terengganu|Zulkifli Omar|132|2|20|0`;
function seed() {
  const staff = ["Aisyah", "Syafiq", "Ranjanee"];
  const subs = { "Storm Hockey Academy": ["Annual", "2027-11-30"], "Elite Taekwondo Club": ["Annual", "2027-11-30"], "Warrior Martial Arts": ["Monthly", "2027-01-15"] };
  const revenue = { "Storm Hockey Academy": 12000, "Elite Taekwondo Club": 9600, "Warrior Martial Arts": 8580, "Dynamic Silat Club": 6600, "Northern Karate Club": 5760 };
  const sessions = [];
  const clubs = DEMO.split("\n").map((row, i) => {
    const [name, sport, state, pic, students, ticked, due, health] = row.split("|");
    // the list is in stage order, but Iron Hockey Club keeps the ID CLB-0176
    const stage = Math.floor(i / 3), id = "CLB-" + String(173 + i).padStart(4, "0"), owner = staff[i % 3];
    const paid = stage >= 4;
    const [sub, expiry] = subs[name] || (paid ? [i % 2 ? "Monthly" : "Annual", day(TODAY, 20 + (i % 6) * 40)] : []);
    const c = {
      id, name, sport, state, pic, stage, staff: owner, health: +health, sub, expiry,
      students: +students,
      downloads: paid ? Math.round(students * 0.6) : 0,
      revenue: paid ? revenue[name] || students * 20 : 0,
      fpx: paid ? 55 + (i % 5) * 8 : 0,
      done: Array.from({ length: +ticked }, (_, j) => j),
      dates: Object.fromEntries(Array.from({ length: +ticked }, (_, j) => [j, day(TODAY, -2)])),
      task: due === "" ? null : { title: stage == 8 ? "Subscription renewal follow-up" : NEXT[stage], due: day(TODAY, +due), status: "Pending" },
      log: [{ d: day(TODAY, -30 + stage), x: "Club registered" }],
      notes: [], moves: [],
    };
    if (stage) c.log.push({ d: day(TODAY, -10), x: "Handed over to " + owner });
    if (stage > 1) c.log.push({ d: day(TODAY, -6), x: "Moved to " + STAGES[stage] });
    if (paid) c.log.push({ d: day(TODAY, -(i % 5) - 1), x: "Task completed: follow-up with " + pic, type: TYPES[i % 4] });
    if (paid) c.log.splice(-1, 0, { d: day(TODAY, -(i % 5) - 9), x: "Task created: Follow-up with " + pic });
    if (c.task) c.log.push({ d: day(TODAY, -((i * 3) % 20) - 1), x: "Task created: " + c.task.title });
    // Training: booked for two clubs in progress, finished for those past it
    if (stage == 3 || (stage == 2 && +ticked >= 2)) {
      const date = day(TODAY, stage == 3 ? -(i % 3) - 3 : (i % 3) + 1);
      c.training = { method: "Physical Meeting", topic: "D-Clix System Training", date, start: "10:00", end: "11:00", trainer: owner, place: state + " club premises", link: "" };
      if (stage == 3) Object.assign(c.training, { outcome: "Completed Successfully", remarks: "Staff can use the system" });
      sessions.push({ id, date, note: c.training.topic, training: true });
      c.log.push({ d: day(TODAY, -7), x: "Training scheduled " + date });
    }
    return c;
  });
  // Iron Hockey Club first
  clubs.unshift(...clubs.splice(3, 1));
  const note = (name, x) => ({ x: name + x, id: clubs.find((c) => c.name == name).id, read: false });
  return {
    v: 2,
    clubs,
    staff,
    sessions,
    done: clubs.filter((c) => c.stage >= 4).length,
    csDone: clubs.filter((c) => c.stage == 8).length,
    notes: [note("Storm Hockey Academy", " task due today"), note("Warrior Martial Arts", " follow-up is overdue")],
    synced: "Not yet synced",
    set: { theme: "light", dense: false, accent: "normal", sla: [1, 3, 5, 2, 5, 14, 30, 7, 30], auto: true, remind: true, reason: true, assign: "Least loaded", alerts: true, badges: true, digest: "Daily" },
  };
}
let S;
try {
  S = JSON.parse(localStorage.getItem(KEY));
} catch (e) {}
S = S || seed();
let ui = {
  view: "Dashboard",
  open: { Onboarding: true },
  sel: null,
  tab: 0,
  page: 1,
  q: "",
  staff: "",
  status: "",
  health: "",
  sport: "",
  club: "",
  range: "6",
};
try {
  Object.assign(ui, JSON.parse(localStorage.getItem(KEY + "ui")));
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    localStorage.setItem(KEY + "ui", JSON.stringify(ui));
  } catch (e) {}
};
const toast = (m) => {
  $("#toast").textContent = m;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => ($("#toast").textContent = ""), 2600);
};
const club = (id) => S.clubs.find((c) => c.id == id);
const stat = (c) =>
  !c.task
    ? "No task"
    : c.task.status == "Overdue"
      ? "Overdue"
      : c.task.due < TODAY
        ? "Overdue"
        : c.task.due == TODAY
          ? "Today"
          : "Pending";
const badge = (s) => `<span class="b ${S.set.badges ? s : ""}">${s}</span>`;
const btn = (t, a, v = "", cl = "") =>
  `<button class="${cl}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const sel = (k, opts, all) =>
  `<select data-f="${k}" aria-label="${k}">${all ? `<option value="">${all}</option>` : ""}${opts
    .map((o) => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}" ${String(ui[k]) === String(v) ? "selected" : ""}>${esc(t)}</option>`;
    })
    .join("")}</select>`;
const table = (h, r) =>
  `<table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.join("") || `<tr><td colspan="${h.length}">Nothing matches. Clear a filter to see more.</td></tr>`}</table>`;
const bars = (d) => {
  const m = Math.max(1, ...d.map((x) => x[1]));
  return d
    .map(
      ([n, v]) =>
        `<div>${esc(n)} <b>${v}</b><div class="bar"><i style="width:${(v / m) * 100}%"></i></div></div>`,
    )
    .join("");
};
const filtered = () =>
  S.clubs.filter(
    (c) =>
      (!ui.staff || c.staff == ui.staff) &&
      (!ui.sport || c.sport == ui.sport) &&
      (!ui.club || c.id == ui.club) &&
      (!ui.health || c.health == ui.health) &&
      (!ui.q || c.name.toLowerCase().includes(ui.q.toLowerCase())),
  );
const sum = (a, k) => a.reduce((n, c) => n + c[k], 0),
  since = () => day(TODAY, -30 * ui.range);
const inRange = (d) => (!ui.from || d >= ui.from) && (!ui.to || d <= ui.to);
const dates = () =>
  [["from", "From"], ["to", "To"]].map(([k, t]) => `<label class="row">${t} <input type="date" data-f="${k}" value="${esc(ui[k] || "")}"></label>`).join("") + btn("Clear dates", "dclear");
const acts = (a) =>
  a.flatMap((c) => c.log.filter((l) => l.type && inRange(l.d)));
const filters = () =>
  `<div class="row box">${sel("sport", SPORTS, "All martial arts")}${sel(
    "club",
    S.clubs.map((c) => [c.id, c.name]),
    "All clubs",
  )}${sel("staff", S.staff, "All staff")}${sel(
    "health",
    HEALTH.map((h, i) => [i, h]),
    "All health",
  )}${btn("Clear filters", "clear")}</div>`;
const perf = (a) =>
  table(
    ["Staff", "Clubs", "Open tasks", "Overdue", "Activities"],
    S.staff.map((s) => {
      const m = a.filter((c) => c.staff == s);
      return `<tr><td>${esc(s)}<td>${m.length}<td>${m.filter((c) => c.task).length}<td>${m.filter((c) => stat(c) == "Overdue").length}<td>${acts(m).length}`;
    }),
  );
// Dashboard: CS work tracking
// Sample totals for the previous month (demo data keeps no monthly history)
const PREV = { total: 25, onboarding: 8, success: 11, active: 2 };
const monthName = (m) => new Date(m + "-01").toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const monthPick = () => {
  const [y, m] = TODAY.split("-").map(Number);
  const list = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
  ui.month = list.includes(ui.month) ? ui.month : list[0];
  return `<label class="d-month">${ic("cal", 18)}${sel("month", list.map((x) => [x, monthName(x)]))}</label>`;
};
const head = (icon, title, note, action = "") =>
  `<div class="d-head">${ic(icon, 30)}<div><h3>${title}</h3>${note ? `<p>${note}</p>` : ""}</div>${action}</div>`;
function dash() {
  const month = ui.month || TODAY.slice(0, 7), total = S.clubs.length, now = month == TODAY.slice(0, 7);
  const at = (from, to) => S.clubs.filter((c) => c.stage >= from && c.stage <= to).length;
  const pct = (n, of) => Math.round((n / (of || 1)) * 100);
  const logs = S.clubs.flatMap((c) => c.log.map((l) => ({ ...l, c })));
  const inMonth = logs.filter((l) => l.d.slice(0, 7) == month);
  const completed = inMonth.filter((l) => l.x.startsWith("Task completed")),
    created = inMonth.filter((l) => l.x.startsWith("Task created"));
  const tasks = S.clubs.filter((c) => c.task);
  const groups = [["Pending", () => true], ["Due Today", (c) => stat(c) == "Today"], ["Overdue", (c) => stat(c) == "Overdue"]];

  const [y, m] = month.split("-").map(Number);
  const before = monthName(new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7));
  // The change badge only shows for the current month, the one the club counts describe
  const change = (n, p) => {
    const d = ((n - p) / p) * 100;
    return now ? `<em class="${d < 0 ? "down" : ""}">${d < 0 ? "↓" : "↑"} ${d > 0 ? "+" : ""}${d.toFixed(1)}% (${n > p ? "+" : ""}${n - p} ${Math.abs(n - p) == 1 ? "club" : "clubs"})<small>vs ${before}</small></em>` : "";
  };
  const kpis = [["bank", "Total Clubs", total, "", PREV.total], ["clip", "Onboarding Clubs", at(1, 3), "(Pending, In Progress, Completed)", PREV.onboarding], ["people", "Customer Success Clubs", at(4, 7), "(Initial Follow-up to Engagement & Support)", PREV.success], ["cup", "Active Clubs", at(8, 8), "", PREV.active]]
    .map(([icon, name, n, note, p], i) => `<div class="d-kpi c${i}">${ic(icon, 40)}<div><b>${n}</b><span>${name}</span>${note ? `<small>${note}</small>` : ""}</div>${change(n, p)}</div>`).join("");

  const icons = ["hand", "clip", "screen", "ok", "head", "screen", "chart", "head", "cup"];
  const byPct = ui.jm == "pct";
  const journey = STAGES.map((n, i) => {
    const count = at(i, i), share = ((count / (total || 1)) * 100).toFixed(1) + "%";
    const name = i ? (i == 8 ? "Active Club" : n) : "Sales Won";
    return btn(`${ic(icons[i], 34)}<span>${name}</span><b>${byPct ? share : count}</b><small>(${byPct ? count + " clubs" : share})</small>`, "go", i ? n : "Sales Handover", `d-step c${i == 8 ? 3 : i > 3 && i < 7 ? 2 : 0}`);
  }).join("");

  const sumIcons = ["glass", "cal", "warn", "ok"];
  const summary = [...groups.map(([n, f]) => [n, tasks.filter(f).length]), ["Completed", completed.length]]
    .map(([n, v], i) => btn(`${ic(sumIcons[i], 28)}<b>${v}</b>${n}`, "tf", n, `d-sum c${[0, 2, 4, 3][i]}`)).join("");

  // Running totals for each day of the chosen month, up to today
  const days = now ? +TODAY.slice(8) : new Date(y, m, 0).getDate();
  const running = (list) => Array.from({ length: days }, (_, d) => list.filter((l) => +l.d.slice(8) <= d + 1).length);
  const series = [[running(created), "#2563eb"], [running(completed), "#7c3aed"]];
  const max = Math.max(1, Math.ceil(Math.max(...series.flatMap(([v]) => v)) / 4)) * 4;
  const px = (d) => 34 + (d * 440) / Math.max(1, days - 1), py = (v) => 150 - (v / max) * 135;
  const ends = series.map(([v]) => py(v.at(-1)));
  if (Math.abs(ends[0] - ends[1]) < 22) {
    const mid = (ends[0] + ends[1]) / 2, up = ends[0] < ends[1] ? 0 : 1;
    ends[up] = mid - 11;
    ends[1 - up] = mid + 11;
  }
  const chart = `<svg viewBox="0 0 530 172" width="100%" role="img" aria-label="Running total of tasks completed and created">${[0, 1, 2, 3, 4].map((i) => `<line x1="34" x2="474" y1="${py((max * i) / 4)}" y2="${py((max * i) / 4)}" stroke="var(--l)"/><text x="6" y="${py((max * i) / 4) + 4}" font-size="11" fill="var(--m)">${(max * i) / 4}</text>`).join("")}${series.map(([v, colour], s) => {
    const pts = v.map((n, d) => px(d) + "," + py(n)).join(" ");
    return `<polygon points="${px(0)},150 ${pts} ${px(days - 1)},150" fill="${colour}" opacity=".12"/><polyline points="${pts}" fill="none" stroke="${colour}" stroke-width="2.5"/>${v.map((n, d) => (d % 3 && d != days - 1 ? "" : `<circle cx="${px(d)}" cy="${py(n)}" r="3" fill="var(--s)" stroke="${colour}" stroke-width="2"/>`)).join("")}<rect x="484" y="${ends[s] - 10}" width="42" height="20" rx="5" fill="${colour}"/><text x="505" y="${ends[s] + 4}" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">${v.at(-1)}</text>`;
  }).join("")}${Array.from({ length: days }, (_, d) => d).filter((d) => d % 3 == 0).map((d) => `<text x="${px(d)}" y="168" font-size="11" text-anchor="middle" fill="var(--m)">${d + 1} ${monthName(month).slice(0, 3)}</text>`).join("")}</svg>`;

  const staffRows = S.staff.map((name, i) => {
    const open = tasks.filter((c) => c.staff == name), done = completed.filter((l) => l.c.staff == name).length;
    const assigned = open.length + done, rate = pct(done, assigned);
    return `<tr><td><span class="d-av a${i % 4}">${esc(name.slice(0, 2).toUpperCase())}</span> ${esc(name)}<td>${assigned}${groups.map(([, f], j) => `<td><span class="d-pill c${[0, 2, 4][j]}">${open.filter(f).length}</span>`).join("")}<td><span class="d-pill c3">${done}</span><td><div class="d-rate">${rate}%<div class="bar"><i style="width:${rate}%"></i></div></div>`;
  });

  const recent = recentActivities().slice(0, 4).map(activityRow).join("");
  const legend = `<span class="d-legend"><span style="color:#7c3aed">● Completed</span><span style="color:#2563eb">● Created</span></span>`;
  return `<div class="dash"><div class="d-kpis">${kpis}</div>
  <div class="box">${head("search", `Club Journey <span class="d-total">Total ${total} Clubs</span>`, "", `<div class="seg">${btn("# Clubs", "jm", "n", byPct ? "" : "on")}${btn("% of Total", "jm", "pct", byPct ? "on" : "")}</div>`)}<div class="d-journey">${journey}</div></div>
  <div class="d-two"><div class="box">${head("clip", "Staff Task Summary", "Pending includes tasks due today and overdue.")}<div class="d-sums">${summary}</div></div>
  <div class="box"><div class="d-head"><div><h3>Task Trend <small>(${now ? "This Month" : monthName(month)})</small></h3></div>${legend}</div>${chart}</div></div>
  <div class="d-two"><div class="box">${head("people", "Staff Performance", "Task summary and completion rate by staff member.", btn("View Details →", "go", "Reports", "d-link"))}<div style="overflow-x:auto">${table(["Staff", "Assigned", "Pending", "Due Today", "Overdue", "Completed", "Completion"], staffRows)}</div></div>
  <div class="box">${head("clock", "Recent Activities", "Latest activities recorded in the CRM.", btn("View All →", "activities", "", "d-link"))}${recent || '<p class="empty">No activities yet.</p>'}</div></div></div>`;
}
const recentActivities = () =>
  S.clubs
    .flatMap((c) => c.log.filter((l) => !/^(Task created|Club registered|Checked|Unchecked)/.test(l.x)).map((l) => ({ ...l, c })))
    .sort((a, b) => b.d.localeCompare(a.d));
const activityRow = (l) => {
  const icon = /training/i.test(l.x) ? "screen" : l.type == "Call" ? "head" : /completed/i.test(l.x) ? "ok" : "chart";
  return `<div class="d-act"><i>${ic(icon, 18)}</i><div><b>${esc(l.type ? l.type + ": " + l.x : l.x)}</b><small>${esc(l.c.name)} by ${esc(l.c.staff)}</small></div><small>${l.d == TODAY ? "Today" : fmt(l.d)}</small></div>`;
};
// Data dashboard: not shown yet
function dataDash() {
  const a = filtered(),
    n = +ui.range,
    share = { 6: 1, 3: 0.55, 1: 0.21 }[n],
    st = sum(a, "students"),
    f = st / 8420;
  const tr = [7000, 7250, 7560, 7850, 8130, 8420]
      .slice(n == 1 ? 4 : 6 - n)
      .map((v) => Math.round(v * f)),
    mon = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].slice(-tr.length);
  const hi = Math.max(...tr, 1),
    lo = Math.min(...tr) * 0.9,
    pt = tr.map((v, i) => [
      30 + (i * 340) / (tr.length - 1),
      110 - ((v - lo) / (hi - lo || 1)) * 90,
    ]);
  const h = HEALTH.map((_, i) => a.filter((c) => c.health == i).length),
    p = h.map((x) => (x / (a.length || 1)) * 100);
  const t = a.filter((c) => c.task);
  return (
    filters() +
    `<div class="row box">${[
      ["Total Clubs", a.length, "+4.1%"],
      ["Total Students", st.toLocaleString(), "+6.5%"],
      ["App Downloads", sum(a, "downloads").toLocaleString(), "+12.8%"],
      [
        "Revenue",
        "RM " + Math.round(sum(a, "revenue") * share).toLocaleString(),
        "+24.6%",
      ],
    ]
      .map((k) => btn(`${k[0]}<b>${k[1]}</b>↑ ${k[2]}`, "go", "Clubs", "kpi"))
      .join("")}</div>
 <div class="row box">${[
   ["Pending", t.filter((c) => c.task.due > TODAY).length],
   ["Due Today", t.filter((c) => c.task.due == TODAY).length],
   ["Overdue", t.filter((c) => c.task.due < TODAY).length],
   ["Completed", S.done],
 ]
   .map((k) => `<div class="kpi">${k[0]}<b>${k[1]}</b></div>`)
   .join("")}</div>
 <div class="grid"><div class="box"><h3>Student Registration Trend</h3><svg viewBox="0 0 400 135" width="100%"><polygon points="30,120 ${pt.join(" ")} 370,120" fill="var(--ac)" opacity=".15"/><polyline points="${pt.join(" ")}" fill="none" stroke="var(--ac)" stroke-width="3"/>${pt.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="var(--ac)"/><text x="${q[0]}" y="133" text-anchor="middle" font-size="11" fill="var(--m)">${mon[i]}</text><text x="${q[0]}" y="${q[1] - 8}" text-anchor="middle" font-size="10" fill="var(--t)">${tr[i]}</text>`).join("")}</svg></div>
 <div class="box"><h3>Club Health</h3><div class="row"><div style="width:130px;height:130px;border-radius:50%;background:conic-gradient(${HC[0]} 0 ${p[0]}%,${HC[1]} 0 ${p[0] + p[1]}%,${HC[2]} 0);display:grid;place-items:center"><div style="width:85px;height:85px;border-radius:50%;background:var(--s);display:grid;place-items:center">${a.length} clubs</div></div><div>${HEALTH.map((x, i) => `<div>${btn(`<span style="color:${HC[i]}">●</span> ${x} ${h[i]} (${Math.round(p[i])}%)`, "health", i)}</div>`).join("")}</div></div></div>
 <div class="box"><h3>CS Activity Summary</h3>${bars(TYPES.map((x) => [x, acts(a).filter((l) => l.type == x).length]))}</div><div class="box"><h3>Staff Performance</h3>${perf(a)}</div></div>`
  );
}
const P = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  hand: "M2 12l5-5 4 3 3-3 8 6-6 6-5-4-4 2z",
  clip: "M8 4H5v17h14V4h-3M8 3h8v4H8zM8 12h8M8 16h8",
  head: "M4 14v-3a8 8 0 0116 0v3M4 13h3v6H4zM17 13h3v6h-3z",
  bank: "M3 9l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  chart: "M5 20v-7M12 20V4M19 20V9",
  screen: "M3 4h18v12H3zM10 7l5 3-5 3zM8 21h8",
  ok: "M12 3a9 9 0 100 18 9 9 0 000-18M8 12l3 3 5-6",
  cup: "M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 4 2 5 4 5M16 6h4c0 4-2 5-4 5M12 14v5M8 20h8",
  people:
    "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2 20c0-7 14-7 14 0M17 5a3 3 0 010 6M18 14c3 1 4 3 4 6",
  glass: "M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9",
  search: "M10 3a7 7 0 100 14 7 7 0 000-14M15 15l6 6",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l4 2",
  bell: "M6 17V10a6 6 0 0112 0v7l2 1H4zM10 21h4",
  cal: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
  warn: "M12 3l10 18H2zM12 10v5M12 18v.5",
  check: "M4 13l5 5L20 6",
  gear: "M12 8a4 4 0 100 8 4 4 0 000-8M12 2v4M12 18v4M2 12h4M18 12h4",
};
const ic = (n, s = 20) =>
  `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${P[n]}"/></svg>`;
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
// Club journey: green = completed, highlighted = ongoing, grey = not started
const stepper = (s, c) => {
  const at = c ? c.stage : s;
  return `<div class="box track"><p>${c ? `<b>${esc(c.name)}</b> is at step ${at + 1} of 9` : "Club journey"}</p><ol>${STAGES.map((n, i) => {
    const state = i < at ? "done" : i == at ? "now" : "todo";
    return `<li class="${state}">${btn(`<i>${i < at ? "✓" : i + 1}</i><span>${i ? n : "Sales Win"}</span><small>${i < at ? "Completed" : i == at ? "Ongoing" : "Not started"}</small>`, "go", i ? n : "Sales Handover")}</li>`;
  }).join("")}</ol></div>`;
};
// onboarding items that send a WhatsApp template; the value finds the matching template by name
const SEND = { "Send Student Data Information Message": /student data/i, "Send Basic Setup Information Message": /setup/i, "Collect Club Social Media Information": /social media/i };
const TRAINING_ITEM = "Send Training Time Template";
const checklist = (c) =>
  c.stage >= 4 ? csChecklist(c) : CHECKS[c.stage]
    .map((x, i) => {
      const on = c.done.includes(i),
        ordered = c.stage == 1 || c.stage == 2,
        locked = ordered && (on ? c.done.includes(i + 1) : i > 0 && !c.done.includes(i - 1));
      return `<label class="chk"><input type="checkbox" data-c="${i}" ${on ? "checked" : ""} ${locked ? "disabled" : ""}><span>${x}${hintOf(c.stage, i) ? `<br><small class="empty">${hintOf(c.stage, i)}</small>` : ""}</span>${(c.stage == 1 || c.stage == 2) && SEND[x] ? btn("Send message", "sendtpl", x) : ""}${on ? `<em>✓ ${fmt(c.dates?.[i] || day(TODAY, -3))}</em>${btn("Remark", "remark", i)}` : "<i>–</i>"}</label>`;
    })
    .join("");
const completed = () => `<h4>Onboarding Completed</h4>`;
function inspector(c) {
  const list = CHECKS[c.stage],
    pc = Math.round((c.done.length / (csTotal(c) || 1)) * 100),
    cs = c.stage >= 4;
  const tabs = [
    cs ? "CS Checklist" : "Onboarding Checklist",
    "Training",
    "Comments",
    "History",
    "Club Details",
    ...(cs ? ["System Usage"] : []),
  ];
  if (ui.tab >= tabs.length) ui.tab = 0;
  const body = [
    c.stage == 3
      ? completed(c)
      : `<p class="between"><b>${c.stage == 4 ? "Initial Follow-up Checklist" : STAGES[c.stage] + " Checklist"}</b><b>${c.done.length} / ${csTotal(c)} Completed</b></p><div class="row" style="flex-wrap:nowrap"><div class="bar" style="flex:1"><i style="width:${pc}%"></i></div><b>${pc}%</b></div>${checklist(c)}`,
    typeof trainingTab == "function" ? trainingTab(c) : "",
    `<p>${btn("+ Add comment", "note", c.id, "pri")}</p>${comments(c)}`,
    (c.task
      ? `<p class="row">${btn("Reschedule Task", "resched", c.id)}${btn("Complete Task", "finish", c.id)}</p>`
      : "") +
      (c.log
        .slice()
        .reverse()
        .map((l) => `<p><small class="empty">${fmt(l.d)}</small><br>${l.type ? l.type + ": " : ""}${esc(l.x)}</p>`)
        .join("") || "<p>No history yet.</p>"),
    `<div class="info"><p><span>Martial art</span>${c.sport}</p><p><span>Assigned to</span>${esc(c.staff)}</p><p><span>Health</span>${HEALTH[c.health]}</p></div>${clubInfo(c)}<h4>Reschedule history</h4>${c.moves.map((m) => `<p>${m.from} to ${m.to}: ${esc(m.why)}</p>`).join("") || "<p>None.</p>"}`,
    `<div class="info"><p><span>Students</span>${c.students}</p><p><span>App downloads</span>${c.downloads}</p><p><span>Revenue</span>RM ${c.revenue}</p><p><span>FPX share</span>${c.fpx}%</p></div>`,
  ][ui.tab];
  // Stages 1 and 2 need a finished checklist before they can move on
  const main =
    (c.stage == 1 || c.stage == 2) && c.done.length >= list.length
      ? "Move to next stage"
      : c.stage == 3
      ? "Hand over to Customer Success"
      : c.stage > 3 && c.stage < 8
        ? "Move to next stage"
        : "";
  return `<div class="box"><div class="between"><div class="row"><span class="tile">${ic("bank", 30)}</span><div><h3>${esc(c.name)}</h3>Club ID: ${c.code || c.id}</div></div></div><div class="tabs">${tabs.map((t, i) => btn(t, "tab", i, ui.tab == i ? "on" : "")).join("")}</div>${body}
 ${cs && c.task ? `<div class="next"><div class="row">${ic("cal", 28)}<div>Next Follow-up<br><b>${fmt(c.task.follow || c.task.due)}</b></div></div><div class="row">${ic("ok", 28)}<div>Next Action<br><b>${c.stage == 4 && c.code ? "Check system usage & feature adoption" : esc(c.task.title)}</b></div></div></div>` : ""}
 <div class="actions">${main ? btn(ic(cs ? "ok" : "screen") + main, "advance", c.id, "pri") : ""}${btn(ic("cal") + (cs ? "Add Activity" : "+ Add Activity"), "activity", c.id)}${btn(ic("clip") + "Add Comment", "note", c.id)}</div></div>`;
}
// Training Schedule: sessions grouped by when they happen, soonest first
function schedule() {
  const all = S.sessions.map((x, j) => ({ ...x, j })).filter((x) => inRange(x.date)).sort((a, b) => a.date.localeCompare(b.date));
  const row = (x) => {
    const c = club(x.id), t = x.training && c?.training, d = new Date(x.date);
    const part = (o) => d.toLocaleDateString("en-GB", o);
    const info = t ? [`${t.start} – ${t.end}`, t.method, "Trainer: " + t.trainer] : ["Time not set"];
    return `<li class="ses ${x.date == TODAY ? "now" : ""}"><time datetime="${x.date}"><b>${part({ day: "numeric" })}</b>${part({ month: "short" })}<small>${part({ weekday: "short" })}</small></time><div>${c ? btn(esc(c.name), "open", c.id, "link") : "Unknown club"}<p>${esc(x.note)}</p><p class="meta">${info.map((i) => `<span>${esc(i)}</span>`).join("")}</p>${(x.log || []).map((l) => `<p class="meta">Moved: ${esc(l)}</p>`).join("")}</div>${btn("Reschedule", "move", x.j)}</li>`;
  };
  const groups = [
    ["Today", all.filter((x) => x.date == TODAY)],
    ["Coming up", all.filter((x) => x.date > TODAY)],
    ["Past", all.filter((x) => x.date < TODAY).reverse()],
  ].filter((g) => g[1].length);
  return `<div class="box sched"><div class="between"><b>${all.length} training session${all.length == 1 ? "" : "s"}</b><div class="row" style="flex-wrap:wrap">${dates()}${btn("+ Add session", "session", "", "pri")}</div></div>${groups.map(([n, l]) => `<h4>${n} (${l.length})</h4><ul>${l.map(row).join("")}</ul>`).join("") || '<p class="empty">No sessions to show. Clear the dates or select Add session.</p>'}</div>`;
}
function stageView(s) {
  const all = S.clubs.filter((c) => c.stage == s),
    a = filtered().filter(
      (c) => c.stage == s && (!ui.status || stat(c) == ui.status || (ui.status == "Pending" && stat(c) == "Today")) && (!(ui.from || ui.to) || (c.task && inRange(c.task.due))),
    ),
    size = S.set.dense ? 15 : 10,
    pages = Math.max(1, Math.ceil(a.length / size)),
    cs = s >= 4;
  ui.page = Math.min(ui.page, pages);
  // Tracking page: only after a club has been clicked
  const c = ui.detail && all.find((x) => x.id == ui.sel);
  if (c)
    return `<p>${btn("‹ Back to list", "back")}</p>` + stepper(s, c) + inspector(c);
  const from = (ui.page - 1) * size;
  const kpi = [
    [all.length, s == 1 ? "Total Pending" : "Total Clubs", "people", "v"],
    [
      all.filter((x) => stat(x) == "Today").length,
      "Due for Follow-up",
      "cal",
      "y",
    ],
    [all.filter((x) => stat(x) == "Overdue").length, "Overdue", "warn", "r"],
    ...(s == 4 ? [[S.csDone, "Completed (This Month)", "check", "g"]] : []),
  ];
  return (
    `<div class="box"><div class="kpis">${kpi.map((k) => `<div class="kp ${k[3]}">${ic(k[2], 30)}<div><b>${k[0]}</b>${k[1]}</div></div>`).join("")}</div><div class="fil"><input data-f="q" placeholder="Search club name..." value="${esc(ui.q)}">${sel("staff", S.staff, "All Staff")}${sel("status", ["Pending", "Today", "Overdue"], "All Status")}${dates()}</div>
 ${table(
   [
     
     "Club Name",
     "Assigned To",
     cs ? "Next Activity" : "Next Action",
     "Due Date",
     "Status",
   ],
   a
     .slice(from, from + size)
     .map(
       (x) =>
         `<tr data-a="pick" data-v="${x.id}" tabindex="0"><td><b>${esc(x.name)}</b>${s == 6 && (x.health == 2 || x.fpx < 55) ? ' <span class="b Overdue">Flag</span>' : ""}<td>${esc(x.staff)}<td>${x.task ? esc(x.task.title) : "—"}<td>${x.task ? (stat(x) == "Today" ? '<span class="b Today">Today</span>' : fmt(x.task.due)) : "—"}<td>${x.task ? `<span class="b ${stat(x) == "Overdue" ? "Overdue" : "Pending"}">${stat(x) == "Overdue" ? "Overdue" : cs ? "Pending" : "Pending Onboarding"}</span>` : "—"}`,
     ),
 )}
 <div class="between" style="margin-top:14px"><span>Showing ${a.length ? from + 1 : 0} – ${Math.min(from + size, a.length)} of ${a.length} clubs</span><div class="row">${btn("‹", "page", -1)}${Array.from({ length: pages }, (_, i) => btn(i + 1, "page", i + 1 - ui.page, ui.page == i + 1 ? "pri" : "")).join("")}${btn("›", "page", 1)}</div></div></div>`
  );
}
function directory() {
  const a = filtered().filter((c) => ui.status === "" || c.stage == ui.status);
  return (
    filters() +
    `<div class="box"><p class="row"><input data-f="q" placeholder="Search club name" value="${esc(ui.q)}">${sel(
      "status",
      STAGES.map((s, i) => [i, s]),
      "All stages",
    )}${btn("Export CSV", "csv")} ${a.length} clubs</p>${table(
      ["Club", "ID", "Stage", "Health", "Staff", "Students", "Task status"],
      a.map(
        (c) =>
          `<tr data-a="drawer" data-v="${c.id}" tabindex="0"><td>${esc(c.name)}<td>${c.id}<td>${STAGES[c.stage]}<td>${HEALTH[c.health]}<td>${esc(c.staff)}<td>${c.students}<td>${badge(stat(c))}`,
      ),
    )}</div>`
  );
}
function reports() {
  const t = S.clubs.filter((c) => c.task),
    late = (a) => a.filter((c) => c.task.due < TODAY).length,
    pct = (n, of) => Math.round((n / (of || 1)) * 100) + "%",
    at = (i) => S.clubs.filter((c) => c.stage == i).length,
    log = acts(S.clubs).filter((l) => TYPES.includes(l.type)),
    period = ui.from || ui.to ? `period from ${ui.from ? fmt(ui.from) : "the start"} to ${ui.to ? fmt(ui.to) : "today"}` : "system so far",
    bar = (n, of) => `<div class="bar"><i style="width:${pct(n, of)}"></i></div>`,
    sec = (title, note, head, rows) =>
      `<div class="box"><h3>${title}</h3><p class="empty">${note}</p>${table(head, rows)}</div>`,
    kpi = [
      ["Total clubs", S.clubs.length, "All stages"],
      ["Active clubs", at(8), pct(at(8), S.clubs.length) + " of all clubs"],
      ["Tasks on time", pct(t.length - late(t), t.length), `${t.length - late(t)} of ${t.length} open tasks`],
      ["Overdue tasks", late(t), "Need action now"],
    ];
  return `<div class="report"><p class="row" style="flex-wrap:wrap">${dates()}${btn("Export club list (CSV)", "csv")}${btn("Print / Save PDF", "print")}</p><div class="kpis">${kpi.map((k) => `<div class="kp"><div>${k[0]}<b>${k[1]}</b><span class="empty">${k[2]}</span></div></div>`).join("")}</div>${sec(
    "1. Club pipeline",
    "Where clubs are today, and how many have got at least this far.",
    ["Stage", "In this stage now", "Reached this stage", "% of all clubs", ""],
    STAGES.map((n, i) => {
      const r = S.clubs.filter((c) => c.stage >= i).length;
      return `<tr><td>${i + 1}. ${i ? n : "Sales Win"}<td>${at(i)}<td>${r}<td>${pct(r, S.clubs.length)}<td class="wide">${bar(r, S.clubs.length)}`;
    }),
  )}<div class="grid">${sec(
    "2. Team workload",
    "Open tasks per person, as of today.",
    ["Staff", "Open", "Overdue", "On time"],
    [
      ...S.staff.map((n) => {
        const m = t.filter((c) => c.staff == n);
        return `<tr><td>${esc(n)}<td>${m.length}<td>${late(m)}<td>${m.length ? pct(m.length - late(m), m.length) : "—"}`;
      }),
      `<tr><td><b>Total</b><td><b>${t.length}</b><td><b>${late(t)}</b><td><b>${pct(t.length - late(t), t.length)}</b>`,
    ],
  )}${sec(
    "3. Club activities",
    ui.from || ui.to ? `Contacts logged in the ${period}.` : "All contacts logged.",
    ["Type", "Count", "Share"],
    [
      ...TYPES.map((x) => {
        const n = log.filter((l) => l.type == x).length;
        return `<tr><td>${x}<td>${n}<td>${pct(n, log.length)}`;
      }),
      `<tr><td><b>Total</b><td><b>${log.length}</b><td>`,
    ],
  )}</div></div>`;
}
const setRow = (name, help, control, tag = "label") =>
  `<${tag} class="set"><span><b>${name}</b><small>${help}</small></span>${control}</${tag}>`;
const opt = (k, l, h, o) =>
  setRow(l, h, `<select data-s="${k}">${o.map((x) => `<option value="${x}" ${S.set[k] == x ? "selected" : ""}>${x[0].toUpperCase() + x.slice(1)}</option>`).join("")}</select>`);
const chk = (k, l, h) =>
  setRow(l, h, `<input type="checkbox" role="switch" class="switch" data-s="${k}" ${S.set[k] ? "checked" : ""}>`);
function settings() {
  const sec = (title, note, body) =>
    `<section class="box"><h3>${title}</h3><p class="empty">${note}</p>${body}</section>`;
  return `<div class="settings">${sec(
    "Appearance",
    "How the system looks on this device.",
    opt("theme", "Theme", "Light, dark, or follow your device.", ["light", "dark", "system"]) +
      opt("accent", "Accent colour", "Colour of buttons and highlights.", ["soft", "normal", "vivid"]) +
      chk("dense", "Compact view", "Tighter rows and more clubs per page."),
  )}${sec(
    "Workflow rules",
    "What happens as clubs move through the stages.",
    chk("auto", "Create the next task automatically", "Adds a task when a club moves to a new stage.") +
      chk("reason", "Require a reschedule reason", "Staff must say why a date changed.") +
      opt("assign", "Default assignment", "How staff are suggested for a new club.", ["Least loaded", "Round robin", "Manual"]),
  )}${sec(
    "Task deadlines (SLA)",
    "Days allowed for the task in each stage.",
    STAGES.map((n, i) => setRow(i ? n : "Sales Win", "", `<span class="days"><input type="number" min="1" data-sla="${i}" value="${S.set.sla[i]}"> days</span>`)).join(""),
  )}${sec(
    "Team",
    "People who can be assigned to clubs.",
    S.staff.map((n) => setRow(esc(n), "", `<span class="row">${btn("Rename", "rename", n)}${btn("Remove", "remove", n)}</span>`, "div")).join("") +
      `<p>${btn("+ Add staff", "addstaff", "", "pri")}</p>`,
  )}${sec(
    "Notifications",
    "Alerts shown inside the system.",
    chk("alerts", "In-app alerts", "Show notifications under Alerts.") +
      chk("remind", "Task reminders", "Alert for tasks due today or overdue.") +
      chk("badges", "Status colours", "Colour the task status labels in the Clubs list.") +
      opt("digest", "Summary frequency", "Saved preference only. Nothing is sent in this demo.", ["Daily", "Weekly", "Off"]) +
      setRow("Notification history", "", `<span class="row">${btn("Mark all read", "read")}${btn("Clear history", "clearnotes")}</span>`, "div"),
  )}${sec(
    "Data and integrations",
    "Sync, back up and restore.",
    setRow("D-Clix sync (simulated)", `Last synced: ${S.synced}`, btn("Sync now", "sync"), "div") +
      setRow("Back up data", "Download everything as a JSON file.", btn("Export JSON", "json"), "div") +
      setRow("Restore from backup", "Replaces the current data.", `<input type="file" id="imp" accept=".json">`) +
      setRow("Reset demo data", "Erases your changes and starts again.", btn("Reset", "reset", "", "danger"), "div"),
  )}</div>`;
}
function render() {
  const x = S.set,
    dark =
      x.theme == "dark" ||
      (x.theme == "system" &&
        matchMedia("(prefers-color-scheme:dark)").matches),
    r = document.documentElement;
  r.dataset.t = dark ? "dark" : "";
  r.style.setProperty(
    "--ac",
    { soft: "#64748B", normal: dark ? "#7C83F6" : "#4338CA", vivid: "#6D28D9" }[
      x.accent
    ],
  );
  document.body.className = x.dense ? "dense" : "";
  const NI = {
    Dashboard: "home",
    Task: "ok",
    Template: "hand",
    Clubs: "bank",
    Reports: "chart",
    Settings: "gear",
    "Sales Handover": "hand",
    Onboarding: "clip",
    "Customer Success": "head",
  };
  const item = (v, c = "") =>
    btn(
      (c || !NI[v] ? "" : ic(NI[v])) + v,
      "go",
      v,
      c + (ui.view == v ? " on" : ""),
    );
  const group = (n, kids) =>
    btn(
      ic(NI[n]) + n + `<span class="ch">${ui.open[n] ? "⌃" : "⌄"}</span>`,
      "group",
      n,
    ) + (ui.open[n] ? kids.map((k) => item(k, "sub")).join("") : "");
  $("nav").innerHTML =
    `<div class="brand"><img src="logo.png" alt=""><div><b>D-Clix</b><small>Club Management</small></div></div>${item("Dashboard")}${item("Task")}${group("Onboarding", ["Sales Handover", STAGES[1], STAGES[2], "Training Schedule", STAGES[3]])}${group("Customer Success", STAGES.slice(4))}${item("Clubs")}${group("Template", ["WhatsApp", "Email"])}${item("Reports")}${item("Settings")}`;
  const v = ui.view,
    i = STAGES.indexOf(v),
    unread = x.alerts
      ? S.notes.filter((n) => !n.read).length +
        (x.remind ? S.clubs.filter((c) => ["Overdue", "Today"].includes(stat(c))).length : 0)
      : 0;
  let body =
    v == "Dashboard" || v == "Task"
      ? dash()
      : v == "Sales Handover"
        ? stepper(0) +
          `<div class="box">${table(
            ["Won deal", "Martial art", "Action"],
            S.clubs
              .filter((c) => !c.stage)
              .map(
                (c) =>
                  `<tr><td>${esc(c.name)}<td>${c.sport}<td>${btn("Assign & Create Onboarding Task", "assign", c.id, "pri")}`,
              ),
          )}</div>`
        : i > 0
          ? stageView(i)
          : v == "Training Schedule"
            ? schedule()
            : v == "Clubs"
              ? directory()
              : v == "Reports"
                ? reports()
                : settings();
  $("main").innerHTML =
    `<header><div class="title">${i > 0 ? `<div class="crumb">${i < 4 ? "Onboarding" : "‹ Customer Success"} › ${v}</div>` : ""}<h2>${v}</h2>${v == "Dashboard" ? "Club journey, tasks and team performance overview." : ""}${i == 1 ? "Clubs won by Sales, pending preparation and onboarding." : i == 4 ? "Follow up with clubs after onboarding to ensure successful adoption." : ""}</div>${v == "Dashboard" ? monthPick() : ""}<div class="seg" role="group" aria-label="Theme">${["light","dark","system"].map(t=>btn(t[0].toUpperCase()+t.slice(1),"setTheme",t,S.set.theme==t?"on":"")).join("")}</div>${btn("Alerts <sup>"+unread+"</sup>","bell")}</header>${body}`;
  save();
}
function modal(title, html, ok) {
  const d = $("dialog");
  d.className = "";
  d.innerHTML = `<form method="dialog"><h3>${title}</h3>${html}<p class="row">${ok ? '<button class="pri" value="ok">Save</button>' : ""}<button value="no" formnovalidate>Close</button></p></form>`;
  d.returnValue = "";
  d.onclose = () => {
    if (d.returnValue == "ok") {
      ok(Object.fromEntries(new FormData(d.querySelector("form"))));
      render();
    }
  };
  if (!d.open) d.showModal();
}
// n is the checkbox number (Stage 1, Stage 2...); left out for a general activity
function addActivity(id, n, item) {
  const label = n ? `Stage ${n}: ${item}` : "";
  modal(
    "+ Add Activity",
    (label ? `<p><b>${label}</b></p>` : "") +
      pick("type", "Type", TYPES) +
      inp("x", "Outcome") +
      inp("next", "Next action") +
      inp("date", "Next follow-up date", "date", day(TODAY, 7)) +
      (club(id).task ? `<label class="chk"><input type="checkbox" name="done"> <span>Current task is done: ${esc(club(id).task.title)}</span></label>` : ""),
    (f) => {
      const c = club(id);
      log(c, label ? `${label}. ${f.x}` : f.x, f.type);
      if (!c.task) {
        log(c, "Task created: " + f.next);
        c.task = { title: f.next, due: f.date, status: "Pending" };
      } else if (f.done) completeTask(c, f.next, f.date);
      else {
        log(c, `Task updated: ${c.task.title} to ${f.next}, due ${f.date}`);
        Object.assign(c.task, { title: f.next, due: f.date, status: "Pending" });
      }
      toast("Activity saved");
    },
  );
}
const inp = (n, l, t = "text", v = "") =>
    `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" required></label>`,
  pick = (n, l, o, v) =>
    `<label>${l}<select name="${n}">${o.map((x) => `<option value="${esc(x)}" ${x == v ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const log = (c, x, type) => c.log.push({ d: TODAY, x, type });
const workday = (d, n) => {
  while (n > 0) { d = day(d, 1); if (new Date(d).getUTCDay() % 6) n--; }
  return d;
};
const slaStatus = (c) => stat(c) == "Overdue" ? "Overdue" : c.task.due <= day(TODAY, 2) ? "Due Soon" : "On Track";
const task = (c, title, days) => {
  log(c, "Task created: " + title);
  c.task = {
    title,
    due: c.stage == 6 ? day(TODAY, days) : workday(TODAY, days),
    status: "Pending",
  };
};
const trained = (c) => c.stage != 2 || c.training?.outcome == "Completed Successfully";
const NEED_TRAINING = "Record a successful training in the Training tab first";
function completeTask(c, next, due) {
  log(c, "Task completed: " + c.task.title);
  S.done++;
  log(c, "Task created: " + next);
  c.task = { title: next, due, status: "Pending" };
}
function advance(c) {
  const next = c.stage + 1;
  if (c.stage == 4) S.csDone++;
  // The follow-up task made at completion carries over to Customer Success
  const keep = c.stage == 3 && c.task?.title == "Initial Follow-up";
  if (c.task && !keep) {
    log(c, "Task completed: " + c.task.title);
    S.done++;
    c.task = null;
  }
  c.stage = next;
  c.done = [];
  c.dates = {};
  c.cs = {};
  if (next == 3) c.completed = TODAY;
  log(c, "Moved to " + STAGES[next]);
  if (S.set.auto && !keep)
    task(c, next == 3 || next == 4 ? "Initial Follow-up" : NEXT[next], S.set.sla[next == 3 ? 4 : next]);
  // Active Club: first check-in is 30 days after onboarding
  if (next == 8 && c.task) {
    const first = day(c.completed || TODAY, 30);
    c.task.due = first > TODAY ? first : day(TODAY, 30);
  }
  if (S.set.alerts)
    S.notes.unshift({ x: c.name + " moved to " + STAGES[next], id: c.id });
  ui.sel = c.id;
  ui.view = STAGES[next];
  ui.open[next < 4 ? "Onboarding" : "Customer Success"] = true;
  ui.page = 1;
  ui.q = ui.staff = ui.status = "";
  // A newly Active club goes to the Task page instead of the club's stage page
  if (next == 8) {
    ui.view = "Task";
    ui.detail = false;
    ui.tt = "My Tasks";
    ui.fs = ui.fp = ui.ft = ui.from = ui.to = "";
  }
  const i = S.clubs.indexOf(c);
  S.clubs.splice(i, 1);
  S.clubs.unshift(c);
  toast(`Moved to ${STAGES[next]}${S.set.auto ? ". Task created." : ""}`);
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  toast("Exported " + name);
}
const A = {
  jm: (v) => (ui.jm = v),
  activities: () => modal("Recent activities", recentActivities().slice(0, 30).map(activityRow).join("")),
  wt: (v) => (ui.wt = v),
  tf: (v) => {
    A.go("Task");
    ui.tt = v == "Pending" ? "My Tasks" : v;
  },
  newtask: () => {
    const label = (c) => `${c.name} (${c.id})`;
    modal("Create Task", pick("club", "Club", S.clubs.map(label)) + pick("staff", "Assign to", S.staff) + inp("title", "Task") + pick("priority", "Priority", ["High", "Medium", "Low"], "Medium") + inp("date", "Due date", "date", day(TODAY, 3)), (f) => {
      const c = S.clubs.find((c) => label(c) == f.club);
      const create = () => {
        if (c.task) log(c, "Task cancelled: " + c.task.title);
        c.staff = f.staff;
        c.task = { title: f.title, due: f.date, status: "Pending", priority: f.priority };
        log(c, "Task created: " + f.title);
        toast("Task created");
      };
      if (!c.task) return create();
      modal(
        "Replace the current task?",
        `<p>${esc(c.name)} already has an open task: <b>${esc(c.task.title)}</b>, due ${fmt(c.task.due)}.</p><p>Select Save to replace it with <b>${esc(f.title)}</b>.${c.staff == f.staff ? "" : ` The club will move from ${esc(c.staff)} to ${esc(f.staff)}.`}</p>`,
        create,
      );
    });
  },
  go: (v) => {
    ui.view = v;
    ui.detail = false;
    ui.page = 1;
    ui.q = ui.status = ui.staff = ui.sport = ui.club = ui.health = ui.from = ui.to = "";
    ui.tab = 0;
  },
  group: (v) => (ui.open[v] = !ui.open[v]),
  setTheme: (v) => (S.set.theme = v),
  theme: () =>
    (S.set.theme = document.documentElement.dataset.t ? "light" : "dark"),
  clear: () => (ui.sport = ui.club = ui.staff = ui.health = ui.q = ""),
  health: (v) => {
    A.go("Clubs");
    ui.health = v;
  },
  tab: (v) => (ui.tab = +v),
  pick: (v) => {
    ui.sel = v;
    ui.detail = true;
    ui.tab = 0;
  },
  back: () => (ui.detail = false),
  dclear: () => (ui.from = ui.to = ""),
  page: (v) => (ui.page = Math.max(1, ui.page + +v)),
  advance: (id) => {
    const c = club(id),
      go = () => advance(c);
    if ((c.stage == 1 || c.stage == 2) && c.done.length < CHECKS[c.stage].length)
      return toast("Finish the checklist first");
    if (!trained(c)) return toast(NEED_TRAINING);
    c.stage > 3
      ? modal(
          "CS assessment",
          `<p>${c.done.length} of ${csTotal(c)} activities completed. You can move on based on your overall assessment.</p>` + inp("a", "Assessment"),
          (f) => {
            log(c, "CS assessment: " + f.a);
            advance(c);
          },
        )
      : go();
  },
  assign: (id) => {
    const load = (s) => S.clubs.filter((c) => c.staff == s && c.task).length,
      m = S.set.assign,
      def =
        m == "Least loaded"
          ? [...S.staff].sort((a, b) => load(a) - load(b))[0]
          : m == "Round robin"
            ? S.staff[(S.turn || 0) % S.staff.length]
            : "";
    modal(
      "Assign & Create Onboarding Task",
      pick("staff", "Onboarding staff", S.staff, def),
      (f) => {
        const c = club(id);
        S.turn = (S.turn || 0) + 1;
        c.staff = f.staff;
        c.stage = 1;
        c.done = [];
        task(c, "Contact club", S.set.sla[1]);
        log(c, "Handed over to " + f.staff);
        ui.sel = id;
        A.go(STAGES[1]);
        toast("Onboarding task created");
      },
    );
  },
  activity: (id) => addActivity(id),
  remark: (i) => {
    const c = club(ui.sel);
    addActivity(c.id, +i + 1, CHECKS[c.stage][i]);
  },
  note: (id) =>
    modal("Add Comment", inp("x", "Comment"), (f) => {
      const c = club(id);
      c.notes.push(f.x);
      log(c, "Comment: " + f.x);
      toast("Comment saved");
    }),
  resched: (id) => {
    const c = club(id);
    modal(
      "Reschedule Task",
      inp("date", "New date", "date", day(TODAY, 3)) +
        `<label>Reason<input name="why" ${S.set.reason ? "required" : ""}></label>`,
      (f) => {
        c.moves.push({ from: c.task.due, to: f.date, why: f.why });
        log(c, `Rescheduled to ${f.date}. ${f.why}`);
        c.task.due = f.date;
        c.task.status = "Pending";
        toast("Task rescheduled");
      },
    );
  },
  finish: (id) => {
    const c = club(id);
    $("dialog").close();
    if (!c.task) return;
    modal(
      "Complete task",
      `<p>${esc(c.name)}: <b>${esc(c.task.title)}</b></p>` + inp("next", "Next task", "text", NEXT[c.stage]) + inp("date", "Next follow-up date", "date", day(TODAY, S.set.sla[c.stage] || 7)),
      (f) => {
        completeTask(c, f.next, f.date);
        toast("Task completed. Next task created.");
      },
    );
  },
  drawer: (id) => {
    ui.sel = id;
    const c = club(id);
    modal(
      esc(c.name),
      `<p>${c.id}, ${STAGES[c.stage]}, ${HEALTH[c.health]}<br>Students ${c.students}, downloads ${c.downloads}, FPX ${c.fpx}%</p><h4>Timeline</h4>${c.log.map((l) => `<p>${l.d} ${esc(l.x)}</p>`).join("")}<h4>Reschedules</h4>${c.moves.map((m) => `<p>${m.to}: ${esc(m.why)}</p>`).join("") || "None"}<p>${btn("Open in pipeline", "open", id)}</p>`,
    );
  },
  open: (id) => {
    const c = club(id);
    $("dialog").close();
    ui.staff = ui.health = ui.sport = ui.club = "";
    S.clubs.splice(S.clubs.indexOf(c), 1);
    S.clubs.unshift(c);
    A.go(c.stage ? STAGES[c.stage] : "Sales Handover");
    ui.sel = id;
    ui.detail = true;
    ui.open[c.stage < 4 ? "Onboarding" : "Customer Success"] = true;
  },
  session: () =>
    !S.clubs.some((c) => c.stage == 1 || c.stage == 2)
      ? toast("No clubs are in onboarding")
      : modal(
      "Add training session",
      pick(
        "club",
        "Club",
        S.clubs.filter((c) => c.stage == 1 || c.stage == 2).map((c) => c.name),
      ) +
        inp("date", "Date", "date", day(TODAY, 3)) +
        inp("note", "Session", "text", "System training"),
      (f) => {
        const c = S.clubs.find((c) => c.name == f.club);
        S.sessions.push({ id: c.id, date: f.date, note: f.note });
        log(c, "Training scheduled " + f.date);
        toast("Session added");
      },
    ),
  move: (j) => {
    const s = S.sessions[j];
    modal(
      "Reschedule session",
      inp("date", "New date", "date", s.date) +
        `<label>Reason<input name="why" ${S.set.reason ? "required" : ""}></label>`,
      (f) => {
        (s.log = s.log || []).push(`${s.date} to ${f.date}: ${f.why}`);
        s.date = f.date;
        const t = s.training && club(s.id).training;
        if (t) t.date = f.date;
        log(club(s.id), "Training moved to " + f.date + ". " + f.why);
        toast("Session rescheduled");
      },
    );
  },
  nf: (v) => { ui.nf = v; A.bell(); },
  bell: () => {
    const on = S.set.alerts;
    const byStat = (k) => (on && S.set.remind ? S.clubs.filter((c) => stat(c) == k) : []);
    const taskItem = (c, k) => ({ id: c.id, type: k, title: c.name, text: `${c.task.title}. Assigned to ${c.staff}.`, when: k == "Today" ? "Due today" : "Due " + fmt(c.task.due) });
    const groups = {
      Overdue: byStat("Overdue").map((c) => taskItem(c, "Overdue")),
      "Due today": byStat("Today").map((c) => taskItem(c, "Today")),
      Updates: (on ? S.notes.filter((n) => !n.read) : []).map((n) => ({ id: n.id, type: "Update", title: club(n.id)?.name || "Club", text: n.x, when: n.read ? "Read" : "New", unread: !n.read })),
    };
    const active = ui.nf || "All";
    const tabs = ["All", ...Object.keys(groups)].map((t) => btn(`${t} <small>${t == "All" ? Object.values(groups).flat().length : groups[t].length}</small>`, "nf", t, active == t ? "on" : "")).join("");
    const body = Object.entries(groups)
      .filter(([k]) => active == "All" || active == k)
      .map(([k, list]) => `<h4>${k}</h4>${list.map((n) => btn(`<b>${esc(n.title)}</b><em class="${n.type}">${n.when}</em><span>${esc(n.text)}</span>`, "open", n.id, "note" + (n.unread ? " unread" : ""))).join("") || '<p class="empty">Nothing here.</p>'}`)
      .join("");
    modal("Notifications", on ? `<div class="between"><span>Digest: ${S.set.digest}</span>${btn("Mark updates as read", "read")}</div><div class="tabs">${tabs}</div>${body}` : "<p>In-app alerts are off. Turn them on in Settings.</p>");
    $("dialog").className = "drawer";
  },
  read: () => {
    S.notes.forEach((n) => (n.read = true));
    $("dialog").close();
    toast("All marked read");
  },
  clearnotes: () => {
    S.notes = [];
    toast("History cleared");
  },
  pt: (v) => { S.set.theme = v; A.profile(); },
  profile: () => {
    const t = S.clubs.filter((c) => c.task);
    const stats = [["Open tasks", t.length], ["Due today", t.filter((c) => stat(c) == "Today").length], ["Overdue", t.filter((c) => stat(c) == "Overdue").length], ["Completed", S.done]];
    const row = (k, v) => `<div class="between line"><span>${k}</span><b>${v}</b></div>`;
    modal("My profile", `<div class="who"><span class="avatar">SH</span><div><b>SH</b><span>Demo account</span></div></div>
      <h4>Team work summary</h4>${stats.map(([k, v]) => row(k, v)).join("")}
      <h4>Preferences</h4>${row("Theme", `<span class="seg">${["light", "dark", "system"].map((x) => btn(x[0].toUpperCase() + x.slice(1), "pt", x, S.set.theme == x ? "on" : "")).join("")}</span>`)}${row("In-app alerts", S.set.alerts ? "On" : "Off")}${row("Digest", S.set.digest)}
      <p class="row">${btn("View notifications", "bell")}${btn("Open Settings", "settings", "", "pri")}</p>`);
    $("dialog").className = "drawer";
  },
  settings: () => {
    $("dialog").close();
    A.go("Settings");
  },
  csv: () =>
    download(
      "dclix-clubs.csv",
      "ID,Club,Stage,Health,Staff,Students,Revenue,Task status\n" +
        (ui.view == "Clubs"
          ? filtered().filter((c) => ui.status === "" || c.stage == ui.status)
          : S.clubs
        )
          .map((c) =>
            [
              c.id,
              c.name,
              STAGES[c.stage],
              HEALTH[c.health],
              c.staff,
              c.students,
              c.revenue,
              stat(c),
            ].map(
              (v) =>
                `"${String(v)
                  .replace(/"/g, '""')
                  .replace(/^[=+@-]/, "'$&")}"`,
            ),
          )
          .join("\n"),
    ),
  print: () => print(),
  json: () => download("dclix-backup.json", JSON.stringify(S)),
  sync: () => {
    S.synced = new Date().toLocaleString();
    toast("Synced with D-Clix (simulated)");
  },
  reset: () =>
    modal(
      "Reset Demo Data",
      "<p>All changes will be lost. Save to reset.</p>",
      () => {
        S = seed();
        ui.sel = null;
        ui.staff = ui.sport = ui.club = ui.health = ui.q = "";
        ui.range = "6";
        toast("Demo data reset");
      },
    ),
  addstaff: () =>
    modal("Add staff", inp("n", "Name"), (f) => {
      const n = f.n.trim();
      if (n && !S.staff.includes(n)) {
        S.staff.push(n);
        toast("Staff added");
      }
    }),
  rename: (o) =>
    modal("Rename staff", inp("n", "Name", "text", o), (f) => {
      const n = f.n.trim();
      if (!n || S.staff.includes(n)) return;
      S.staff[S.staff.indexOf(o)] = n;
      S.clubs.forEach((c) => {
        if (c.staff == o) c.staff = n;
      });
      ui.staff = "";
      toast("Staff renamed");
    }),
  remove: (o) => {
    if (S.staff.length < 2) return toast("Keep at least one staff member");
    S.staff = S.staff.filter((s) => s != o);
    S.clubs.forEach((c, i) => {
      if (c.staff == o) c.staff = S.staff[i % S.staff.length];
    });
    ui.staff = "";
    toast("Staff removed, clubs reassigned");
  },
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t) return;
  e.preventDefault();
  A[t.dataset.a](t.dataset.v);
  render();
});
document.addEventListener("keydown", (e) => {
  if (e.key == "Enter" && e.target.matches("tr[data-a]")) e.target.click();
});
document.addEventListener("change", (e) => {
  const t = e.target,
    d = t.dataset,
    v = t.type == "checkbox" ? t.checked : t.value;
  if (d.f) {
    ui[d.f] = v;
    ui.page = 1;
  } else if (d.s) {
    S.set[d.s] = v;
    toast("Setting saved");
  } else if (d.sla) {
    S.set.sla[d.sla] = Math.max(1, +v || 1);
    toast("SLA saved");
  } else if (d.c && club(ui.sel).stage >= 4) {
    setStatus(club(ui.sel), +d.c, v ? "Completed" : "Pending");
  } else if (d.c) {
    const c = club(ui.sel),
      i = +d.c,
      item = CHECKS[c.stage][i];
    if (v && c.stage == 1 && item == TRAINING_ITEM && !c.training) {
      modal("Training not scheduled", "<p>Schedule the training in the Training tab first. This item is then ticked automatically.</p>");
      return render();
    }
    const apply = (note) => {
      (c.dates = c.dates || {})[i] = TODAY;
      c.done = v ? [...c.done, i] : c.done.filter((x) => x != i);
      log(c, (v ? "Checked: " : "Unchecked: ") + item + (note ? ". " + note : "") + " (" + c.staff + ")");
      toast("Checklist saved");
      if (v && SEND[item]) A.sendtpl(item);
    };
    // ticking needs an outcome, as in Customer Success; nothing changes until it is saved
    if (v) modal("Activity outcome", inp("note", "Outcome / remarks"), (f) => apply(f.note));
    else apply("");
  } else if (t.id == "imp") {
    t.files[0]?.text().then((x) => {
      try {
        const n = JSON.parse(x);
        if (!n.clubs || !n.set || !n.staff) throw 0;
        S = n;
        render();
        toast("Backup imported");
      } catch (e) {
        toast("That file is not a D-Clix backup");
      }
    });
    return;
  } else return;
  render();
});
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", render); // business.js does the first render
