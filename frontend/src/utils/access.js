export function resolveSubscriptionTier(session) {
  const premiumVerified = Boolean(
    session?.premiumVerified
    || session?.subscription?.verified
    || session?.subscriptionVerified
  );
  const candidates = [
    session?.subscriptionTier,
    session?.tier,
    session?.plan,
    session?.subscription,
    session?.subscription?.tier,
    session?.membership,
  ];

  const match = candidates.find((value) => typeof value === "string" && value.trim());
  const normalized = match?.trim().toLowerCase();

  if (normalized === "premium") return premiumVerified ? "premium" : "basic";
  if (normalized === "basic") return "basic";

  return "basic";
}

export function resolveUserRole(session) {
  const candidates = [
    session?.role,
    session?.accountType,
    session?.userRole,
    session?.user?.role,
  ];

  const match = candidates.find((value) => typeof value === "string" && value.trim());
  const normalized = match?.trim().toLowerCase();

  if (normalized === "owner" || normalized === "admin") return "owner";
  return "customer";
}

export function isPremiumSession(session) {
  return resolveSubscriptionTier(session) === "premium";
}

export function getDefaultLandingPath(session) {
  return resolveUserRole(session) === "owner" ? "/owner/dashboard" : "/dashboard";
}
