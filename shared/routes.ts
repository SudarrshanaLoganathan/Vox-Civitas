import { z } from 'zod';
import { insertComplaintSchema, complaints, users } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  complaints: {
    list: {
      method: 'GET' as const,
      path: '/api/complaints',
      responses: {
        200: z.array(z.custom<typeof complaints.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/complaints/:id',
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/complaints',
      input: insertComplaintSchema,
      responses: {
        201: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/complaints/:id/status',
      input: z.object({ status: z.enum(['pending', 'in_progress', 'resolved', 'rejected']) }),
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    assign: {
      method: 'PATCH' as const,
      path: '/api/complaints/:id/assign',
      input: z.object({ assignedToUsername: z.string() }),
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/complaints/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: z.object({
          total: z.number(),
          byStatus: z.record(z.number()),
          byCategory: z.record(z.number()),
          avgSentiment: z.number(),
        }),
      },
    },
  },
  evaluation: {
    get: {
      method: 'GET' as const,
      path: '/api/evaluation-metrics',
      responses: {
        200: z.object({
          accuracy: z.number(),
          precision: z.number(),
          recall: z.number(),
          f1Score: z.number(),
          baselineAccuracy: z.number(),
          baselinePrecision: z.number(),
          confusionMatrix: z.string(),
        }),
      },
    },
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users',
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    updateRole: {
      method: 'PATCH' as const,
      path: '/api/users/:id/role',
      input: z.object({
        role: z.enum(['citizen', 'authority', 'admin']),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
