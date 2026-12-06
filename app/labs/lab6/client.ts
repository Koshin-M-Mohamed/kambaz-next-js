import axios from "axios";
import { serverOrigin } from "./serverOrigin";

export type Todo = { _id: string; title: string; completed: boolean };
export type TodoFilter = "all" | "completed" | "active";
export type ConnectionStatus = { mongo: boolean; DATABASE_CONNECTION_STRING: string };
export type LabUser = { _id: string; username: string; firstName?: string; lastName?: string; role?: string };

function serverUrl(path: string) {
  if (!serverOrigin) throw new Error("Set NEXT_PUBLIC_HTTP_SERVER to the Chapter 6 server URL.");
  return serverOrigin + path;
}

export async function getStatus() {
  const { data } = await axios.get<ConnectionStatus>(serverUrl("/lab6/status"));
  return data;
}

export async function findTodos(filter: TodoFilter) {
  const { data } = await axios.get<Todo[]>(serverUrl("/lab6/todos"), {
    params: filter === "all" ? undefined : { completed: filter === "completed" },
  });
  return data;
}

export async function createTodo(title: string) {
  await axios.post(serverUrl("/lab6/todos"), { title });
}

export async function updateTodo(id: string, changes: Partial<Pick<Todo, "title" | "completed">>) {
  await axios.put(serverUrl(`/lab6/todos/${encodeURIComponent(id)}`), changes);
}

export async function deleteTodo(id: string) {
  await axios.delete(serverUrl(`/lab6/todos/${encodeURIComponent(id)}`));
}

export async function findUsers() {
  const { data } = await axios.get<LabUser[]>(serverUrl("/api/users"));
  return data;
}
