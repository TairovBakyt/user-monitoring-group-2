import { useOutletContext } from "react-router-dom";
import type (AuthUser) from '../types';

export function useCurrentUser(): AuthUser {
  return useOutletContext<AuthUser>();
}
