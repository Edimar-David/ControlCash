const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
};

/**
 * Cliente único da API. Toda chamada passa por aqui:
 * cookie access_token (credentials include), JSON e erro padronizado.
 * Nenhuma tela deve chamar fetch direto.
 */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Não consegui falar com o backend. Confira se ele está rodando e se o CORS libera esta origem.",
      0,
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    /* respostas 204/400 sem corpo */
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : response.status === 400
          ? "Dados inválidos ou código incorreto. Confira e tente de novo."
          : "Algo deu errado. Tente de novo.";
    throw new ApiError(message, response.status);
  }

  return data as T;
}
