"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!username || !password) return;

    const user = {
      username,
      password,
      firstName: "",
      lastName: "",
      email: "",
      role: "STUDENT",
      loginId: "",
      section: "",
      lastActivity: "",
      totalActivity: "",
    };

    setError("");
    try {
      const current = await client.signup(user);
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (error) {
      const message = isAxiosError<{ message: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setError(message ?? "Unable to sign up.");
    }
  };

  return (
    <div id="wd-signup-screen">
      <h3>Sign up</h3>

      <input
        id="wd-username"
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        id="wd-password"
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
      >
        Sign up
      </button>{" "}

      <Link
        href="/account/signin"
        id="wd-signin-link"
      >
        Sign in
      </Link>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
