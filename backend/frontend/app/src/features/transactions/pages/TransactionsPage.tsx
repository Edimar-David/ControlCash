import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { transactionsApi, type Transaction } from "../api";
import { TransactionFormSheet } from "../components/TransactionFormSheet";
import { currentMonthYear, formatDate, formatMoney } from "../../../shared/lib/format";

/** Lista do mês com criar, editar e excluir. */
export function TransactionsPage() {
  const { month, year } = currentMonthYear();
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const list = useQuery({
    queryKey: ["transactions", month, year],
    queryFn: () => transactionsApi.list(month, year),
  });

  const remove = useMutation({
    mutationFn: (id: number) => transactionsApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
  });

  return (
    <main className="page">
      <h1 className="page__title">Lançamentos</h1>
      <p className="page__sub">Receitas e despesas deste mês.</p>

      <div className="list" style={{ marginTop: 22 }}>
        {list.data?.content.map((t) => (
          <div className="list__item" key={t.id}>
            <div>
              <strong>{t.description || t.category || "Lançamento"}</strong>
              <small>{t.category ? `${t.category} · ` : ""}{formatDate(t.date)}</small>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className={t.type === "INCOME" ? "money--in" : "money--out"}>
                {t.type === "INCOME" ? "+" : "−"} {formatMoney(t.amount)}
              </span>
              <div>
                <button className="link" onClick={() => { setEditing(t); setFormOpen(true); }}>Editar</button>
                <button
                  className="link"
                  onClick={() => {
                    if (window.confirm("Excluir este lançamento?")) remove.mutate(t.id);
                  }}
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        ))}
        {list.data && list.data.content.length === 0 && (
          <p className="empty">Nada por aqui neste mês. Toque no + para adicionar.</p>
        )}
        {list.isLoading && <p className="empty">Carregando…</p>}
      </div>

      <button
        className="fab"
        aria-label="Novo lançamento"
        onClick={() => { setEditing(null); setFormOpen(true); }}
      >
        +
      </button>
      <TransactionFormSheet
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
      />
    </main>
  );
}
