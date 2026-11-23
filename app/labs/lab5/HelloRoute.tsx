"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});

  useEffect(() => {
    client.fetchHello().then(setHello);
  }, []);

  return (
    <section className="mt-4 space-y-2">
      <h4>Hello Route</h4>
      <p>{hello.message}</p>
    </section>
  );
}
