import { useQuery } from "@tanstack/react-query";
import { authApi } from "./api";

/**
 * Sessão atual via GET /auth/me.
 * Não logado responde 403 sem corpo: qualquer erro aqui = sem sessão.
 */
export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
