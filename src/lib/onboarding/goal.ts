/**
 * What a visitor came for, picked on the landing page: plan the wedding
 * (the default) or go straight to the invitation. It travels as `?tujuan=`
 * through registration and onboarding, and decides where onboarding ends.
 */
export type Goal = "planner" | "undangan";

export function parseGoal(value: unknown): Goal {
  return value === "undangan" ? "undangan" : "planner";
}

/** Where a new account continues after registering. */
export function onboardingPath(goal: Goal): string {
  return goal === "undangan" ? "/onboarding?tujuan=undangan" : "/onboarding";
}
