"use client";

import { useRef, useState } from "react";

const operators = {
  add: "+",
  subtract: "-",
  multiply: "*",
  divide: "/",
};

type Operation = keyof typeof operators;
type Calculation = {
  a: number;
  b: number;
  operation: Operation;
  result: number;
};

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState<Operation>("add");
  const [calculation, setCalculation] = useState<Calculation | null>(null);
  const [error, setError] = useState("");
  const pendingRequest = useRef<AbortController | null>(null);

  async function calculate(selectedOperation: Operation) {
    pendingRequest.current?.abort();
    const controller = new AbortController();
    pendingRequest.current = controller;

    try {
      const query = new URLSearchParams({ a, b, operation: selectedOperation });
      const response = await fetch(`/api/lab5/calculator?${query}`, {
        signal: controller.signal,
      });
      const data: Calculation | { error: string } = await response.json();
      if (controller.signal.aborted) {
        return;
      }

      if ("error" in data) {
        setCalculation(null);
        setError(data.error);
      } else if (response.ok) {
        setCalculation(data);
        setError("");
      } else {
        setCalculation(null);
        setError("Unable to calculate.");
      }
    } catch {
      if (!controller.signal.aborted) {
        setCalculation(null);
        setError("Unable to calculate.");
      }
    }
  }

  const inputClassName = "ml-2 rounded border px-2 py-1";

  return (
    <section className="mt-4 space-y-2">
      <h4>Calculator (Next.js Web API)</h4>
      <div className="flex flex-wrap items-center gap-2">
        <label>
          A:
          <input
            className={inputClassName}
            type="number"
            step="any"
            value={a}
            onChange={(event) => setA(event.target.value)}
          />
        </label>
        <label>
          B:
          <input
            className={inputClassName}
            type="number"
            step="any"
            value={b}
            onChange={(event) => setB(event.target.value)}
          />
        </label>
        <label>
          Operation:
          <select
            className={inputClassName}
            value={operation}
            onChange={(event) => {
              const selectedOperation = event.target.value as Operation;
              setOperation(selectedOperation);
              if (a !== "" && b !== "") {
                void calculate(selectedOperation);
              }
            }}
          >
            {Object.entries(operators).map(([value, symbol]) => (
              <option key={value} value={value}>
                {symbol}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={() => void calculate(operation)}
        >
          Calculate
        </button>
      </div>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {calculation && (
        <p>
          {calculation.a} {operators[calculation.operation]} {calculation.b} = {calculation.result}
        </p>
      )}
    </section>
  );
}
