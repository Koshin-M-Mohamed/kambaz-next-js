"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as client from "./client";
import { serverOrigin } from "./serverOrigin";

export default function Lab6() {
  const [status, setStatus] = useState<client.ConnectionStatus>();
  const [connectionFailed, setConnectionFailed] = useState(false);
  const [users, setUsers] = useState<client.LabUser[]>();
  const [usersFailed, setUsersFailed] = useState(false);
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [filter, setFilter] = useState<client.TodoFilter>("all");
  const [refresh, setRefresh] = useState(0);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [todoError, setTodoError] = useState("");

  useEffect(() => {
    if (!serverOrigin) return;
    let active = true;
    client.getStatus().then(
      (value) => { if (active) setStatus(value); },
      () => { if (active) setConnectionFailed(true); },
    );
    client.findUsers().then(
      (value) => { if (active) setUsers(value); },
      () => { if (active) setUsersFailed(true); },
    );
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!serverOrigin) return;
    let active = true;
    client.findTodos(filter).then(
      (value) => {
        if (active) {
          setTodos(value);
          setTodoError("");
        }
      },
      () => { if (active) setTodoError("Could not load todos."); },
    );
    return () => { active = false; };
  }, [filter, refresh]);

  async function changeTodo(write: () => Promise<void>) {
    setSaving(true);
    setTodoError("");
    try {
      await write();
      setRefresh((count) => count + 1);
      return true;
    } catch {
      setTodoError("Could not save the todo change.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.trim();
    if (!title || saving) return;

    const saved = await changeTodo(() => editingId
      ? client.updateTodo(editingId, { title })
      : client.createTodo(title));
    if (saved) {
      setDraft("");
      setEditingId(undefined);
    }
  }

  return (
    <div id="wd-lab6">
      <h2>Lab 6: MongoDB</h2>

      <section id="wd-lab6-connection">
        <h3>MongoDB Connection</h3>
        {serverOrigin ? (
          <p>Server: <a href={serverOrigin}>{serverOrigin}</a></p>
        ) : (
          <p>Set <code>NEXT_PUBLIC_HTTP_SERVER</code> to connect to the Chapter 6 server.</p>
        )}
        {status && (
          <ul>
            <li>MongoDB: {status.mongo ? "Connected" : "Disconnected"}</li>
            <li>Database connection setting: {status.DATABASE_CONNECTION_STRING === "configured" ? "Configured" : "Not configured"}</li>
          </ul>
        )}
        {serverOrigin && !status && !connectionFailed && <p>Checking the connection...</p>}
        {connectionFailed && <p role="alert">Could not read the connection status.</p>}
      </section>

      <section id="wd-lab6-todos">
        <h3>Todos</h3>
        <form onSubmit={saveTodo}>
          <label htmlFor="wd-lab6-todo-title">Todo title</label>{" "}
          <input
            id="wd-lab6-todo-title"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={saving || !serverOrigin}
            required
          />{" "}
          <button type="submit" disabled={saving || !serverOrigin}>
            {editingId ? "Save todo" : "Add todo"}
          </button>
          {editingId && (
            <button type="button" disabled={saving} onClick={() => { setEditingId(undefined); setDraft(""); }}>
              Cancel
            </button>
          )}
        </form>
        <label htmlFor="wd-lab6-todo-filter">Show</label>{" "}
        <select
          id="wd-lab6-todo-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value as client.TodoFilter)}
          disabled={saving || !serverOrigin}
        >
          <option value="all">All todos</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        {todoError && <p role="alert">{todoError}</p>}
        <ul>
          {todos.map((todo) => (
            <li key={todo._id}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  disabled={saving}
                  onChange={() => void changeTodo(() => client.updateTodo(todo._id, { completed: !todo.completed }))}
                />{" "}
                {todo.title}
              </label>{" "}
              <button type="button" disabled={saving} onClick={() => { setEditingId(todo._id); setDraft(todo.title); }}>
                Edit
              </button>{" "}
              <button type="button" disabled={saving} onClick={() => void changeTodo(() => client.deleteTodo(todo._id))}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section id="wd-lab6-users">
        <h3>Users</h3>
        {serverOrigin && !users && !usersFailed && <p>Loading users...</p>}
        {usersFailed && <p role="alert">Could not load users.</p>}
        {users && (
          <ul>
            {users.map((user) => (
              <li key={user._id}>
                {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.username}
                {user.role ? ` (${user.role})` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
