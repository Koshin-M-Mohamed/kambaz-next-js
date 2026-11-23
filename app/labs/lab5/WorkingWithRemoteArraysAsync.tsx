"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  editing?: boolean;
};

export default function WorkingWithRemoteArraysAsync() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchTodos = async () => {
    setTodos(await client.fetchTodos());
  };

  const removeTodo = async (todo: Todo) => {
    setTodos(await client.removeTodo(todo));
  };

  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };

  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({
      title: "New Posted Todo",
      completed: false,
    });
    setTodos((current) => [...current, newTodo]);
  };

  const deleteTodo = async (todo: Todo) => {
    setErrorMessage(null);
    try {
      await client.deleteTodo(todo);
      setTodos((current) => current.filter((t) => t.id !== todo.id));
    } catch (error) {
      const message = isAxiosError<{ message?: unknown }>(error)
        ? error.response?.data?.message
        : undefined;
      setErrorMessage(typeof message === "string" ? message : "Unable to delete Todo");
    }
  };

  const editTodo = (todo: Todo) => {
    setTodos((current) =>
      current.map((t) => (t.id === todo.id ? { ...t, editing: true } : t))
    );
  };

  const updateTodo = async (todo: Todo) => {
    setErrorMessage(null);
    try {
      const payload = { id: todo.id, title: todo.title, completed: todo.completed };
      await client.updateTodo(payload);
      setTodos((current) =>
        current.map((t) => (t.id === todo.id ? todo : t))
      );
    } catch (error) {
      const message = isAxiosError<{ message?: unknown }>(error)
        ? error.response?.data?.message
        : undefined;
      setErrorMessage(typeof message === "string" ? message : "Unable to update Todo");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- State updates after the HTTP request resolves.
    fetchTodos();
  }, []);

  return (
    <div className="mt-4 space-y-2">
      <h4>Working with Arrays Asynchronously</h4>
      <div className="flex items-center gap-2">
        <h5>Todos</h5>
        <FaPlusCircle
          onClick={createNewTodo}
          id="wd-create-todo"
          className="cursor-pointer text-green-600"
        />
        <FaPlusCircle
          onClick={postNewTodo}
          id="wd-post-todo"
          className="cursor-pointer text-blue-600"
        />
      </div>
      {errorMessage && (
        <p id="wd-todo-error-message" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <ul className="space-y-2">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                aria-label={`Completed: ${todo.title}`}
                checked={todo.completed}
                onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })}
              />
              {!todo.editing && (
                <span className={todo.completed ? "line-through" : undefined}>{todo.title}</span>
              )}
            </label>
            {todo.editing ? (
              <input
                aria-label="Todo title"
                className="rounded border px-2 py-1"
                defaultValue={todo.title}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateTodo({ ...todo, title: e.currentTarget.value, editing: false });
                  }
                }}
              />
            ) : (
              <button type="button" aria-label={`Edit ${todo.title}`} onClick={() => editTodo(todo)}>
                <FaPencilAlt className="cursor-pointer text-blue-600" />
              </button>
            )}
            <FaTrash
              onClick={() => removeTodo(todo)}
              id="wd-remove-todo"
              className="cursor-pointer text-red-600"
            />
            <TiDelete
              onClick={() => deleteTodo(todo)}
              id="wd-delete-todo"
              className="cursor-pointer text-2xl text-red-600"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
