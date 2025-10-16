import { db } from './db';
import logger from './logger';

export interface AuditLogData {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  meta?: Record<string, unknown>;
}

/**
 * Create an audit log entry
 */
export async function createAuditLog(data: AuditLogData): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorId: data.actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        meta: data.meta || {},
      },
    });

    logger.info(
      {
        actor: data.actorId,
        action: data.action,
        entity: `${data.entityType}:${data.entityId}`,
      },
      'Audit log created'
    );
  } catch (error) {
    logger.error({ error, data }, 'Failed to create audit log');
  }
}

/**
 * Get audit logs for an entity
 */
export async function getEntityAuditLogs(entityType: string, entityId: string) {
  return await db.auditLog.findMany({
    where: {
      entityType,
      entityId,
    },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 100,
  });
}

/**
 * Get audit logs for an actor
 */
export async function getActorAuditLogs(actorId: string, limit: number = 50) {
  return await db.auditLog.findMany({
    where: {
      actorId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit,
  });
}
