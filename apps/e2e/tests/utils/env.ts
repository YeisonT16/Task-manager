export function getEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export const E2E = {
  email: () => getEnv('E2E_EMAIL'),
  password: () => getEnv('E2E_PASSWORD'),
  account: () => getEnv('E2E_ACCOUNT_SLUG'),
};
