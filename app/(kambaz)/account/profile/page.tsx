"use client";

import { useState } from "react";
import { redirect, useRouter } from "next/navigation";
import { useAccountContext, type User } from "../AccountContext";
import * as client from "../client";

type ProfileDraft = User & { dob?: string };

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccountContext();
  const [profile, setProfile] = useState<ProfileDraft | null>(currentUser);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  if (!currentUser || !profile) redirect("/account/signin");

  const updateProfile = async () => {
    if (!profile) return;
    setError("");
    setPending(true);
    try {
      const user = await client.updateUser(profile);
      if (!user) {
        setError("Unable to save profile.");
        return;
      }
      setCurrentUser(user);
    } catch {
      setError("Unable to save profile.");
    } finally {
      setPending(false);
    }
  };

  const signout = async () => {
    setError("");
    setPending(true);
    try {
      await client.signout();
      setCurrentUser(null);
      router.push("/account/signin");
    } catch {
      setError("Unable to sign out.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>

      <input
        id="wd-username"
        value={profile.username}
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
        placeholder="username"
        className="wd-username mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <input
        id="wd-password"
        value={profile.password}
        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
        placeholder="password"
        type="password"
        className="wd-password mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <input
        value={profile.firstName}
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
        placeholder="First Name"
        id="wd-firstname"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <input
        value={profile.lastName}
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
        placeholder="Last Name"
        id="wd-lastname"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <input
        value={profile.dob ?? "2000-01-01"}
        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
        type="date"
        id="wd-dob"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <input
        value={profile.email}
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
        type="email"
        id="wd-email"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />

      <select
        value={profile.role}
        onChange={(e) => setProfile({ ...profile, role: e.target.value as User["role"] })}
        id="wd-role"
        className="mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
        <option value="TA">TA</option>
      </select>

      {error && <p role="alert">{error}</p>}

      <button
        type="button"
        onClick={updateProfile}
        disabled={pending}
        id="wd-update-profile-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Save
      </button>

      <button
        type="button"
        onClick={signout}
        disabled={pending}
        id="wd-signout-btn"
        className="block w-full rounded bg-red-600 px-3 py-2 text-center text-white no-underline"
      >
        Sign out
      </button>
    </div>
  );
}
