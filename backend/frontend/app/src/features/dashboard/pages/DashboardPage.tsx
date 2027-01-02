import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { transactionsApi, type Transaction } from "../../transactions/api";
import { TransactionFormSheet } from "../../transactions/components/TransactionFormSheet";
import { useSession } from "../../auth/hooks";
import { currentMonthYear, formatDate, formatMoney } from "../../../shared/lib/format";

/** Início do app: saldo do mês, receitas, despesas e últimos lançamentos. */
export function DashboardPage() {
  const { month, year } = currentMonthYear();
  const session = useSession();
  const [formOpen, setFormOpen] = useState(false);

  const summary = useQuery({
    queryKey: ["summary", month, year],
    queryFn: () => transactionsApi.summary(month, year),
  });
  const recent = useQuery({
    queryKey: ["transactions", month, year],
    queryFn: () => transactionsApi.list(month, year, 0, 5),
  });

  const firstName = session.data?.name?.split(" ")[0] ?? "";

  return (
    <main className="page">
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="brand"><span className="brand__dot" /> ControlCash</span>
        <Link to="/configuracoes" aria-label="Configurações" style={{ textDecoration: "none", fontSize: 22 }}>⚙️</Link>
      </header>

      <h1 className="page__title" style={{ marginTop: 24 }}>
        Olá{firstName ? `, ${firstName}` : ""}
      </h1>
      <p className="page__sub">Seu mês em um olhar.</p>

      <section className="panel">
        <span className="panel__label">Saldo do mês</span>
        <strong className="panel__value">
          {summary.data ? formatMoney(summary.data.totalBalance) : "—"}
        </strong>
        <p className="panel__note">
          {summary.data
            ? `${summary.data.totalTransactions} lançamento(s) neste mês.`
            : "Carregando seu resumo…"}
        </p>
      </section>

      <div className="cards">
        <div className="card">
          <span className="card__label">Receitas</span>
          <strong className="card__value money--in">
            {summary.data ? formatMoney(summary.data.totalIncome) : "—"}
          </strong>
        </div>
        <div className="card">
          <span className="card__label">Despesas</span>
          <strong className="card__value">
            {summary.data ? formatMoney(summary.data.totalExpense) : "—"}
          </strong>
        </div>
      </div>

      <h2 className="section-title">Últimos lançamentos</h2>
      {recent.data && recent.data.content.length > 0 ? (
        <div className="list">
          {recent.data.content.map((t: Transaction) => (
            <div className="list__item" key={t.id}>
              <div>
                <strong>{t.description || t.category || "Lançamento"}</strong>
                <small>{t.category ? `${t.category} · ` : ""}{formatDate(t.date)}</small>
              </div>
              <span className={t.type === "INCOME" ? "money--in" : "money--out"}>
                {t.type === "INCOME" ? "+" : "−"} {formatMoney(t.amount)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty">
          Nenhum lançamento neste mês ainda. Toque no + e registre sua
          primeira receita ou despesa.
        </p>
      )}

      <p style={{ marginTop: 18 }}>
        <Link to="/transacoes">Ver todos os lançamentos →</Link>
      </p>

      <button className="fab" aria-label="Novo lançamento" onClick={() => setFormOpen(true)}>+</button>
      <TransactionFormSheet open={formOpen} editing={null} onClose={() => setFormOpen(false)} />
    </main>
  );
}
