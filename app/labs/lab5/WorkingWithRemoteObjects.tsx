"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;

export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });
  const [module, setModule] = useState({
    id: "M1",
    name: "Jayson Tatum Performance Analysis",
    description: "Analyze shooting efficiency and court spacing",
    course: "Sports Data Systems",
  });
  const linkClassName = "inline-block rounded bg-blue-600 px-3 py-2 text-white";
  const inputClassName = "rounded border px-2 py-1";

  return (
    <div className="mt-4 space-y-3">
      <h4>Working with Remote Objects</h4>
      <section className="space-y-2">
        <h5>Retrieving Objects</h5>
        <a id="wd-retrieve-assignments" className={linkClassName} href={ASSIGNMENT_API_URL}>
          Get Assignment
        </a>
      </section>
      <section className="space-y-2">
        <h5>Retrieving Properties</h5>
        <a
          id="wd-retrieve-assignment-title"
          className={linkClassName}
          href={`${ASSIGNMENT_API_URL}/title`}
        >
          Get Title
        </a>
      </section>
      <section className="space-y-2">
        <h5>Modifying Properties</h5>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            Assignment title
            <input
              id="wd-assignment-title"
              className={inputClassName}
              value={assignment.title}
              onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
            />
          </label>
          <a
            id="wd-update-assignment-title"
            className={linkClassName}
            href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}
          >
            Update Title
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            Assignment score
            <input
              id="wd-my-own-assignment-score"
              type="number"
              className={inputClassName}
              value={assignment.score}
              onChange={(e) => setAssignment({ ...assignment, score: Number(e.target.value) })}
            />
          </label>
          <a
            id="wd-my-own-update-assignment-score"
            className={linkClassName}
            href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}
          >
            Update Score
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            Assignment completed
            <input
              id="wd-my-own-assignment-completed"
              type="checkbox"
              checked={assignment.completed}
              onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })}
            />
          </label>
          <a
            id="wd-my-own-update-assignment-completed"
            className={linkClassName}
            href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
          >
            Update Completed
          </a>
        </div>
      </section>
      <section className="space-y-2">
        <h5>Module</h5>
        <div className="flex flex-wrap gap-2">
          <a id="wd-my-own-get-module" className={linkClassName} href={MODULE_API_URL}>
            Get Module
          </a>
          <a
            id="wd-my-own-get-module-name"
            className={linkClassName}
            href={`${MODULE_API_URL}/name`}
          >
            Get Module Name
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            Module name
            <input
              id="wd-my-own-module-name"
              className={inputClassName}
              value={module.name}
              onChange={(e) => setModule({ ...module, name: e.target.value })}
            />
          </label>
          <a
            id="wd-my-own-update-module-name"
            className={linkClassName}
            href={`${MODULE_API_URL}/name/${module.name}`}
          >
            Update Module Name
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            Module description
            <input
              id="wd-my-own-module-description"
              className={inputClassName}
              value={module.description}
              onChange={(e) => setModule({ ...module, description: e.target.value })}
            />
          </label>
          <a
            id="wd-my-own-update-module-description"
            className={linkClassName}
            href={`${MODULE_API_URL}/description/${module.description}`}
          >
            Update Module Description
          </a>
        </div>
      </section>
    </div>
  );
}
