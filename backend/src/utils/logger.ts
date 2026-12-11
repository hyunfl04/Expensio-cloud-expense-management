const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'jwt',
  'authorization',
  'presignedUrl',
  'uploadUrl',
  'downloadUrl',
]);

function redactObject(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactObject);
  }
  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(key)) {
        output[key] = '[REDACTED]';
      } else {
        output[key] = redactObject(val);
      }
    }
    return output;
  }
  return value;
}

export const logger = {
  info(message: string, meta?: unknown) {
    console.log(
      JSON.stringify({
        level: 'INFO',
        timestamp: new Date().toISOString(),
        message,
        ...(meta !== undefined ? { meta: redactObject(meta) } : {}),
      })
    );
  },
  warn(message: string, meta?: unknown) {
    console.warn(
      JSON.stringify({
        level: 'WARN',
        timestamp: new Date().toISOString(),
        message,
        ...(meta !== undefined ? { meta: redactObject(meta) } : {}),
      })
    );
  },
  error(message: string, meta?: unknown) {
    console.error(
      JSON.stringify({
        level: 'ERROR',
        timestamp: new Date().toISOString(),
        message,
        ...(meta !== undefined ? { meta: redactObject(meta) } : {}),
      })
    );
  },
};
