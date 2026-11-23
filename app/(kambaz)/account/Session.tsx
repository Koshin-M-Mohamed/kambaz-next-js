"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";

export default function Session({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(true);
  const { setCurrentUser } = useAccountContext();
  const profileRequest = useRef<ReturnType<typeof client.profile> | null>(null);

  useEffect(() => {
    let active = true;
    profileRequest.current ??= client.profile();
    profileRequest.current.then(
      (currentUser) => {
        if (active) setCurrentUser(currentUser);
      },
      () => {
        if (active) setCurrentUser(null);
      },
    ).finally(() => {
      if (active) setPending(false);
    });
    return () => { active = false; };
  }, [setCurrentUser]);

  return pending ? null : children;
}
