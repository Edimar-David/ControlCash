import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api";
import { OtpInput } from "../components/OtpInput";
import { Button } from "../../../shared/ui/Button";
import { Field } from "../../../shared/ui/Field";
import { Sheet } from "../../../shared/ui/Sheet";
import { ApiError } from "../../../shared/lib/apiClient";

type View = "hero" | "login" | "register" | "otp" | "forgot" | "reset";

/**
 * Fluxo de entrada: hero com a imagem das dunas e folhas que sobem.
 * A landing manda para /login (entrar) ou /login?mode=cadastro (criar conta).
 * Sucesso em login/cadastro leva para o app (/dashboard).
 */
export function AuthPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const [view, setView] = useState<View>(() => {
    if (params.get("mode") === "cadastro") return "register";
    // Desktop (visual do front antigo): formulário já aberto.
    // Mobile: hero primeiro, folha sobe ao tocar.
    return window.matchMedia("(min-width: 961px)").matches ? "login" : "hero";
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  function open(next: View) {
    setError("");
    setNotice("");
    setView(next);
  }

useEffect(() => {
  const mq = window.matchMedia("(min-width: 961px)");
  const onChange = () => {
    setView((current) =>
      mq.matches && current === "hero" ? "login" : current,
    );
  };
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Algo deu errado. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  async function enterApp() {
    await queryClient.invalidateQueries({ queryKey: ["session"] });
    navigate("/dashboard", { replace: true });
  }

  const submitLogin = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await authApi.login({ email, password });
      await enterApp();
    });
  };

  const submitRegister = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await authApi.register({ name, email, password });
      setCode("");
      open("otp");
      setNotice(`Enviamos um código de 6 dígitos para ${email}.`);
    });
  };

  const submitOtp = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await authApi.verifyOtp({ email, code });
      await enterApp();
    });
  };

  const submitForgot = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await authApi.forgotPassword(email);
      setCode("");
      open("reset");
      setNotice(`Se o e-mail existir, o código chegou em ${email}.`);
    });
  };

  const submitReset = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await authApi.resetPassword({ email, code, newPassword: password });
      open("login");
      setNotice("Senha trocada. Entre com a nova senha.");
    });
  };

  return (
    <div className={`phone auth-phone${view !== "hero" ? " sheet-open" : ""}`}>
      <main className="hero">
        <img className="hero__img" src="/hero.jpg" alt="" />
        <div className="hero__veil" />
        <header className="brand">
          <span className="brand__dot" /> ControlCash
        </header>
        <div className="hero__copy">
          <h1 className="hero__title">
            ENTROU.
            <br />
            SAIU.
            <br />
            SOBROU.
          </h1>
          <p className="hero__sub">
            Veja quanto do seu salário já está comprometido com parcelas e
            assinaturas — sem conectar seu banco.
          </p>
        </div>
        <div className="hero__actions">
          <Button block onClick={() => open("register")}>
            Criar conta grátis
          </Button>
          <Button variant="ghost" block onClick={() => open("login")}>
            Já tenho conta
          </Button>
        </div>
      </main>

      <div
        className={`backdrop${view !== "hero" ? " show" : ""}`}
        onClick={() => open("hero")}
      />

      <Sheet
        open={view === "login"}
        tone="dark"
        title="Bem-vindo de volta"
        subtitle="Entre para ver seus compromissos do mês."
        onClose={() => open("hero")}
      >
        <form className="form" onSubmit={submitLogin}>
          {notice && <p className="form__error" style={{ color: "var(--green)", background: "rgba(47,191,113,.12)" }}>{notice}</p>}
          <Field label="E-mail" type="email" required autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Senha" type="password" required autoComplete="current-password" placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="form__error">{error}</p>}
          <Button block disabled={busy}>{busy ? "Entrando…" : "Entrar"}</Button>
        </form>
        <div className="sheet__foot">
          <button className="link" onClick={() => open("forgot")}>Esqueci minha senha</button>
          <br />
          Ainda não tem conta?{" "}
          <button className="link" onClick={() => open("register")}>Criar conta</button>
        </div>
      </Sheet>

      <Sheet
        open={view === "register"}
        title="Criar sua conta"
        subtitle="Grátis, sem conectar banco. Você confirma o e-mail com um código."
        onClose={() => open("hero")}
      >
        <form className="form" onSubmit={submitRegister}>
          <Field label="Nome" required autoComplete="name" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="E-mail" type="email" required autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Senha" type="password" required autoComplete="new-password" placeholder="Crie uma senha" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="form__error">{error}</p>}
          <Button variant="black" block disabled={busy}>{busy ? "Criando…" : "Criar conta"}</Button>
        </form>
        <div className="sheet__foot">
          Já tem conta?{" "}
          <button className="link" onClick={() => open("login")}>Entrar</button>
        </div>
      </Sheet>

      <Sheet
        open={view === "otp"}
        title="Confirme seu e-mail"
        subtitle={notice || `Digite o código de 6 dígitos enviado para ${email}.`}
        onClose={() => open("register")}
      >
        <form className="form" onSubmit={submitOtp}>
          <OtpInput value={code} onChange={setCode} />
          {error && <p className="form__error">{error}</p>}
          <Button variant="black" block disabled={busy || code.length < 6}>
            {busy ? "Confirmando…" : "Confirmar e entrar"}
          </Button>
        </form>
        <div className="sheet__foot">
          Não chegou? Confira o spam. O reenvio de código de cadastro
          ainda não existe no backend.
        </div>
      </Sheet>

      <Sheet
        open={view === "forgot"}
        title="Esqueci minha senha"
        subtitle="Informe seu e-mail e enviamos um código para trocar a senha."
        onClose={() => open("login")}
      >
        <form className="form" onSubmit={submitForgot}>
          <Field label="E-mail" type="email" required autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <p className="form__error">{error}</p>}
          <Button variant="black" block disabled={busy}>{busy ? "Enviando…" : "Enviar código"}</Button>
        </form>
      </Sheet>

      <Sheet
        open={view === "reset"}
        title="Nova senha"
        subtitle={notice || "Digite o código recebido e a nova senha."}
        onClose={() => open("forgot")}
      >
        <form className="form" onSubmit={submitReset}>
          <OtpInput value={code} onChange={setCode} />
          <Field label="Nova senha" type="password" required autoComplete="new-password" placeholder="Crie a nova senha" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="form__error">{error}</p>}
          <Button variant="black" block disabled={busy || code.length < 6}>
            {busy ? "Trocando…" : "Trocar senha"}
          </Button>
        </form>
        <div className="sheet__foot">
          <button className="link" onClick={() => void run(async () => { await authApi.forgotPassword(email); setNotice("Código reenviado."); })}>
            Reenviar código
          </button>
        </div>
      </Sheet>
    </div>
  );
}
