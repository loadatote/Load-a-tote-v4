function parseEmailList(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function serverOwnerEmails(): string[] {
  return parseEmailList(process.env.OWNER_EMAILS);
}

export function ownerAlertEmails(): string[] {
  const alerts = parseEmailList(process.env.OWNER_ALERT_EMAILS);
  return alerts.length ? alerts : serverOwnerEmails();
}

export function isOwnerEmail(email: string | null | undefined): boolean {
  return Boolean(email && serverOwnerEmails().includes(email.trim().toLowerCase()));
}
