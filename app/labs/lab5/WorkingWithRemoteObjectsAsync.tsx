"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsync() {
  const [assignment, setAssignment] = useState({ title: "" });

  const fetchAssignment = async () => {
    setAssignment(await client.fetchAssignment());
  };

  const updateTitle = async () => {
    setAssignment(await client.updateTitle(assignment.title));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- State updates after the HTTP request resolves.
    fetchAssignment();
  }, []);

  return (
    <div className="mt-4 space-y-2">
      <h4>Working with Objects Asynchronously</h4>
      <div className="flex flex-wrap items-center gap-2">
        <label>
          Assignment title
          <input
            className="ml-2 rounded border px-2 py-1"
            value={assignment.title}
            onChange={(event) => setAssignment({ ...assignment, title: event.target.value })}
          />
        </label>
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={updateTitle}
        >
          Update Title
        </button>
      </div>
      <pre className="overflow-x-auto">{JSON.stringify(assignment, null, 2)}</pre>
    </div>
  );
}
