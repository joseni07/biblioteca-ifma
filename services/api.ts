import Constants from "expo-constants";
import { Platform } from "react-native";

export type Livro = {
  id: number;
  titulo: string;
  autor: string;
  ano: number;
  categoria: string;
  nota: number;
  imagem: string;
  disponivel: boolean;
};

export type LivroEntrada = Omit<Livro, "id">;

// Descobre o IP do computador que está rodando o Expo, para o celular
// conseguir chegar na API (que roda nesse mesmo computador, porta 8000).
function descobrirUrlDaApi() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === "web") {
    const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
    return `http://${host}:8000`;
  }
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:8000`;
}

export const API_URL = descobrirUrlDaApi();

async function requisicao<T>(rota: string, opcoes: RequestInit = {}): Promise<T> {
  const controle = new AbortController();
  const tempoLimite = setTimeout(() => controle.abort(), 8000);

  let resposta: Response;
  try {
    resposta = await fetch(API_URL + rota, {
      ...opcoes,
      headers: { "Content-Type": "application/json" },
      signal: controle.signal,
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Verifique se ela está ligada e se o celular está na mesma rede."
    );
  } finally {
    clearTimeout(tempoLimite);
  }

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const detalhe = dados?.detail;
    if (typeof detalhe === "string") throw new Error(detalhe);
    if (Array.isArray(detalhe)) throw new Error("Dados inválidos. Confira os campos do formulário.");
    throw new Error(`Erro ${resposta.status} ao falar com a API.`);
  }
  if (dados === null) {
    throw new Error("A API mandou uma resposta inválida.");
  }
  return dados as T;
}

export async function listarLivros(filtros: { categoria?: string; busca?: string } = {}) {
  const parametros = new URLSearchParams();
  if (filtros.categoria) parametros.append("categoria", filtros.categoria);
  if (filtros.busca) parametros.append("busca", filtros.busca);
  const consulta = parametros.toString() ? `?${parametros}` : "";

  const dados = await requisicao<{ livros: Livro[] }>(`/livros${consulta}`);
  return dados.livros;
}

export async function listarCategorias() {
  const dados = await requisicao<{ categorias: string[] }>("/categorias");
  return dados.categorias;
}

export function buscarLivro(id: number) {
  return requisicao<Livro>(`/livros/${id}`);
}

export function cadastrarLivro(livro: LivroEntrada) {
  return requisicao<Livro>("/livros", {
    method: "POST",
    body: JSON.stringify(livro),
  });
}

export function atualizarLivro(id: number, livro: LivroEntrada) {
  return requisicao<Livro>(`/livros/${id}`, {
    method: "PUT",
    body: JSON.stringify(livro),
  });
}

export function excluirLivro(id: number) {
  return requisicao<{ mensagem: string }>(`/livros/${id}`, { method: "DELETE" });
}
