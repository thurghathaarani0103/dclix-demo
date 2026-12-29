// Everything brought over from the onboarding prototype. Loaded after app.js.
const TEAMS = ["Technical Support", "Usage", "Onboarding", "Subscription"];
Object.entries({
  1: "Create / verify club account|Verify package & payment|Verify club requirements|Collect student data|Explain what to prepare",
  2: "Configure club settings|Upload / import student data|Check data accuracy|Set up branches, plans, features|Prepare training materials|Update progress in system|Provide technical support during setup|Coordinate with onboarding team|Answer club questions",
  4: "Ensure club starts using D-Clix|Check first attendance / payment|Provide guidance and support",
  6: "Monitor usage and adoption|Prevent inactivity",
  7: "Handle issues / feedback",
}).forEach(([i, t]) => CHECKS[i].push(...t.split("|")));

const BIZ = ["Business Overview", "Students", "App & Portal Usage", "Transactions", "Revenue", "Reimbursement"];
const TOP = [["Storm Hockey Academy", 410, 12000], ["Elite Taekwondo Club", 320, 9600], ["Warrior Martial Arts", 286, 8580], ["Dynamic Silat Club", 198, 6600], ["Northern Karate Club", 176, 5760]];
const TX = [["23 Dec 2026 10:24 AM", "TXN-0009821", "Storm Hockey Academy", "Student Registration", "FPX", "540.00", "Success"], ["22 Dec 2026 03:17 PM", "TXN-0009819", "Elite Taekwondo Club", "Monthly Subscription", "FPX", "1,200.00", "Success"], ["21 Dec 2026 11:05 AM", "TXN-0009812", "Student (Aisyah Binti Ali)", "Student Registration", "Manual", "300.00", "Success"], ["20 Dec 2026", "—", "—", "Monthly Subscription", "FPX", "1,200.00", "Success"]];
const RMB = [["22 Dec 2026", "RMB-000214", "Storm Hockey Academy", "5,400.00", "Completed"], ["20 Dec 2026", "RMB-000213", "Elite Taekwondo Club", "3,000.00", "In process"], ["18 Dec 2026", "RMB-000212", "Warrior Martial Arts", "1,200.00", "Completed"]];
const SUBS = [["Storm Hockey Academy", "Annual", "30 Nov 2027"], ["Elite Taekwondo Club", "Annual", "30 Nov 2027"], ["Warrior Martial Arts", "Monthly", "15 Jan 2027"]];
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const trend = (v) => bars(MONTHS.map((m, i) => [m, v[i]]));
const card = (t, h) => `<div class="box"><h3>${t}</h3>${h}</div>`;
const list = (head, rows) => table(head, rows.map((r) => "<tr>" + r.map((x) => `<td>${x}`).join("")));
const cards = (k) => `<div class="kpis">${k.map(([t, v]) => `<div class="kp"><div>${t}<b>${v}</b></div></div>`).join("")}</div>`;
const two = (...x) => `<div class="grid">${x.join("")}</div>`;
const total = (k) => sum(S.clubs, k).toLocaleString();

// The prototype's six sample clubs take the place of six generated ones, so the total stays the same.
function merge() {
  const add = (stage, name, sport, state, pic, students) => {
    const had = S.clubs.find((x) => x.name == name);
    if (had) return had;
    const c = S.clubs.find((x) => x.stage == stage && / \d+$/.test(x.name));
    if (!c) return;
    Object.assign(c, { name, sport, state, pic, students });
    return c;
  };
  add(0, "Tiger Silat Academy", "Silat", "Johor", "Hafiz bin Omar", 20);
  add(1, "Satria Karate Club", "Karate", "Perak", "Lim Wei Jie", 35);
  const abc = add(1, "ABC Taekwondo Club", "Taekwondo", "Selangor", "Ali bin Ahmad", 50);
  add(2, "Dragon Wushu Centre", "Wushu", "Penang", "Tan Mei Ling", 42);
  add(4, "Harimau Muay Thai", "Muay Thai", "Kedah", "Ravi a/l Kumar", 28);
  add(8, "Elite Judo Club", "Judo", "Melaka", "Siti Aminah", 60);
  ["Wushu", "Muay Thai", "Judo"].forEach((s) => SPORTS.includes(s) || SPORTS.push(s));
  const tick = (c, items) => c && items.forEach((t) => { const i = CHECKS[c.stage].indexOf(t); if (i >= 0 && !c.done.includes(i)) c.done.push(i); });
  tick(abc, ["Verify package & payment"]);
  tick(S.clubs.find((c) => c.name == "Dragon Wushu Centre"), ["Set up branches, plans, features"]);
  if (abc && !abc.notes.some((n) => n.who == "Aaron")) {
    abc.notes.push(
      { who: "Nurul Hazirah", at: "25 Sep 2026, 10:30 AM", text: "Contacted PIC. Payment confirmed. Club ready for onboarding." },
      { who: "Aaron", at: "25 Sep 2026, 11:15 AM", text: "Account has been created. Student data uploaded (50 students). Please review." },
    );
    abc.log.unshift({ d: "2026-09-23", x: "Club registered via online form" }, { d: "2026-09-24", x: "CS verification completed. Payment confirmed" }, { d: "2026-09-25", x: "Handover to Onboarding by Nurul Hazirah" });
  }
  TOP.forEach(([n, students, revenue]) => S.clubs.filter((c) => c.name == n).slice(-1).forEach((c) => Object.assign(c, { students, revenue })));
  // Keep the prototype's totals: spread what is left over the other clubs.
  for (const [k, all] of [["students", 8420], ["revenue", 104320]]) {
    const fixed = S.clubs.filter((c) => c.pic && k == "students" || TOP.some((t) => t[0] == c.name && c[k] > 1000 / (k == "students" ? 8 : 1)));
    const rest = S.clubs.filter((c) => !fixed.includes(c)), left = all - sum(fixed, k);
    rest.forEach((c, i) => (c[k] = Math.floor(left / rest.length) + (i < left % rest.length ? 1 : 0)));
  }
  S.v = 2;
}

const clubInfo = (c) => {
  const s = SUBS.find((x) => x[0] == c.name) || [];
  return `<div class="info">${[["Contact person", c.pic || "Sample contact"], ["Phone", "012-345 6789 (sample)"], ["Email", "club@example.com"], ["State", c.state || "—"], ["Students", c.students], ["Plan", "Basic (sample)"], ["Subscription", s[1] || "—"], ["Expiry date", s[2] || "—"]].map(([k, v]) => `<p><span>${k}</span>${esc(v)}</p>`).join("")}</div>`;
};
function comments(c) {
  c.notes = c.notes.map((n) => (typeof n == "string" ? { who: "SH", at: "", text: n } : n));
  return c.notes.map((n, i) => `<div class="box"><b>${esc(n.who)}</b> <small class="empty">${n.at}</small><p>${esc(n.text)}</p>${(n.re || []).map((r) => `<p class="empty">↳ ${esc(r)}</p>`).join("")}${(n.as || []).map((a) => `<p><span class="b">${a.team}</span> ${esc(a.remark)}${a.file ? `<br><small>Attachment: ${esc(a.file)}</small>` : ""}${a.img ? `<br><img src="${a.img}" alt="Attachment" style="max-width:100%">` : ""}</p>`).join("")}<p class="row">${btn("Assign to team", "assignteam", i)}${btn("Reply", "reply", i)}</p></div>`).join("") || "<p>No comments yet.</p>";
}
const stamp = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

const PAGES = {
  "Business Overview": () =>
    cards([["Total clubs", S.clubs.length], ["Total students", total("students")], ["App downloads", total("downloads")], ["Total revenue", "RM " + total("revenue")], ["Total reimbursement", "RM 18,450"]]) +
    two(
      card("Student registration trend", trend([7000, 7300, 7550, 7800, 8100, 8420])),
      card("Revenue trend (RM)", trend([55000, 63000, 72000, 82000, 92000, 104320])),
      card("Club segmentation", bars([["High (40+ students)", 28], ["Medium (20-39)", 34], ["Low (under 20)", 44], ["No activity", 20]])),
      card("Payment method (RM)", bars([["FPX", 104320], ["Manual", 18450]])),
    ) +
    card("Recent transactions", list(["Date", "Description", "Method", "Amount (RM)", "Status"], TX.map((t) => [t[0], t[3], t[4], t[5], t[6]]))),
  Students: () =>
    `<p>${btn("+ Add Student", "addstudent", "", "pri")}</p>` +
    cards([["Total students", total("students")], ["Active", "8,102"], ["Inactive", 318], ["New this month", "+320"]]) +
    two(card("Monthly registrations", trend([550, 700, 850, 1000, 1150, 1350])), card("Top 5 clubs by students", list(["Club", "Students"], TOP.map((t) => [t[0], t[1]])))),
  "App & Portal Usage": () =>
    cards([["App downloads", total("downloads")], ["Active users", "2,980"], ["Club users", 352], ["Student users", "2,628"]]) +
    two(
      card("Downloads trend", trend([2000, 2300, 2650, 2950, 3300, 3760])),
      card("Feature usage (%)", bars([["Student registration", 92], ["Profile & ID", 78], ["Class / Attendance", 65], ["Payment", 58], ["Others", 34]])),
      card("Usage by user type (%)", bars([["Students", 72], ["Clubs / Admin", 28]])),
    ),
  Transactions: () =>
    cards([["Total transactions", "1,248"], ["FPX", "1,060 (84.9%)"], ["Manual", "188 (15.1%)"], ["Total amount", "RM 122,770"]]) +
    card("All payment transactions", list(["Date", "Transaction ID", "Club / Student", "Description", "Method", "Amount (RM)", "Status"], TX)),
  Revenue: () =>
    cards([["Total revenue", "RM " + total("revenue")], ["FPX", "RM 88,200"], ["Manual", "RM 16,120"], ["Transactions", "1,060"]]) +
    two(card("Revenue trend (RM)", trend([46000, 56000, 66000, 76000, 88000, 104320])), card("Top 5 clubs by revenue", list(["Club", "Students", "Revenue (RM)"], TOP.map((t) => [t[0], t[1], t[2].toLocaleString()])))),
  Reimbursement: () =>
    cards([["Total reimbursement", "RM 18,450"], ["Transactions", 32], ["Completed", "24 (75%)"], ["In process", "5 (16%)"], ["Rejected", "3 (9%)"]]) +
    card("Requests", list(["Date", "Reference", "Club", "Amount (RM)", "Status"], RMB)),
};
const REPORTS = {
  Student: () => [["Club", "Students"], ...S.clubs.map((c) => [c.name, c.students])],
  "App usage": () => [["Club", "App downloads"], ...S.clubs.map((c) => [c.name, c.downloads])],
  Transaction: () => [["Date", "ID", "Club / Student", "Description", "Method", "Amount (RM)", "Status"], ...TX],
  Revenue: () => [["Club", "Revenue (RM)", "FPX share %"], ...S.clubs.map((c) => [c.name, c.revenue, c.fpx])],
  Reimbursement: () => [["Date", "Reference", "Club", "Amount (RM)", "Status"], ...RMB],
};

Object.assign(A, {
  report: (n) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([REPORTS[n]().map((r) => r.map((x) => `"${String(x).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = n.toLowerCase().replace(" ", "-") + "-report.csv";
    a.click();
  },
  addclub: () =>
    modal("Add Club", inp("name", "Club name") + pick("sport", "Segment", SPORTS) + inp("pic", "Contact person") + inp("state", "State"), (f) => {
      if (S.clubs.some((c) => c.name == f.name)) return toast("That club already exists");
      const id = "CLB-" + (Math.max(...S.clubs.map((c) => +c.id.slice(4))) + 1).toString().padStart(4, "0");
      S.clubs.unshift({ ...f, id, staff: S.staff[0], stage: 0, health: 0, students: 0, downloads: 0, revenue: 0, fpx: 0, done: [], log: [{ d: TODAY, x: "Club registered via website" }], notes: [], moves: [], task: null });
      toast("Club added to Sales Handover");
    }),
  addstudent: () =>
    modal("Add Student", inp("name", "Student name") + pick("club", "Club", S.clubs.map((c) => c.name).sort()), (f) => {
      const c = S.clubs.find((x) => x.name == f.club);
      c.students++;
      log(c, "Student added: " + f.name);
      toast("Student added");
    }),
  reply: (i) =>
    modal("Reply", inp("x", "Reply"), (f) => {
      const c = club(ui.sel);
      (c.notes[i].re ||= []).push(f.x);
      log(c, "Reply added: " + f.x);
    }),
  assignteam: (i) =>
    modal("Assign to team", pick("team", "Team", TEAMS) + inp("remark", "Remark") + '<label>Attachment (optional)<input name="file" type="file"></label>', (f) => {
      const c = club(ui.sel), a = { team: f.team, remark: f.remark, file: f.file?.name };
      (c.notes[i].as ||= []).push(a);
      log(c, `Assigned to ${f.team}: ${f.remark}`);
      if (f.file?.type.startsWith("image/") && f.file.size < 1e6) {
        const r = new FileReader();
        r.onload = () => { a.img = r.result; render(); };
        r.readAsDataURL(f.file);
      }
    }),
  logout: () => sessionStorage.removeItem("dclix-user"),
});

// Demo login carried over from the prototype. It runs in the browser only, so it is not real security.
function gate() {
  let el = $("#login");
  if (sessionStorage.getItem("dclix-user")) return el?.remove();
  if (el) return;
  document.body.insertAdjacentHTML("beforeend", '<div id="login"><section class="lg-side"><div class="lg-logo"><img src="logo.png" alt=""><div><b>D-Clix</b><span>Club Management</span></div></div><div><h1>Every club,<br>on track</h1><p>See each club\'s stage, next action and follow-up date in one place.</p><div class="belt" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></section><section class="lg-main"><form><h2>Log in</h2><p class="hint">Demo prototype. Log in with staff / staff123</p><label for="lu">Login ID</label><input id="lu" name="u" autocomplete="username" required><label for="lp">Passcode</label><div class="pw"><input id="lp" name="p" type="password" autocomplete="current-password" required><button type="button" id="show">Show</button></div><p id="bad" role="alert"></p><button class="go">Log in</button><p class="hint">Trouble signing in? Call <a href="tel:+60378041412">+603-7804 1412</a></p></form></section></div>');
  $("#show").onclick = (e) => {
    const i = $("#lp"), hidden = i.type == "password";
    i.type = hidden ? "text" : "password";
    e.target.textContent = hidden ? "Hide" : "Show";
  };
  $("#login form").onsubmit = (e) => {
    e.preventDefault();
    const { u, p } = Object.fromEntries(new FormData(e.target));
    if (u.trim().toLowerCase() != "staff" || p != "staff123") return ($("#bad").textContent = "Wrong login ID or passcode.");
    sessionStorage.setItem("dclix-user", "staff");
    render();
  };
}

// Clubs section, laid out like the prototype. Status is worked out from the CRM stage and checklist.
const QUEUES = ["CS Verification", "Ready for Onboarding", "Data Setup", "Training", "First Usage", "Active"];
const STEPS = ["Registration", ...QUEUES];
const ticked = (c, t) => c.done.includes(CHECKS[c.stage].indexOf(t));
const pstat = (c) =>
  c.stage == 0 ? STEPS[0]
    : c.stage == 1 ? (ticked(c, "Verify package & payment") ? STEPS[2] : STEPS[1])
    : c.stage == 2 ? (ticked(c, "Set up branches, plans, features") ? STEPS[4] : STEPS[3])
    : c.stage < 8 ? STEPS[5] : STEPS[6];

function clubList(q) {
  const all = filtered(), a = all.filter((c) => !q || pstat(c) == q);
  return (
    (q ? "" : cards([["Total clubs", S.clubs.length], ["Active clubs", S.clubs.filter((c) => c.stage == 8).length], ["Not yet active", S.clubs.filter((c) => c.stage < 8).length], ["Active subscriptions", 98], ["Expiring (30 days)", 12]])) +
    `<p class="row">${["", ...QUEUES].map((t) => btn(`${t || "All"} (${all.filter((c) => !t || pstat(c) == t).length})`, "go", t || "Clubs", q == t ? "pri" : "")).join("")}</p>` +
    `<div class="box"><p class="row"><input data-f="q" placeholder="Search club name" value="${esc(ui.q)}">${btn("Export CSV", "csv")}</p>` +
    list(["#", "Club Name", "Martial art", "Status", "Current owner", "Next action", "Due date"],
      a.map((c, i) => [i + 1, esc(c.name), c.sport, `<span class="b">${pstat(c)}</span>`, c.stage < 2 && pstat(c) != STEPS[2] ? "CS Team" : "Onboarding Team", c.task ? esc(c.task.title) : "None", c.task ? fmt(c.task.due) : "-"])) +
    "</div>"
  );
}

function clubPage() {
  const c = club(ui.sel), at = STEPS.indexOf(pstat(c)), items = CHECKS[c.stage];
  const next = items.find((t, i) => !c.done.includes(i));
  const history = (l) => l.slice().reverse().map((h) => `<p><small class="empty">${h.d}</small><br>${esc(h.x)}</p>`).join("");
  const steps = `<div class="box track"><ol>${STEPS.map((n, i) => `<li class="${i < at || at == 6 ? "done" : i == at ? "now" : "todo"}"><button><i>${i < at || at == 6 ? "✓" : i + 1}</i><span>${n}</span></button></li>`).join("")}</ol></div>`;
  const body = [
    () => two(
      card("Club Information", clubInfo(c)),
      card("Onboarding Checklist", items.map((t, i) => `<label class="chk"><input type="checkbox" data-c="${i}" ${c.done.includes(i) ? "checked" : ""}><span>${t}</span></label>`).join("")),
      card("Pending Action", `<p><b>${next || "All tasks completed"}</b></p><p>Assigned to ${esc(c.staff)}<br>Due ${c.task ? fmt(c.task.due) : "-"}</p>${c.stage == 0 ? btn("Assign staff", "assign", c.id, "pri") : c.stage < 8 ? btn("Move to next stage", "advance", c.id, "pri") : ""}<h4>Remarks / Activity Log</h4>${history(c.log.slice(-4))}`),
    ),
    () => card("Comments", `<p>${btn("+ Add comment", "note", c.id, "pri")}</p>${comments(c)}`),
    () => card("History", history(c.log) || "<p>No history yet.</p>"),
  ];
  if (ui.tab > 2) ui.tab = 0;
  return `<p>${btn("‹ Back to Club List", "go", "Clubs")}</p><h3>${esc(c.name)} <span class="b">${pstat(c)}</span></h3><p class="empty">${c.sport} | ${esc(c.state || "—")} | ${c.code || c.id}</p>${steps}<p class="row">${["Overview", "Comment", "History"].map((t, i) => btn(t, "tab", i, ui.tab == i ? "pri" : "")).join("")}</p>${body[ui.tab]()}`;
}
PAGES.Clubs = () => clubList("");
QUEUES.forEach((q) => (PAGES[q] = () => clubList(q)));
PAGES.Club = clubPage;
A.clubpage = (id) => { ui.sel = id; ui.view = "Club"; ui.tab = 0; };

const crmRender = render;
render = () => {
  if (S.v != 2) merge();
  if (BIZ.includes(ui.view)) ui.view = "Dashboard";
  crmRender();
  const v = ui.view, main = $("main");
  let head = main.querySelector("header");
  if (PAGES[v]) main.innerHTML = head.outerHTML + PAGES[v]();
  head = main.querySelector("header");
  if (v == "Clubs") head.insertAdjacentHTML("afterend", `<p>${btn("+ Add Club", "addclub", "", "pri")}</p>`);
  if (v == "Reports") main.insertAdjacentHTML("beforeend", card("Download reports (CSV)", `<p class="row">${btn("Club report", "csv")}${Object.keys(REPORTS).map((n) => btn(n + " report", "report", n)).join("")}</p>`));
  const clubs = $('nav [data-v="Clubs"]');
  $("nav").insertAdjacentHTML("beforeend", btn("Log out", "logout"));
  // Clubs is a dropdown, like Onboarding
  const subs = [["Club List", "Clubs"], ...QUEUES.map((q) => [q, q])];
  clubs.outerHTML =
    btn(`${ic("bank")}Clubs<span class="ch">${ui.open.Clubs ? "⌃" : "⌄"}</span>`, "group", "Clubs") +
    (ui.open.Clubs ? subs.map(([t, go]) => btn(t, "go", go, "sub" + (v == go ? " on" : ""))).join("") : "");
  if (v == "Club") head.querySelector("h2").textContent = "Clubs";
  gate();
};
render();
