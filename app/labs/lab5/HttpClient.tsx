"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");

  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };

  const fetchWelcomeOnLoad = async () => {
    const welcome = await client.fetchWelcomeMessage();
    setWelcomeOnLoad(welcome);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- State updates after the HTTP request resolves.
    fetchWelcomeOnLoad();
  }, []);

  return (
    <div className="mt-4 space-y-3">
      <h4>HTTP Client</h4>
      <section className="space-y-2">
        <h5>Requesting on Click</h5>
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={fetchWelcomeOnClick}
        >
          Fetch Welcome
        </button>
        <p>Response from server: {welcomeOnClick}</p>
      </section>
      <section className="space-y-2">
        <h5>Requesting on Load</h5>
        <p>Response from server: {welcomeOnLoad}</p>
      </section>
    </div>
  );
}
