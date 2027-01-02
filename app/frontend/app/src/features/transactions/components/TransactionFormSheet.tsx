import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  transactionsApi,
  type Transaction,
  type TransactionType,
} from "../api";
import { Button } from "../../../shared/ui/Button";
import { Field } from "../../../shared/ui/Field";
import { Sheet } from "../../../shared/ui/Sheet";
import { ApiError } from "../../../shared/lib/apiClient";

type Props = {
  open: boolean;
  editing: Transaction | null;
  onClose: () => void;
};

/** Criar/editar lançamento. Salvar invalida lista e resumo do mês. */
export function TransactionFormSheet({ open, editing, onClose }: Props) {
  const queryClient = useQueryClient();
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setType(editing.type);
      setDescription(editing.description ?? "");
      setAmount(String(editing.amount).replace(".", ","));
      setCategory(editing.category ?? "");
      setDate(editing.date);
    } else {
      setType("EXPENSE");
      setDescription("");
      setAmount("");
      setCategory("");
      setDate(new Date().toISOString().slice(0, 10));
    }
  }, [open, editing]);

  const save = useMutation({
    mutationFn: () => {
      const value = Number(amount.replace(/\./g, "").replace(",", "."));
      const payload = {
        type,
        description: description.trim() || undefined,
        amount: value,
        category: category.trim() || undefined,
        date,
      };
      return editing
        ? transactionsApi.update(editing.id, payload)
        : transactionsApi.create(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await queryClient.invalidateQueries({ queryKey: ["summary"] });
      onClose();
    },
    onError: (e) =>
      setError(e instanceof ApiError ? e.message : "Não consegui salvar."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount.replace(/\./g, "").replace(",", "."));
    if (!value || value <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }
    save.mutate();
  }

  return (
    <Sheet
      open={open}
      title={editing ? "Editar lançamento" : "Novo lançamento"}
      subtitle="Receita ou despesa do mês, sem complicação."
      onClose={onClose}
    >
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Tipo</span>
          <select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="EXPENSE">Despesa</option>
            <option value="INCOME">Receita</option>
          </select>
        </label>
        <Field label="Valor (R$)" inputMode="decimal" required placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Field label="Descrição" maxLength={100} placeholder="Ex.: mercado, salário, aluguel" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Field label="Categoria" maxLength={50} placeholder="Ex.: alimentação, moradia" value={category} onChange={(e) => setCategory(e.target.value)} />
        <Field label="Data" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        {error && <p className="form__error">{error}</p>}
        <Button variant="black" block disabled={save.isPending}>
          {save.isPending ? "Salvando…" : editing ? "Salvar alterações" : "Adicionar"}
        </Button>
      </form>
    </Sheet>
  );
}
