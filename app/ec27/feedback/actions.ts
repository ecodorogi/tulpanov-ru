"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { createRetreat } from "@/lib/retreatFeedback";

export async function createFeedbackLink(form: FormData) {
  await requireAdmin();
  const group = String(form.get("group") ?? "").trim();
  const date = String(form.get("date") ?? "");
  const day = new Date(date);
  if (!group || group.length > 120 || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    redirect("/ec27/feedback?error=invalid");
  }

  const retreat = await createRetreat(group, date);
  redirect(`/ec27/feedback?created=${retreat.id}#${retreat.id}`);
}
