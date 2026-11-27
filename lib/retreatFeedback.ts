import { randomBytes, createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

type Retreat = { id: string; group: string; date: string };
export type Feedback = { score: number; useful: string; improve: string };

const root = process.env.RETREAT_FEEDBACK_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "..", "tulpanov-ru-data", "retreat-feedback");
const validId = (id: string) => /^[A-Za-z0-9_-]{24}$/.test(id);
const folder = (id: string) => path.join(root, id);

export const formatRetreatDate = (date: string) =>
  new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

export async function createRetreat(group: string, date: string) {
  const id = randomBytes(18).toString("base64url");
  const retreat = { id, group, date };
  await fs.mkdir(root, { recursive: true, mode: 0o700 });
  await fs.mkdir(folder(id), { mode: 0o700 });
  await fs.writeFile(path.join(folder(id), "retreat.json"), JSON.stringify(retreat), { mode: 0o600 });
  return retreat;
}

export async function getRetreat(id: string): Promise<Retreat | null> {
  if (!validId(id)) return null;
  try {
    return JSON.parse(await fs.readFile(path.join(folder(id), "retreat.json"), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function files(dir: string) {
  try {
    return await fs.readdir(dir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function listRetreats() {
  const retreats = await Promise.all((await files(root)).map(getRetreat));
  return retreats.filter((r): r is Retreat => r !== null).sort((a, b) => b.date.localeCompare(a.date));
}

export async function readFeedback(id: string): Promise<(Feedback & { answerId: string })[]> {
  if (!validId(id)) return [];
  const names = (await files(folder(id))).filter((name) => /^[a-f0-9]{64}\.json$/.test(name));
  const answers = await Promise.all(names.map(async (name) => {
    try {
      const answer: Feedback = JSON.parse(await fs.readFile(path.join(folder(id), name), "utf8"));
      return { ...answer, answerId: name.slice(0, -5) };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }));
  return answers.filter(answer => answer !== null);
}

export async function saveFeedback(id: string, token: string, answer: Feedback) {
  const name = createHash("sha256").update(token).digest("hex") + ".json";
  const temp = path.join(folder(id), randomBytes(18).toString("hex") + ".tmp");
  await fs.writeFile(temp, JSON.stringify(answer), { flag: "wx", mode: 0o600 });
  try {
    await fs.link(temp, path.join(folder(id), name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  } finally {
    await fs.rm(temp, { force: true });
  }
}

export async function deleteRetreat(id: string) {
  if (!validId(id)) return;
  const removed = path.join(root, `.deleted-${id}`);
  try {
    await fs.rename(folder(id), removed);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await fs.rm(removed, { recursive: true, force: true });
}

export async function deleteFeedback(id: string, answerId: string) {
  if (!validId(id) || !/^[a-f0-9]{64}$/.test(answerId)) return;
  await fs.rm(path.join(folder(id), `${answerId}.json`), { force: true });
}
