"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { User } from "../../../../account/users/page";
import * as client from "../../../client";
import PeopleTable from "../Table";

export default function CoursePeople() {
  const { cid } = useParams<{ cid: string }>();
  const courseId = cid ?? "RS101";
  const [result, setResult] = useState<{ courseId: string; users: User[]; failed?: boolean }>();
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    client.findUsersForCourse(courseId).then(
      (users) => { if (active) setResult({ courseId, users }); },
      () => { if (active) setResult({ courseId, users: [], failed: true }); },
    );
    return () => { active = false; };
  }, [courseId, refresh]);

  const current = result?.courseId === courseId ? result : undefined;
  return (
    <>
      {current?.failed && <p role="alert">Unable to load enrolled users.</p>}
      <PeopleTable users={current?.users} fetchUsers={() => setRefresh((count) => count + 1)} />
    </>
  );
}
