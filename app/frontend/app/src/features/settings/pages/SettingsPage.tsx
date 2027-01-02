import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../../auth/api";
import { useSession } from "../../auth/hooks";
import { Button } from "../../../shared/ui/Button";

/** Configurações básicas da v1: quem está logado e sair. */
export function SettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = useSession();

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="page">
      <h1 className="page__title">Configurações</h1>
      <p className="page__sub">
        {session.data ? `Logado como ${session.data.name}.` : "Sua conta."}
      </p>
      <div style={{ marginTop: 28 }}>
        <Button variant="ghost" block onClick={() => void logout()}>
          Sair da conta
        </Button>
      </div>
    </main>
  );
}
