import { useOutletContext } from 'react-router-dom';
import type { AuthUser } from '../types';

// Текущий пользователь, которого ProtectedRoute передаёт через <Outlet context>
export function useCurrentUser() {
  return useOutletContext<AuthUser>();
}
