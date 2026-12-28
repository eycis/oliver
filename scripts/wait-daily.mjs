import { appendFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { preparationDelay } from "./delivery.mjs";

const delay = preparationDelay(new Date());
if (delay === null) {
  console.log("Outside the Prague preparation and delivery window.");
} else {
  console.log(`Starting setup in ${Math.ceil(delay / 1000)} seconds.`);
  await wait(delay);
  await appendFile(process.env.GITHUB_OUTPUT, "ready=true\n");
}
