export function publicAuthError(message: string | undefined, fallback: string) {
  if (!message) return fallback;
  const lower = message.toLowerCase();
  if (lower.includes("already") || lower.includes("registered") || lower.includes("exists")) {
    return "Could not create the account. Try logging in or resetting the password.";
  }
  if (lower.includes("invalid login") || lower.includes("invalid credentials")) {
    return "Email or password is incorrect.";
  }
  if (lower.includes("email not confirmed")) {
    return "Confirm your email before signing in.";
  }
  return fallback;
}

export function passwordIssues(password: string) {
  const issues: string[] = [];
  if (password.length < 8) issues.push("At least 8 characters");
  if (!/[A-Za-z]/.test(password)) issues.push("One letter");
  if (!/[0-9]/.test(password)) issues.push("One number");
  return issues;
}
