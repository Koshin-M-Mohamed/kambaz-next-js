"use client";

import { useState } from "react";

export default function PathParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  const linkClassName = "rounded bg-blue-600 px-3 py-2 text-white";

  return (
    <div className="mt-4 space-y-2">
      <h4>Path Parameters</h4>
      <div className="flex flex-wrap gap-2">
        <label>
          a
          <input
            className="ml-2 rounded border px-2 py-1"
            value={a}
            onChange={(event) => setA(event.target.value)}
          />
        </label>
        <label>
          b
          <input
            className="ml-2 rounded border px-2 py-1"
            value={b}
            onChange={(event) => setB(event.target.value)}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          id="wd-path-parameter-add"
          className={linkClassName}
          href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
        >
          Add
        </a>
        <a
          id="wd-path-parameter-subtract"
          className={linkClassName}
          href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
        >
          Subtract
        </a>
        <a
          id="wd-path-parameter-multiply"
          className={linkClassName}
          href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
        >
          Multiply
        </a>
        <a
          id="wd-path-parameter-divide"
          className={linkClassName}
          href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
        >
          Divide
        </a>
      </div>
    </div>
  );
}
