// Training tab: schedule, invite, track and record the outcome.
// Google Calendar is SIMULATED. Meet links are created in Google and pasted in. WhatsApp opens a pre-filled chat; the user presses Send.
// TEST ONLY: every invitation goes to this number. Set to "" to use each club's own number.
const TEST_PHONE = "";
const inviteMessage = (c) => {
  const t = c.training;
  return `Hi ${c.name},\nYour ${t.topic} has been scheduled.\nDate: ${fmt(t.date)}\nTime: ${t.start} – ${t.end}\nMethod: ${t.method}\n${t.method == "Google Meet" ? "Meeting link: " + t.link : t.method == "WhatsApp" ? "We will run the session with you on WhatsApp." : "Location: " + t.place}\n\nThank you!\nD-Clix Customer Success Team`;
};
function trainingTab(c) {
  const t = c.training;
  const card = (title, html) => `<div class="box"><h4>${title}</h4>${html}</div>`;
  const row = (k, v) => `<div class="between line"><span>${k}</span><b>${v}</b></div>`;
  const open = c.stage == 1 || c.stage == 2;
  if (!t)
    return `<div class="empty-state">${ic("cal", 40)}<p><b>No training scheduled yet.</b></p>${open ? `<p>Create a training schedule for this club.</p>${btn("+ Schedule Training", "tschedule", c.id, "pri")}` : "<p>Training is scheduled during onboarding.</p>"}</div>`;
  const when = `${fmt(t.date)}, ${t.start} – ${t.end}`;
  const online = t.method == "Google Meet";
  const message = inviteMessage(c);
  const details = card("Training Details", row("Topic", esc(t.topic)) + row("When", when) + row("Method", t.method) + row("Trainer", esc(t.trainer)) + (online ? row("Meet link", esc(t.link)) : t.method == "WhatsApp" ? "" : row("Location", esc(t.place))) + (open && !t.outcome ? `<p>${btn("Reschedule", "tschedule", c.id)}</p>` : ""));
  const invite = t.sent
    ? card("WhatsApp Invitation", row("Status", '<span class="b InProgress">Opened in WhatsApp</span>') + row("Sent by", esc(t.sent.by)) + row("Sent at", t.sent.at) + row("Message ID", t.sent.id))
    : card("Send Training Invitation", `<pre class="msg">${esc(message)}</pre>${row("Recipient", esc(TEST_PHONE || c.phone || "Choose a contact in WhatsApp"))}<p>${btn("Send Invitation", "tsend", c.id, "pri")}</p>`);
  const timeline = card("Training Timeline", `<p><b>Training scheduled</b><br>${when} (${t.method})</p>${t.sent ? `<p><b>Invitation sent</b><br>${t.sent.at} (WhatsApp, ${t.sent.id})</p>` : ""}${t.outcome ? `<p><b>${esc(t.outcome)}</b><br>${esc(t.remarks)}</p>` : ""}`);
  let result = "";
  if (t.outcome == "Completed Successfully")
    result = card("Training Completed", c.stage < 3 ? "<p>Finish the onboarding checklist before handover.</p>" : c.stage == 3 ? `<p>Ready to hand over this club.</p>${btn("Handover to Customer Success", "thandover", c.id, "pri")}` : "<p>Handed over to Customer Success.</p>");
  else if (open) result = card("Record Training Outcome", t.sent ? btn("Update Training Outcome", "toutcome", c.id, "pri") : "<p>Send the invitation first.</p>");
  return details + invite + result + timeline + '<p class="empty"><small>Demo only: Google Calendar is not connected. WhatsApp messages are sent by you from WhatsApp.</small></p>';
}

A.tschedule = (id) => {
  const c = club(id), old = c.training || {};
  modal(
    old.date ? "Reschedule Training" : "Schedule Training",
    pick("method", "Training method", ["Google Meet", "Physical Meeting", "WhatsApp"], old.method) +
      pick("topic", "Training topic", ["D-Clix System Training", "Registration and Attendance", "Fees and Payments", "Grading"], old.topic) +
      inp("date", "Date", "date", old.date || day(TODAY, 3)) +
      inp("start", "Start time", "time", old.start || "10:00") +
      inp("end", "End time", "time", old.end || "11:00") +
      pick("trainer", "Trainer", S.staff, old.trainer || c.staff) +
      `<p><a href="https://meet.google.com/new" target="_blank" rel="noopener">Create a new Google Meet</a>, then copy its link and paste it below.</p><label>Google Meet link (online training only)<input name="link" placeholder="https://meet.google.com/abc-defg-hij" pattern="(https://)?meet\\.google\\.com/[a-z]{3}\\x2d[a-z]{4}\\x2d[a-z]{3}(\\?.*)?" title="Paste a link like https://meet.google.com/abc-defg-hij" value="${esc(/demo/.test(old.link) ? "" : old.link || "")}"></label>` +
      `<p><button type="button" onclick="this.form.link.value='https://meet.google.com/abc-defg-hij'">Use demo link</button> <small class="empty">For testing only, not a real meeting.</small></p><label>Location (physical meeting only)<input name="place" value="${esc(old.place || "")}"></label>` +
      (old.date ? inp("why", "Reason for rescheduling") : ""),
    (f) => {
      if (f.end <= f.start) return toast("Not saved: end time must be after start time");
      const link = f.method == "Google Meet" ? f.link.trim().replace(/^(?=meet\.)/, "https://") : "";
      if (f.method == "Google Meet" && !link) return toast("Not saved: paste the Google Meet link");
      c.training = { ...f, place: f.place || "To be confirmed", link };
      S.sessions = S.sessions.filter((s) => !(s.id == id && s.training));
      S.sessions.push({ id, date: f.date, note: f.topic, training: true });
      log(c, `Training ${old.date ? "rescheduled" : "scheduled"}: ${fmt(f.date)} ${f.start} (${f.method})${f.why ? ". " + f.why : ""}`);
      toast("Training saved");
      const i = CHECKS[1].indexOf(TRAINING_ITEM);
      if (c.stage == 1 && !c.done.includes(i)) {
        c.done.push(i);
        (c.dates ||= {})[i] = TODAY;
        log(c, "Checked: " + TRAINING_ITEM + " (training scheduled)");
      }
    },
  );
};
A.tsend = (id) => {
  const c = club(id);
  const digits = (TEST_PHONE || c.phone || "").replace(/\D/g, "").replace(/^0/, "60");
  window.open(`https://wa.me/${digits}?text=${encodeURIComponent(inviteMessage(c))}`, "_blank", "noopener");
  c.training.sent = { by: c.training.trainer, at: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }), id: "WA-TEST-" + String(Date.now()).slice(-6) };
  log(c, "Training invitation opened in WhatsApp: " + c.training.sent.id);
  toast("Press Send in WhatsApp to deliver it");
};
A.toutcome = (id) =>
  modal("Update Training Outcome", pick("outcome", "Training outcome", ["Completed Successfully", "Needs Follow-up Session", "Club Did Not Attend"]) + inp("remarks", "Remarks"), (f) => {
    const c = club(id);
    Object.assign(c.training, f);
    log(c, `Training outcome: ${f.outcome}. ${f.remarks}`);
    toast("Outcome saved");
  });
A.thandover = (id) => {
  advance(club(id));
  ui.tab = 0;
};
render();
