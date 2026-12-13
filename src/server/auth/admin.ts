import 'server-only';
import { getAdminPassword } from '@/server/env';

export function isAdminAuthorized(request: Request): boolean {
  const password = getAdminPassword();

  if (!password) {
    return false;
  }

  return request.headers.get('x-admin-token') === password;
}
