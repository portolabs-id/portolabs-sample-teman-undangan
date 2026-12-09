/**
 * What a visitor came for, picked on the landing page: plan the wedding
 * (the default) or go straight to the invitation. It travels as `?tujuan=`
 * through registration and onboarding, and decides where onboarding ends.
 */
export type Goal = "planner" | "undangan";

export function parseGoal(value: unknown): Goal {
  return value === "undangan" ? "undangan" : "planner";
}

/** Where a new account continues after registering, carrying the theme picked on `/tema` if any. */
export function onboardingPath(goal: Goal, theme?: string): string {
  const query = new URLSearchParams();
  if (goal === "undangan") query.set("tujuan", "undangan");
  if (theme) query.set("tema", theme);
  const search = query.toString();
  return search ? `/onboarding?${search}` : "/onboarding";
}
