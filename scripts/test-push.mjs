import { readFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { createClient } from "@supabase/supabase-js";
import { cert, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

const env = process.env;
let stage = "načítání registrací";
async function main() {
  const db = createClient(env.SUPABASE_URL || env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await db.from("fcm_tokens")
    .select("id,token,updated_at").order("updated_at", { ascending: false });
  if (error || !data.length) throw new Error();
  const target = process.argv[2];
  const checkOnly = target === "--check";
  const devices = checkOnly || target === "--all" ? data : data.filter(d => d.id.startsWith(target || "!"));
  if (!checkOnly && target !== "--all" && (!target || target.length < 8 || devices.length !== 1)) {
    for (const d of data) console.log(d.id.slice(0, 8), new Date(d.updated_at).toLocaleString("cs-CZ", { timeZone: "Europe/Prague" }));
    console.log("Vyber registraci: npm run test:push -- <id> nebo --all");
    if (target) process.exitCode = 1;
    return;
  }
  stage = "ověření projektu Firebase";
  const key = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    await readFile(env.GOOGLE_APPLICATION_CREDENTIALS, "utf8"));
  const projectId = env.FIREBASE_PROJECT_ID || JSON.parse(env.VITE_FIREBASE_CONFIG).projectId;
  if (!projectId || key.project_id !== projectId) throw new Error();
  const messaging = getMessaging(initializeApp({ credential: cert(key), projectId }));
  const payload = {
    tokens: devices.map(d => d.token),
    data: { tag: "love-test-" + Date.now() },
    webpush: { headers: { TTL: "120", Urgency: "high" } },
  };
  stage = "kontrola FCM";
  const check = await messaging.sendEachForMulticast(payload, true);
  console.log("Kontrola FCM:", check.successCount, "z", devices.length);
  check.responses.forEach((r, i) => {
    if (!r.success) console.error(devices[i].id.slice(0, 8), r.error?.code);
  });
  if (checkOnly) {
    if (check.failureCount) process.exitCode = 1;
    return;
  }
  if (!check.successCount) throw new Error();
  stage = "nastavení času odeslání";
  const at = process.argv[3];
  const sendAt = new Date(Date.now() + 120_000);
  if (at !== undefined) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(at)) throw new Error();
    process.env.TZ = "Europe/Prague";
    sendAt.setTime(Date.now());
    const [hour, minute] = at.split(":").map(Number);
    sendAt.setHours(hour, minute, 0, 0);
    if (sendAt.getTime() <= Date.now()) throw new Error();
  }
  console.log("Odeslání v", sendAt.toLocaleTimeString("cs-CZ", { timeZone: "Europe/Prague" }));
  await wait(sendAt.getTime() - Date.now());
  stage = "odesílání testu";
  console.log("Odesílám", new Date().toLocaleTimeString("cs-CZ", { timeZone: "Europe/Prague" }));
  const result = await messaging.sendEachForMulticast(payload);
  console.log("FCM přijalo:", result.successCount, "selhalo:", result.failureCount);
  result.responses.forEach((r, i) => {
    if (!r.success) console.error(devices[i].id.slice(0, 8), r.error?.code);
  });
  if (result.failureCount) process.exitCode = 1;
}
main().catch(error => {
  console.error("Test selhal při kroku", stage, error.code || "");
  process.exitCode = 1;
});
