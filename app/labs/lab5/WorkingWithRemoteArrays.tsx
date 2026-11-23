"use client";

import { useState } from "react";

export default function WorkingWithRemoteArrays() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1",
    title: "",
    description: "",
    completed: false,
  });
  const linkClassName = "rounded bg-blue-600 px-3 py-2 text-white";
  const inputClassName = "ml-2 rounded border px-2 py-1";

  return (
    <div className="mt-4 space-y-3">
      <h4>Working with Remote Arrays</h4>
      <div className="flex flex-wrap gap-2">
        <a id="wd-retrieve-todos" className={linkClassName} href={API}>
          Get Todos
        </a>
        <a
          id="wd-retrieve-completed-todos"
          className={linkClassName}
          href={`${API}?completed=true`}
        >
          Get Completed Todos
        </a>
        <a id="wd-create-todo" className={linkClassName} href={`${API}/create`}>
          Create Todo
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label>
          Todo ID
          <input
            id="wd-todo-id"
            className={inputClassName}
            value={todo.id}
            onChange={(event) => setTodo({ ...todo, id: event.target.value })}
          />
        </label>
        <a
          id="wd-retrieve-todo-by-id"
          className={linkClassName}
          href={`${API}/${todo.id}`}
        >
          Get Todo by ID
        </a>
        <a
          id="wd-remove-todo"
          className={linkClassName}
          href={`${API}/${todo.id}/delete`}
        >
          Remove Todo with ID = {todo.id}
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label>
          Title
          <input
            className={inputClassName}
            value={todo.title}
            onChange={(event) => setTodo({ ...todo, title: event.target.value })}
          />
        </label>
        <a
          id="wd-update-todo-title"
          className={linkClassName}
          href={`${API}/${todo.id}/title/${todo.title}`}
        >
          Update Todo
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label>
          Description
          <input
            className={inputClassName}
            value={todo.description}
            onChange={(event) => setTodo({ ...todo, description: event.target.value })}
          />
        </label>
        <a
          id="wd-update-todo-description"
          className={linkClassName}
          href={`${API}/${todo.id}/description/${todo.description}`}
        >
          Describe Todo ID = {todo.id}
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={(event) => setTodo({ ...todo, completed: event.target.checked })}
          />
          Completed
        </label>
        <a
          id="wd-update-todo-completed"
          className={linkClassName}
          href={`${API}/${todo.id}/completed/${todo.completed}`}
        >
          Update Completed for Todo ID = {todo.id}
        </a>
      </div>
    </div>
  );
}
