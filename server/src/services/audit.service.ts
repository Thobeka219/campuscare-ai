import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';

/**
 * Best-effort audit logging. Failures are logged but never break the
 * user-facing request.
 */
export async function audit(
  action: string,
  entity: string,
  entityId?: string,
  detail?: Prisma.InputJsonValue,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: { action, entity, entityId, detail },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(
      JSON.stringify({
        time: new Date().toISOString(),
        level: 'error',
        message: 'Audit log write failed',
        action,
        entity,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}
