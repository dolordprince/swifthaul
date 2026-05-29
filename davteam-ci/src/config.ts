export const config = {
  base: process.env.DAVTEAM_BASE ?? "https://8080-cs-1064105440175-default.cs-europe-west1-onse.cloudshell.dev",
  apiKey: process.env.DAVTEAM_KEY ?? "davteam-secret-2024",
  pollMs: 3000,
  timeoutMs: 300_000,
} as const;
