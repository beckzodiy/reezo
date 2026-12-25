// Lets the bot remind students of their lessons. Who gets which message is decided in src/lib/reminders.ts.

/** Cloudflare allows 50 requests in one run */
const MAX_CALLS = 45;

export default {
  async scheduled(_event, env) {
    // The site believes whoever knows this key, because only its owner can write to the database
    const key = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO meta (key, value) VALUES ('timerKey', ?1) ON CONFLICT(key) DO UPDATE SET value = ?1").bind(key).run();

    let after = "";
    let sent = 0;
    for (let call = 0; call < MAX_CALLS && after !== null; call++) {
      const res = await fetch(env.REMINDERS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-timer-key": key },
        body: JSON.stringify({ after }),
      });
      if (!res.ok) throw new Error(`The site answered ${res.status} after ${sent} reminders`);
      const answer = await res.json();
      after = answer.next;
      sent += answer.sent;
    }
    console.log(`${sent} reminders sent`);
  },
};
