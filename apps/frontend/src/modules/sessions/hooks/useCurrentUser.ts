import { useOutletContext } from 'react-router-dom';
import type { AuthUser } from '@/modules/auth/types';

export function useCurrentUser(): AuthUser {
  return useOutletContext<AuthUser>();
}
