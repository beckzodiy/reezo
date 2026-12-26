// Wakes the site up, because Cloudflare Pages has no timers. What there is to do is decided there: the reminders in
// src/lib/reminders.ts, the stories and unfinished messages in src/app/api/telegram/tasks.

/** Cloudflare allows 50 requests in one run */
const MAX_CALLS = 45;

export default {
  async scheduled(event, env) {
    const job = event.cron === env.REMINDERS_CRON ? "reminders" : "tasks";
    // The site believes whoever knows this key, because only its owner can write to the database
    const key = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO meta (key, value) VALUES ('timerKey', ?1) ON CONFLICT(key) DO UPDATE SET value = ?1").bind(key).run();

    let after = "";
    let sent = 0;
    for (let call = 0; call < MAX_CALLS && after !== null; call++) {
      const res = await fetch(env.SITE_URL + job, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-timer-key": key },
        body: JSON.stringify({ after }),
      });
      if (!res.ok) throw new Error(`The site answered ${res.status} to ${job}, call ${call + 1}`);
      const answer = await res.json();
      after = answer.next;
      sent += answer.sent ?? 0;
    }
    if (job === "reminders") console.log(`${sent} reminders sent`);
  },
};
