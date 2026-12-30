// Everything brought over from the onboarding prototype. Loaded after app.js.
const TEAMS = ["Technical Support", "Usage", "Onboarding", "Subscription"];
// Customer Success (After-Sales) Workflow: activity = requirement. A leading * means conditional.
const CS_FLOW = {
  4: "Contact Club Representative=WhatsApp message / call log / email record|Confirm Login Access=PIC confirmation or successful login record|Check Student Registration=Student registration data from D-Clix or PIC confirmation|Check Basic System Understanding=CS remarks and PIC feedback|Identify Initial Difficulties=Recorded issue or confirmation of no issue|Record Follow-up Outcome=Follow-up notes and next action",
  5: "Follow Up Student Registration=CS remarks (must)|Introduce FPX Payment=CS remarks (must)|Introduce Grading Management=CS remarks (must)|Introduce Subscription Billing=CS remarks (must)|Introduce Mobile App=CS remarks (must)|Introduce Other Features=CS remarks (must)|Confirm Feature Understanding=CS remarks (must)|Record Adoption Outcome=CS remarks (must)",
  6: "Review Student Registration=CS feedback (must) + registration data|Review Payment Transactions=CS feedback (must) + transaction data|Review App Usage=CS feedback (must) + app usage data|Review Grading Usage=CS feedback (must) + grading data|Review Subscription Usage=CS feedback (must) + billing data|Discuss Usage Progress=CS feedback (must)|Identify Usage Gaps=CS feedback (must)|Record Monitoring Outcome=CS feedback (must)",
  7: "*Contact Club Representative=If required: WhatsApp message / call / email record|Check Club Satisfaction=PIC feedback and remarks|Identify Club Issues=Issue description or support ticket (or \"No issue reported\")|Provide Assistance=Solution provided and support record|*Arrange Additional Training=If required: calendar event or training record|Follow Up on Reported Issues=Issue ticket status and follow-up record|Collect Club Feedback=Recorded feedback or feature request|Record Engagement Outcome=Engagement notes and next action",
  8: "Conduct Periodic Club Check-in=After 30 days of complete onboarding (WhatsApp message / call / meeting)|Review Club Progress=D-Clix usage report (registration, payment, etc.)|Share New Feature Updates=Message or announcement reference|Check Feature Utilisation=Feature usage report|Identify Further Requirements=PIC feedback and requirements|Collect Ongoing Feedback=Feedback record|Record Relationship Outcome=Engagement notes and next follow-up date",
};
const CONDITIONAL = {};
// Checklist editor (Settings). Checklists are saved in S, so Reset demo data restores these defaults.
const EDITABLE = [1, 2, 4, 5, 6, 7, 8];
const DEFAULT_CHECKS = Object.fromEntries(EDITABLE.map((s) => [s, s < 4
  ? CHECKS[s].map((name) => ({ name, hint: HINTS[name] || "" }))
  : CS_FLOW[s].split("|").map((row) => {
      const [name, need] = row.split("=");
      return { name: name.replace("*", ""), hint: "Requirement: " + need, conditional: name[0] == "*" };
    })]));
function loadChecks() {
  S.checks ||= JSON.parse(JSON.stringify(DEFAULT_CHECKS));
  EDITABLE.forEach((s) => {
    CHECKS[s] = S.checks[s].map((item) => item.name);
    S.checks[s].forEach((item, i) => (CONDITIONAL[s + ":" + i] = item.conditional));
  });
}
const hintOf = (s, i) => S.checks?.[s]?.[i]?.hint || "";
const editStage = () => (EDITABLE.includes(+ui.cl) ? +ui.cl : 1);
function checklistEditor() {
  const s = editStage();
  return `<section class="box"><h3>Checklists</h3><p class="empty">Add, edit or delete the items for onboarding and Customer Success.</p><p class="row">${sel("cl", EDITABLE.map((n) => [n, (n < 4 ? "Onboarding: " : "Customer Success: ") + STAGES[n]]))}${btn("+ Add item", "editcheck", "", "pri")}</p>${table(["#", "Item", "Description / requirement", "Action"], S.checks[s].map((item, i) => `<tr><td>${i + 1}<td>${item.name}${item.conditional ? ' <span class="b">Conditional</span>' : ""}<td>${item.hint}<td style="white-space:nowrap">${btn("Edit", "editcheck", i)} ${btn("Delete", "delcheck", i)}`))}</section>`;
}
const clean = (t) => t.replace(/[<>"]/g, "").trim();
A.editcheck = (i) => {
  const s = editStage(), items = S.checks[s], old = items[i];
  modal(
    old ? "Edit item" : "New item",
    inp("name", "Item name", "text", old?.name) +
      `<label>Description / requirement (optional)<input name="hint" value="${esc(old?.hint)}"></label>` +
      (s >= 4 ? `<label class="chk"><input type="checkbox" name="conditional" ${old?.conditional ? "checked" : ""}> <span>Conditional (can be marked Not required)</span></label>` : ""),
    (f) => {
      const item = { name: clean(f.name), hint: clean(f.hint), conditional: !!f.conditional };
      if (!item.name || items.some((x) => x !== old && x.name == item.name)) return toast("Not saved: use a new, non-empty name");
      if (old) items[i] = item;
      else items.push(item);
      toast("Checklist updated");
    },
  );
};
A.delcheck = (i) => {
  const s = editStage(), items = S.checks[s];
  modal("Delete item", `<p>Delete "${items[i].name}"? Select Save to confirm.</p>`, () => {
    items.splice(+i, 1);
    // Ticks are stored by position, so move the ones below the deleted item up
    const shift = (o = {}) => Object.fromEntries(Object.entries(o).filter(([k]) => +k != +i).map(([k, v]) => [+k > +i ? k - 1 : k, v]));
    S.clubs.filter((c) => c.stage == s).forEach((c) => {
      c.done = c.done.filter((j) => j != +i).map((j) => (j > +i ? j - 1 : j));
      c.dates = shift(c.dates);
      c.cs = shift(c.cs);
    });
    toast("Item deleted");
  });
};

const csEntry = (c, i) => (c.cs || {})[i] || { s: c.done.includes(i) ? "Completed" : "Pending" };
const csTotal = (c) => CHECKS[c.stage].filter((x, i) => c.stage < 4 || csEntry(c, i).s != "Not Required").length;
const activated = (c) => c.stage == 8 && CHECKS[8].every((x, i) => ["Completed", "Not Required"].includes(csEntry(c, i).s));
function csChecklist(c) {
  if (activated(c)) return `<div class="empty-state">${ic("cup", 40)}<p><b>Club is activated</b></p><p>The checklist is complete. Use Add Activity for any follow-up. Earlier remarks are in History.</p></div>`;
  return CHECKS[c.stage].map((x, i) => {
    const e = csEntry(c, i), conditional = CONDITIONAL[c.stage + ":" + i];
    return `<div class="chk"><input type="checkbox" aria-label="${x}" data-c="${i}" ${e.s == "Completed" ? "checked" : ""}><span>${x}${conditional ? ' <span class="b">Conditional</span>' : ""}<br><small class="empty">${hintOf(c.stage, i)}</small>${e.note ? `<br><small>${e.s == "Not Required" ? "Not required: " : ""}${esc(e.note)}</small>` : ""}</span>${e.s == "Completed" ? `<em>✓ ${fmt(c.dates?.[i] || day(TODAY, -3))}</em>${btn("Remark", "remark", i)}` : conditional ? btn(e.s == "Not Required" ? "Undo" : "Not required", "notreq", i) : "<i>–</i>"}</div>`;
  }).join("");
}
A.notreq = (i) => {
  const c = club(ui.sel);
  setStatus(c, +i, csEntry(c, +i).s == "Not Required" ? "Pending" : "Not Required");
};
// Completed needs an outcome and Not Required needs a reason; nothing changes until it is saved
function setStatus(c, i, status) {
  const apply = (note) => {
    (c.cs ||= {})[i] = { s: status, note };
    c.done = c.done.filter((x) => x != i);
    if (status == "Completed") {
      c.done.push(i);
      (c.dates ||= {})[i] = TODAY;
    }
    log(c, `${CHECKS[c.stage][i]}: ${status}${note ? ". " + note : ""}`);
    toast("Checklist saved");
  };
  if (status == "Completed") modal("Activity outcome", inp("note", "Outcome / CS remarks"), (f) => apply(f.note));
  else if (status == "Not Required") modal("Not required", inp("note", "Reason"), (f) => apply(f.note));
  else apply("");
}

const BIZ = ["Business Overview", "Students", "App & Portal Usage", "Transactions", "Revenue", "Reimbursement"];
const TOP = [["Storm Hockey Academy", 410, 12000], ["Elite Taekwondo Club", 320, 9600], ["Warrior Martial Arts", 286, 8580], ["Dynamic Silat Club", 198, 6600], ["Northern Karate Club", 176, 5760]];
const TX = [["23 Dec 2026 10:24 AM", "TXN-0009821", "Storm Hockey Academy", "Student Registration", "FPX", "540.00", "Success"], ["22 Dec 2026 03:17 PM", "TXN-0009819", "Elite Taekwondo Club", "Monthly Subscription", "FPX", "1,200.00", "Success"], ["21 Dec 2026 11:05 AM", "TXN-0009812", "Student (Aisyah Binti Ali)", "Student Registration", "Manual", "300.00", "Success"], ["20 Dec 2026", "—", "—", "Monthly Subscription", "FPX", "1,200.00", "Success"]];
const RMB = [["22 Dec 2026", "RMB-000214", "Storm Hockey Academy", "5,400.00", "Completed"], ["20 Dec 2026", "RMB-000213", "Elite Taekwondo Club", "3,000.00", "In process"], ["18 Dec 2026", "RMB-000212", "Warrior Martial Arts", "1,200.00", "Completed"]];
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const trend = (v) => bars(MONTHS.map((m, i) => [m, v[i]]));
const card = (t, h) => `<div class="box"><h3>${t}</h3>${h}</div>`;
const list = (head, rows) => table(head, rows.map((r) => "<tr>" + r.map((x) => `<td>${x}`).join("")));
const cards = (k) => `<div class="kpis">${k.map(([t, v]) => `<div class="kp"><div>${t}<b>${v}</b></div></div>`).join("")}</div>`;
const two = (...x) => `<div class="grid">${x.join("")}</div>`;
const total = (k) => sum(S.clubs, k).toLocaleString();

// made-up sample number unless one was typed in; kept out of c.phone so WhatsApp never messages it
const phoneOf = (c) => c.phone || "012-000 " + c.id.slice(4);
S.clubs.forEach((c) => c.phone == "012-000 " + c.id.slice(4) && delete c.phone);
const clubInfo = (c) => {
  return `<div class="info">${[["Club owner", c.pic || "—"], ["Phone", phoneOf(c)], ["Email", "club@example.com"], ["State", c.state || "—"], ["Students", c.students], ["Plan", "Basic (sample)"], ["Subscription", c.sub || "—"], ["Expiry date", c.expiry ? fmt(c.expiry) : "—"]].map(([k, v]) => `<p><span>${k}</span>${esc(v)}</p>`).join("")}</div>`;
};
// Club Details tab. Values nobody has typed in yet are made-up samples, like the phone number.
const CITY = { Johor: "Johor Bahru", Kedah: "Alor Setar", Kelantan: "Kota Bharu", Melaka: "Melaka City", "Negeri Sembilan": "Seremban", Pahang: "Kuantan", Penang: "George Town", "Pulau Pinang": "George Town", Perak: "Ipoh", Perlis: "Kangar", Sabah: "Kota Kinabalu", Sarawak: "Kuching", Selangor: "Shah Alam", Terengganu: "Kuala Terengganu", "Kuala Lumpur": "Kuala Lumpur" };
function detailsOf(c) {
  const city = c.city || CITY[c.state] || "";
  return { city, address: city ? `No. 12, Jalan Utama, ${city}, ${c.state}` : "", salesBy: "Syafiq", winDate: "2026-12-01", source: "Direct Outreach", email: "club@example.com", plan: "Basic (Sample)", ...c.info, expiry: c.expiry || "" };
}
function clubDetails(c) {
  const d = detailsOf(c);
  const rows = (list) => list.map(([k, v, extra = ""]) => `<p><span>${k}</span><b>${esc(v || "—")}</b>${extra}</p>`).join("");
  const box = (icon, title, list, badge = "") => `<section class="box cd"><h4>${ic(icon)} ${title}${badge}</h4>${rows(list)}</section>`;
  const link = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
  const phone = (c.phone || "").replace(/\D/g, "");
  const calls = phone ? link("https://wa.me/" + phone.replace(/^0/, "60"), "WhatsApp") + link("tel:" + c.phone, "Call") : "";
  return `<p class="cd-edit">${btn("Edit Club Details", "editdetails", c.id)}</p><div class="cd-grid"><div>${box("bank", "Club Information", [["Club Name", c.name], ["Club ID", c.code || c.id, btn("Copy", "copyid", c.code || c.id)], ["Club Type / Discipline", c.sport], ["State", c.state], ["City / District", d.city], ["Club Address", d.address]])}${box("screen", "D-Clix Account Information", [["Subscription Plan", d.plan], ["Subscription Status", d.expiry && d.expiry < TODAY ? "Expired" : "Active"], ["Expiry Date", d.expiry && fmt(d.expiry)]])}</div><div>${box("hand", "Sales Information", [["Sales By", d.salesBy], ["Sales Win Date", d.winDate && fmt(d.winDate)], ["Sales Source", d.source]], ' <span class="b">✓ Sales Win</span>')}${box("people", "Contact Information", [["Club Owner / PIC", c.pic], ["Contact Number", phoneOf(c), calls], ["Email Address", d.email, link("mailto:" + d.email, "Email")]])}</div></div>${c.moves.length ? `<h4>Reschedule history</h4>${c.moves.map((m) => `<p>${m.from} to ${m.to}: ${esc(m.why)}</p>`).join("")}` : ""}`;
}
A.copyid = (id) => navigator.clipboard.writeText(id).then(() => toast("Club ID copied"), () => toast("Could not copy"));
A.editdetails = (id) => {
  const c = club(id), d = detailsOf(c);
  const field = (n, l, v, t = "text") => inp(n, l, t, v || "").replace(" required", "");
  modal("Edit " + esc(c.name), pick("sport", "Club type / discipline", SPORTS.includes(c.sport) ? SPORTS : [c.sport, ...SPORTS], c.sport) + field("state", "State", c.state) + field("city", "City / District", d.city) + field("address", "Club address", d.address) + field("plan", "Subscription plan", d.plan) + field("expiry", "Expiry date", d.expiry, "date") + field("salesBy", "Sales by", d.salesBy) + field("winDate", "Sales win date", d.winDate, "date") + field("source", "Sales source", d.source) + field("pic", "Club owner / PIC", c.pic) + field("phone", "Contact number", c.phone, "tel") + field("email", "Email address", d.email, "email"), ({ sport, state, pic, phone, expiry, ...info }) => {
    Object.assign(c, { sport, state, pic, phone, expiry: expiry || undefined, info });
    log(c, "Club details updated");
    toast("Club details saved");
  });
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

// Roles. Accounts live in this browser only and the checks run in the page, so this is not real security.
const TEAM_ROLES = ["Customer Success", "Onboarding"];
const ADMIN = { id: "staff", name: "Admin", role: "Admin" };
const LOGINS = { Admin: "Admin login", "Customer Success": "Customer Success login", Onboarding: "Onboarding staff login" };
const me = () => {
  const id = sessionStorage.getItem("dclix-user");
  return id == ADMIN.id ? ADMIN : (S.users || []).find((u) => u.id == id);
};
const hashPass = async (id, p) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id + ":" + p))), (b) => b.toString(16).padStart(2, "0")).join("");
const worksOn = (stage) => me()?.role == "Admin" || (me()?.role == "Onboarding") == stage < 4;
const allowed = (v) => {
  const role = me()?.role;
  if (!role || role == "Admin") return true;
  const own = role == "Onboarding" ? ["Sales Handover", STAGES[1], STAGES[2], "Training Schedule", STAGES[3]] : STAGES.slice(4);
  return ["Dashboard", "Task", "Clubs", "Social Media", "Club", "WhatsApp", "Email", ...own].includes(v);
};

PAGES["Register Officials"] = () => {
  const rows = (S.users || []).map((u) => [esc(u.name), esc(u.id), u.role, btn("Change role", "roleuser", u.id) + " " + btn("Remove", "deluser", u.id)]);
  return `<p>${btn("+ Register staff", "adduser", "", "pri")}</p><div class="box">${list(["Name", "Login ID", "Role", ""], rows)}</div><p class="empty">Accounts are saved in this browser only, so staff can log in on this device only.</p>`;
};
Object.assign(A, {
  adduser: () =>
    modal("Register staff", inp("name", "Full name") + inp("id", "Login ID") + inp("pass", "Passcode (at least 6 characters)", "password") + pick("role", "Role", TEAM_ROLES), async (f) => {
      const id = f.id.trim().toLowerCase(), name = f.name.trim();
      if (!id || !name || f.pass.length < 6) return toast("Not saved: fill in every field, passcode at least 6 characters");
      if (id == ADMIN.id || (S.users || []).some((u) => u.id == id)) return toast("Not saved: that Login ID is taken");
      const hash = await hashPass(id, f.pass);
      (S.users ||= []).push({ id, name, role: f.role, hash });
      render();
      toast("Staff registered");
    }),
  roleuser: (id) => {
    const u = S.users.find((x) => x.id == id);
    modal("Role for " + esc(u.name), pick("role", "Role", TEAM_ROLES, u.role), (f) => {
      u.role = f.role;
      toast("Role saved");
    });
  },
  deluser: (id) =>
    modal("Remove staff", `<p>Remove the account "${esc(id)}"? Select Save to confirm.</p>`, () => {
      S.users = S.users.filter((u) => u.id != id);
      toast("Account removed");
    }),
});

// Demo login carried over from the prototype. It runs in the browser only, so it is not real security.
function gate() {
  let el = $("#login");
  if (me()) return el?.remove();
  if (el) return;
  document.body.insertAdjacentHTML("beforeend", '<div id="login"><section class="lg-side"><div class="lg-logo"><img src="logo.png" alt=""><div><b>D-Clix</b><span>Club Management</span></div></div><div><h1>Every club,<br>on track</h1><p>See each club\'s stage, next action and follow-up date in one place.</p><div class="belt" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></section><section class="lg-main"><form><h2>Admin login</h2><p class="hint">Demo prototype. Admin: staff / staff123</p><label for="lr">Login as</label><select id="lr" name="r"></select><label for="lu">Login ID</label><input id="lu" name="u" autocomplete="username" required><label for="lp">Passcode</label><div class="pw"><input id="lp" name="p" type="password" autocomplete="current-password" required><button type="button" id="show">Show</button></div><p id="bad" role="alert"></p><button class="go">Log in</button><p class="hint">Trouble signing in? Call <a href="tel:+60378041412">+603-7804 1412</a></p></form></section></div>');
  $("#lr").innerHTML = Object.entries(LOGINS).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  $("#lr").onchange = (e) => {
    $("#login h2").textContent = LOGINS[e.target.value];
    $("#login .hint").hidden = e.target.value != "Admin";
    $("#bad").textContent = "";
  };
  $("#show").onclick = (e) => {
    const i = $("#lp"), hidden = i.type == "password";
    i.type = hidden ? "text" : "password";
    e.target.textContent = hidden ? "Hide" : "Show";
  };
  $("#login form").onsubmit = async (e) => {
    e.preventDefault();
    const { r, u, p } = Object.fromEntries(new FormData(e.target)), id = u.trim().toLowerCase();
    let ok = r == "Admin" && id == ADMIN.id && p == "staff123";
    if (r != "Admin") {
      const user = (S.users || []).find((x) => x.id == id && x.role == r);
      ok = !!user && user.hash == (await hashPass(id, p));
    }
    if (!ok) return ($("#bad").textContent = "Wrong login ID, passcode or login type.");
    sessionStorage.setItem("dclix-user", id);
    ui.view = "Dashboard";
    ui.detail = false;
    render();
  };
}

// Clubs section, laid out like the prototype. Status is worked out from the CRM stage and checklist.
const QUEUES = ["CS Verification", "Ready for Onboarding", "Data Setup", "Training", "First Usage", "Active"];
const STEPS = ["Registration", ...QUEUES];
const ticked = (c, t) => c.done.includes(CHECKS[c.stage].indexOf(t));
const pstat = (c) =>
  c.stage == 0 ? STEPS[0]
    : c.stage == 1 ? (ticked(c, "Club Login Credentials Created") ? STEPS[2] : STEPS[1])
    : c.stage == 2 ? (c.training ? STEPS[4] : STEPS[3])
    : c.stage < 8 ? STEPS[5] : STEPS[6];

// Handles are made-up samples. They show once the onboarding checklist step is done, until someone edits them.
function socialOf(c) {
  const has = (stage, name) => c.stage > stage || (c.stage == stage && ticked(c, name));
  const handle = has(2, "Collect Club Social Media Information") ? "@demo_" + c.name.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  return { ig: handle, fb: handle, tt: handle, wa: has(1, "WhatsApp Group Created") ? c.name + " x D-Clix" : "", ...c.social };
}

function socialList() {
  const rows = filtered().map((c) => {
    const s = socialOf(c);
    return [c.code || c.id, esc(c.name), esc(s.ig || "—"), esc(s.fb || "—"), esc(s.tt || "—"), esc(s.wa || "Not created"), esc(c.pic || "—"), esc(phoneOf(c)), btn("Edit", "editclub", c.id)];
  });
  return `<div class="box"><p class="row"><input data-f="q" placeholder="Search club name" value="${esc(ui.q)}"></p>${list(["Club code", "Club name", "Instagram", "Facebook", "TikTok", "WhatsApp group", "Club owner", "Phone number", ""], rows)}</div>`;
}

A.editclub = (id) => {
  const c = club(id), s = socialOf(c);
  const field = (n, l, v) => inp(n, l, "text", v).replace(" required", "");
  modal("Edit " + esc(c.name), field("ig", "Instagram", s.ig) + field("fb", "Facebook", s.fb) + field("tt", "TikTok", s.tt) + field("wa", "WhatsApp group", s.wa) + field("pic", "Club owner", c.pic || "") + field("phone", "Phone number", c.phone || ""), ({ pic, phone, ...social }) => {
    Object.assign(c, { pic, phone, social });
    log(c, "Club info updated");
    toast("Club info saved");
  });
};

function clubList() {
  const a = filtered();
  return (
    cards([["Total clubs", S.clubs.length], ["Active clubs", S.clubs.filter((c) => c.stage == 8).length], ["Not yet active", S.clubs.filter((c) => c.stage < 8).length], ["Active subscriptions", S.clubs.filter((c) => c.sub).length], ["Expiring (30 days)", S.clubs.filter((c) => c.expiry && c.expiry <= day(TODAY, 30)).length]]) +
    `<div class="box"><p class="row"><input data-f="q" placeholder="Search club name" value="${esc(ui.q)}">${btn("Export CSV", "csv")}</p>` +
    list(["#", "Club Name", "Martial art", "Status", "Current owner", "Phone number", "Club owner"],
      a.map((c, i) => [i + 1, esc(c.name), c.sport, `<span class="b">${pstat(c)}</span>`, c.stage >= 4 || (c.stage < 2 && pstat(c) != STEPS[2]) ? "CS Team" : "Onboarding Team", esc(phoneOf(c)), esc(c.pic || "—")])) +
    "</div>"
  );
}

function clubPage() {
  const c = club(ui.sel), at = STEPS.indexOf(pstat(c)), items = CHECKS[c.stage];
  const next = items.find((t, i) => !c.done.includes(i) && (c.stage < 4 || csEntry(c, i).s != "Not Required"));

  const history = (l) => l.slice().reverse().map((h) => `<p><small class="empty">${h.d}</small><br>${esc(h.x)}</p>`).join("");
  const steps = `<div class="box track"><ol>${STEPS.map((n, i) => `<li class="${i < at || at == 6 ? "done" : i == at ? "now" : "todo"}"><button><i>${i < at || at == 6 ? "✓" : i + 1}</i><span>${n}</span></button></li>`).join("")}</ol></div>`;
  const body = [
    () => two(
      card("Club Information", clubInfo(c)),
      card(STAGES[c.stage] + " Checklist", c.stage == 3 ? completed(c) : checklist(c)),
      card("Pending Action", `<p><b>${next || "All tasks completed"}</b></p><p>Assigned to ${esc(c.staff)}<br>Due ${c.task ? fmt(c.task.due) : "-"}</p>${c.stage == 0 ? btn("Assign staff", "assign", c.id, "pri") : (c.stage > 2 && c.stage < 8) || (c.stage && c.stage < 3 && !next) ? btn("Move to next stage", "advance", c.id, "pri") : ""}<h4>Remarks / Activity Log</h4>${history(c.log.slice(-4))}`),
    ),
    () => card("Comments", `<p>${btn("+ Add comment", "note", c.id, "pri")}</p>${comments(c)}`),
    () => card("History", history(c.log) || "<p>No history yet.</p>"),
    () => clubDetails(c),
  ];
  if (ui.tab > 3) ui.tab = 0;
  return `<p>${btn("‹ Back to Club List", "go", "Clubs")}</p><h3>${esc(c.name)} <span class="b">${pstat(c)}</span></h3><p class="empty">${c.sport} | ${esc(c.state || "—")} | ${c.code || c.id}</p>${steps}<p class="row">${["Overview", "Comment", "History", "Club Details"].map((t, i) => btn(t, "tab", i, ui.tab == i ? "pri" : "")).join("")}</p>${body[ui.tab]()}`;
}
PAGES.Clubs = clubList;
PAGES["Social Media"] = socialList;
PAGES.Club = clubPage;
A.clubpage = (id) => { ui.sel = id; ui.view = "Club"; ui.tab = 0; };

// Sample wording for the messages named in the onboarding checklist
const TEMPLATES = [
  ["Training time", "Hi [Club name], we would like to schedule your D-Clix training. Are you available on [date] at [time]?"],
  ["Student data information", "Hi [Club name], please send us your student list in Excel or CSV format so we can prepare your account."],
  ["Basic setup information", "Hi [Club name], please share your grading levels, class schedule, fees and who needs access to the system."],
  ["Social media information", "Hi [Club name], please share your club's social media details (Facebook, Instagram, TikTok and YouTube) so we can collaborate."],
  ["Registration link", "Hi [Club name], here is the D-Clix registration link for your students: [link]"],
];
// Templates live in S, so they are saved, backed up and reset with the rest of the data
function templates(view = ui.view) {
  S.tpl ||= {
    WhatsApp: TEMPLATES.map(([title, text]) => ({ title, text })),
    Email: TEMPLATES.map(([title, text]) => ({
      title,
      subject: "D-Clix " + title.toLowerCase(),
      text: `Dear [Club name],\n\n${text.replace(/^Hi \[Club name\], (.)/, (m, c) => c.toUpperCase())}\n\nThank you,\nD-Clix Customer Success Team`,
    })),
  };
  // data saved before this template existed gets it once, so deleting it later sticks
  if (!S.tplSocial) {
    S.tplSocial = true;
    if (!S.tpl.WhatsApp.some((t) => /social media/i.test(t.title))) {
      const [title, text] = TEMPLATES.find((t) => t[0] == "Social media information");
      S.tpl.WhatsApp.push({ title, text });
    }
  }
  return S.tpl[view];
}
PAGES.WhatsApp = PAGES.Email = () =>
  `<p>${btn("+ New template", "edittpl", "", "pri")}</p>` +
  (templates()
    .map((t, i) => card(esc(t.title), `${t.subject ? `<p><b>Subject:</b> ${esc(t.subject)}</p>` : ""}<p style="white-space:pre-line">${esc(t.text)}</p><p class="row">${btn("Copy message", "copytpl", i)}${btn("Edit", "edittpl", i)}${btn("Delete", "deltpl", i)}</p>`))
    .join("") || card("No templates yet", "<p>Select + New template to create one.</p>"));

A.edittpl = (i) => {
  const list = templates(), email = ui.view == "Email", old = list[i] || {};
  modal(
    list[i] ? "Edit template" : "New template",
    inp("title", "Name", "text", old.title) +
      (email ? inp("subject", "Subject", "text", old.subject) : "") +
      `<label>Message<textarea name="text" rows="8" style="width:100%;font:inherit" required>${esc(old.text)}</textarea></label>`,
    (f) => {
      if (list[i]) list[i] = f;
      else list.push(f);
      toast("Template saved");
    },
  );
};
A.deltpl = (i) => {
  const list = templates();
  modal("Delete template", `<p>Delete "${esc(list[i].title)}"? Select Save to confirm.</p>`, () => {
    list.splice(i, 1);
    toast("Template deleted");
  });
};
A.sendtpl = (item) => {
  const c = club(ui.sel), list = templates("WhatsApp");
  if (!list.length) return toast("Add a WhatsApp template first");
  const at = Math.max(0, list.findIndex((t) => SEND[item].test(t.title)));
  const fill = (t) => t.text.replaceAll("[Club name]", c.name);
  modal(
    "Send to " + esc(c.name),
    `<label>Template<select name="t">${list.map((t, n) => `<option value="${n}" ${n == at ? "selected" : ""}>${esc(t.title)}</option>`).join("")}</select></label><label>Message<textarea name="text" rows="8" style="width:100%;font:inherit" required>${esc(fill(list[at]))}</textarea></label><p>To: ${esc(c.phone || "choose the contact in WhatsApp")}</p>`,
    (f) => {
      const digits = (c.phone || "").replace(/\D/g, "").replace(/^0/, "60");
      window.open(`https://wa.me/${digits}?text=${encodeURIComponent(f.text)}`, "_blank", "noopener");
      log(c, item + ": opened in WhatsApp", "WhatsApp");
      toast("Press Send in WhatsApp to deliver it");
    },
  );
  $("dialog button.pri").textContent = "Open in WhatsApp";
  $("dialog [name=t]").onchange = (e) => ($("dialog [name=text]").value = fill(list[e.target.value]));
};
A.copytpl = (i) => {
  const t = templates()[i];
  navigator.clipboard.writeText(t.subject ? `Subject: ${t.subject}\n\n${t.text}` : t.text).then(
    () => toast("Message copied"),
    () => toast("Could not copy. Select the text and copy it."),
  );
};

// Task page. Completed tasks are read from each club's history.
const daysLeft = (d) => Math.round((Date.parse(d) - Date.parse(TODAY)) / 864e5);
const priority = (c) => c.task.priority || (c.health ? "High" : c.stage >= 7 ? "Low" : "Medium");
function taskRows() {
  const q = ui.q.toLowerCase();
  const open = S.clubs.filter((c) => c.task).map((c) => ({ c, title: c.task.title, due: c.task.due, pri: priority(c), left: daysLeft(c.task.due) }));
  const done = S.clubs.flatMap((c) => c.log.filter((l) => l.x.startsWith("Task completed") && l.d.slice(0, 7) == TODAY.slice(0, 7)).map((l) => ({ c, title: l.x.replace("Task completed: ", ""), due: l.d, left: daysLeft(l.d), done: true })));
  const match = (r) => (!q || (r.c.name + " " + r.c.id).toLowerCase().includes(q)) && (ui.fs === undefined || ui.fs === "" || r.c.stage == ui.fs) && (!ui.fp || r.pri == ui.fp) && (!ui.ft || r.title == ui.ft) && (!ui.from || r.due >= ui.from) && (!ui.to || r.due <= ui.to);
  const tabs = {
    "My Tasks": open,
    Overdue: open.filter((r) => stat(r.c) == "Overdue"),
    "Due Today": open.filter((r) => stat(r.c) == "Today"),
    Upcoming: open.filter((r) => r.left > 0 && stat(r.c) != "Overdue"),
    Completed: done,
  };
  const tab = tabs[ui.tt] ? ui.tt : "My Tasks";
  return { open, tabs, tab, rows: tabs[tab].filter(match).sort((a, b) => a.due.localeCompare(b.due)) };
}
const leftLabel = (r) => r.done ? (r.left == 0 ? "Today" : r.left == -1 ? "Yesterday" : `${-r.left} days ago`) : stat(r.c) == "Overdue" ? `<span class="b Overdue">Overdue${r.left < 0 ? ` (${-r.left} day${r.left < -1 ? "s" : ""})` : ""}</span>` : r.left == 0 ? '<span class="b Today">Due Today</span>' : `<span class="b">${r.left} day${r.left > 1 ? "s" : ""}</span>`;
PAGES.Task = () => {
  const { open, tabs, tab, rows } = taskRows();
  const pages = Math.max(1, Math.ceil(rows.length / 8));
  ui.page = Math.min(ui.page, pages);
  const from = (ui.page - 1) * 8;
  const kpi = [["My Pending Tasks", open.length], ["Due Today", tabs["Due Today"].length], ["Overdue", tabs.Overdue.length], ["Due in 1–3 Days", tabs.Upcoming.filter((r) => r.left <= 3).length], ["Completed (This Month)", tabs.Completed.length]];
  const date = (k, label) => `<label class="row">${label} <input type="date" data-f="${k}" value="${esc(ui[k] || "")}"></label>`;
  return cards(kpi) +
    `<p class="row">${Object.entries(tabs).map(([t, r]) => btn(`${t} (${r.length})`, "tt", t, t == tab ? "pri" : "")).join("")}</p>
    <div class="box"><p class="row" style="flex-wrap:wrap"><input data-f="q" placeholder="Search club name or club ID..." value="${esc(ui.q)}">${sel("fs", STAGES.map((n, i) => [i, n]), "Stage: All")}${sel("fp", ["High", "Medium", "Low"], "Priority: All")}${sel("ft", [...new Set(tabs[tab].map((r) => r.title))], "Task Type: All")}${date("from", "From")}${date("to", "To")}${btn("Clear", "tclear")}${btn("Export", "texport")}${btn("+ Create Task", "newtask", "", "pri")}${tab == "Completed" ? "" : btn("Complete selected", "tdone")}</p>
    <div style="overflow-x:auto">${table(
      ['<input type="checkbox" aria-label="Select all" onclick="document.querySelectorAll(\'[data-pick]\').forEach((x) => (x.checked = this.checked))">', "Club Name", "Current Stage", "Task / Next Action", tab == "Completed" ? "Completed On" : "Due Date", tab == "Completed" ? "Completed" : "Days Left", tab == "Completed" ? "Assigned To" : "Priority", "Status", "Action"],
      rows.slice(from, from + 8).map((r) => `<tr><td>${r.done ? "" : `<input type="checkbox" data-pick="${r.c.id}" aria-label="Select ${esc(r.c.name)}">`}<td><b>${esc(r.c.name)}</b><br><small class="empty">${r.c.id}</small><td><span class="b">${STAGES[r.c.stage]}</span><td>${esc(r.title)}<td>${fmt(r.due)}<td>${leftLabel(r)}<td>${r.done ? esc(r.c.staff) : `<span class="b ${r.pri == "High" ? "Overdue" : ""}">${r.pri}</span>`}<td><span class="b">${r.done ? "Completed" : "Pending"}</span><td style="white-space:nowrap">${btn("Update", "open", r.c.id, "pri")}${r.done ? "" : " " + btn("⋮", "tmore", r.c.id)}`),
    )}</div>
    <div class="between" style="margin-top:14px"><span>Showing ${rows.length ? from + 1 : 0} – ${Math.min(from + 8, rows.length)} of ${rows.length} tasks</span><div class="row">${btn("‹", "page", -1)}${Array.from({ length: pages }, (_, i) => btn(i + 1, "page", i + 1 - ui.page, ui.page == i + 1 ? "pri" : "")).join("")}${btn("›", "page", 1)}</div></div></div>`;
};
Object.assign(A, {
  tt: (v) => ((ui.tt = v), (ui.page = 1), (ui.ft = "")),
  tclear: () => (ui.q = ui.fs = ui.fp = ui.ft = ui.from = ui.to = ""),
  tmore: (id) => modal(esc(club(id).name), `<p class="row">${btn("Log activity", "activity", id)}${btn("Reschedule", "resched", id)}${btn("Complete task", "finish", id)}</p>`),
  tdone: () => {
    const ids = [...document.querySelectorAll("[data-pick]:checked")].map((x) => x.dataset.pick);
    if (!ids.length) return toast("Select at least one task");
    modal("Complete tasks", `<p>Mark ${ids.length} task(s) as completed. Each club gets its next task on the date below.</p>` + inp("date", "Next follow-up date", "date", day(TODAY, 7)), (f) => {
      ids.forEach((id) => club(id).task && completeTask(club(id), NEXT[club(id).stage], f.date));
      toast(ids.length + " task(s) completed");
    });
  },
  texport: () =>
    download("dclix-tasks.csv", [["Club ID", "Club", "Stage", "Task", "Date", "Priority", "Status"], ...taskRows().rows.map((r) => [r.c.id, r.c.name, STAGES[r.c.stage], r.title, r.due, r.pri || "", r.done ? "Completed" : "Pending"])].map((row) => row.map((v) => `"${String(v).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`).join(",")).join("\n")),
});

const crmRender = render;
render = () => {
  if (BIZ.includes(ui.view)) ui.view = "Dashboard";
  if (S.wf != 1) {
    Object.assign(S.set.sla, { 4: 3, 5: 14, 6: 30, 7: 5, 8: 30 }); // SLAs from the workflow
    S.wf = 1;
  }
  if (ui.view == "Template") ui.view = "WhatsApp";
  if (QUEUES.includes(ui.view)) ui.view = "Clubs"; // removed pages a browser may still remember
  loadChecks();
  // Restore ticks that the earlier repeating check-in cleared
  S.clubs.forEach((c) => {
    if (c.stage == 8 && !c.done.length && c.log.some((l) => l.x.startsWith(CHECKS[8].at(-1) + ": Completed")))
      c.done = CHECKS[8].map((x, i) => i);
  });
  if (!allowed(ui.view)) ui.view = "Dashboard";
  crmRender();
  const v = ui.view, main = $("main");
  let head = main.querySelector("header");
  if (PAGES[v]) main.innerHTML = head.outerHTML + PAGES[v]();
  head = main.querySelector("header");
  if (v == "Reports") main.insertAdjacentHTML("beforeend", card("Download reports (CSV)", `<p class="row">${btn("Club report", "csv")}${Object.keys(REPORTS).map((n) => btn(n + " report", "report", n)).join("")}</p>`));
  const clubs = $('nav [data-v="Clubs"]');
  $("nav").insertAdjacentHTML("beforeend", `<div class="userbar">${btn(`<span class="avatar">${esc((me()?.name || "").slice(0, 2).toUpperCase())}</span><span><b>${esc(me()?.name || "")}</b><small>${me()?.role || ""}</small></span>`, "profile", "", "me")}${btn("Log out", "logout", "", "out")}</div>`);
  // Clubs is a dropdown, like Onboarding
  const subs = [["Club List", "Clubs"], ["Social Media", "Social Media"]];
  clubs.outerHTML =
    btn(`${ic("bank")}Clubs<span class="ch">${ui.open.Clubs ? "⌃" : "⌄"}</span>`, "group", "Clubs") +
    (ui.open.Clubs ? subs.map(([t, go]) => btn(t, "go", go, "sub" + (v == go ? " on" : ""))).join("") : "");
  if (me()?.role == "Admin") $('nav [data-v="Settings"]').insertAdjacentHTML("beforebegin", btn(ic("people") + "Register Officials", "go", "Register Officials", v == "Register Officials" ? "on" : ""));
  // hide the menu entries this role cannot open
  document.querySelectorAll('nav [data-a="go"]').forEach((b) => allowed(b.dataset.v) || b.remove());
  const otherTeam = { Onboarding: "Customer Success", "Customer Success": "Onboarding" }[me()?.role];
  if (otherTeam) $(`nav [data-a="group"][data-v="${otherTeam}"]`)?.remove();
  if (v == "Settings") main.insertAdjacentHTML("beforeend", checklistEditor());
  if (v == "Club") head.querySelector("h2").textContent = "Clubs";
  gate();
};
render();
