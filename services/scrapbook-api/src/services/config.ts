export interface AppConfig {
  databaseUrl: string;
  storageConnectionString: string;
  entraClientId: string;
  entraTenantId: string;
  nodeEnv: string;
  port: number;
}

export function loadConfig(): AppConfig {
  const required: Record<string, string | undefined> = {
    DATABASE_URL: process.env.DATABASE_URL,
    STORAGE_CONNECTION_STRING: process.env.STORAGE_CONNECTION_STRING,
  };

  const missing = Object.entries(required)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return {
    databaseUrl: process.env.DATABASE_URL!,
    storageConnectionString: process.env.STORAGE_CONNECTION_STRING!,
    entraClientId: process.env.ENTRA_CLIENT_ID ?? '',
    entraTenantId: process.env.ENTRA_TENANT_ID ?? '',
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '7071', 10),
  };
}
