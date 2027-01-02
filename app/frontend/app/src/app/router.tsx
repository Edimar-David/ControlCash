import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./layout/AppLayout";
import { useSession } from "../features/auth/hooks";

const AuthPage = lazy(() =>
  import("../features/auth/pages/AuthPage").then((m) => ({ default: m.AuthPage })),
);
const DashboardPage = lazy(() =>
  import("../features/dashboard/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })),
);
const TransactionsPage = lazy(() =>
  import("../features/transactions/pages/TransactionsPage").then((m) => ({ default: m.TransactionsPage })),
);
const InstallmentsPage = lazy(() =>
  import("../features/installments/pages/InstallmentsPage").then((m) => ({ default: m.InstallmentsPage })),
);
const SubscriptionsPage = lazy(() =>
  import("../features/subscriptions/pages/SubscriptionsPage").then((m) => ({ default: m.SubscriptionsPage })),
);
const SimulatorPage = lazy(() =>
  import("../features/simulator/pages/SimulatorPage").then((m) => ({ default: m.SimulatorPage })),
);
const AnalysisPage = lazy(() =>
  import("../features/analysis/pages/AnalysisPage").then((m) => ({ default: m.AnalysisPage })),
);
const InvestmentsPage = lazy(() =>
  import("../features/investments/pages/InvestmentsPage").then((m) => ({ default: m.InvestmentsPage })),
);
const SettingsPage = lazy(() =>
  import("../features/settings/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);

function Loading() {
  return (
    <div className="phone">
      <div className="loading">Carregando…</div>
    </div>
  );
}

/** Só entra no app quem tem sessão válida (GET /auth/me). */
function Protected({ children }: { children: ReactNode }) {
  const session = useSession();
  if (session.isLoading) return <Loading />;
  if (!session.data) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Quem já está logado não precisa ver o login de novo. */
function PublicOnly({ children }: { children: ReactNode }) {
  const session = useSession();
  if (session.isLoading) return <Loading />;
  if (session.data) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function page(node: ReactNode) {
  return <Suspense fallback={<Loading />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/login" replace /> },
  {
    path: "/login",
    element: <PublicOnly>{page(<AuthPage />)}</PublicOnly>,
  },
  {
    element: (
      <Protected>
        <AppLayout />
      </Protected>
    ),
    children: [
      { path: "/dashboard", element: page(<DashboardPage />) },
      { path: "/transacoes", element: page(<TransactionsPage />) },
      { path: "/parcelas", element: page(<InstallmentsPage />) },
      { path: "/assinaturas", element: page(<SubscriptionsPage />) },
      { path: "/simulador", element: page(<SimulatorPage />) },
      { path: "/analise", element: page(<AnalysisPage />) },
      { path: "/investir", element: page(<InvestmentsPage />) },
      { path: "/configuracoes", element: page(<SettingsPage />) },
    ],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
