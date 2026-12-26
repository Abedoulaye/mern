import { apiFetch } from "./api";
import type { Todo } from "../types"

export async function getTodos(): Promise<Todo[]> {
  return apiFetch("/todos");
}

export async function getTodo(id: number): Promise<Todo> {
  return apiFetch(`/todos/${id}`);
}

export async function createTodo(
  todo: Omit<Todo, "id">, // this paremeter is Product type with "id" from the interface removed, since we are creating a new product we don't mention id, the backend does that
): Promise<Todo> {
  return apiFetch("/todos", {
    method: "POST",
    body: JSON.stringify(todo),
  });
}

export async function updateTodo(
  id: number,
  todo: Omit<Todo, "id">,
): Promise<Todo> {
  return apiFetch(`/todos/${id}`, {
    method: "PUT",
    body: JSON.stringify(todo),
  });
}

export async function deleteTodo(id: number): Promise<void> {
  return apiFetch(`/notes/${id}`, {
    method: "DELETE",
  });
}
