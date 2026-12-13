import 'server-only';
import { adminMessageKeys } from '@/lib/admin-message-keys';
import { isAdminAuthorized } from '@/server/auth/admin';
import { AdminHttpError } from './error';

function failure(message: string, status: number, fallbackCode: string) {
  const code = Object.hasOwn(adminMessageKeys, message)
    ? adminMessageKeys[message]
    : fallbackCode;
  return Response.json({ message, code }, { status });
}

/** Authenticate before consuming the body; preserve endpoint-specific error messages and statuses. */
export function adminHandler(
  fallback: string,
  handle: (request: Request) => Promise<Response>,
  options?: { malformedJsonStatus?: number; fallbackCode?: string },
) {
  return async (request: Request) => {
    if (!isAdminAuthorized(request)) {
      return failure('管理员口令未配置或不正确。', 401, 'invalidAdminPassword');
    }
    try {
      return await handle(request);
    } catch (error) {
      const message = error instanceof Error ? error.message : fallback;
      const status =
        error instanceof AdminHttpError
          ? error.status
          : error instanceof SyntaxError
            ? (options?.malformedJsonStatus ?? 500)
            : 500;
      const code =
        (error instanceof AdminHttpError && error.code) ||
        options?.fallbackCode ||
        adminMessageKeys[fallback] ||
        fallback;
      return failure(message, status, code);
    }
  };
}
