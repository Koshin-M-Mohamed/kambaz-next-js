"use client";

import { useParams } from "next/navigation";
import * as db from "../../../../database";
import { useEnrollmentsStore } from "../../../../store/enrollmentsStore";
import {
  emptyUser,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";
import PeopleTable from "../Table";

export default function CoursePeople() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const { currentUser } = useAccountContext();
  const accountUser: User = currentUser ?? emptyUser;
  const users = accountUser._id && !db.users.some((user) => user._id === accountUser._id)
    ? [...db.users, accountUser]
    : db.users;

  const enrolled = users.filter((usr) =>
    enrollments.some(
      (enrollment) =>
        enrollment.user === usr._id &&
        enrollment.course === courseId,
    ),
  );

  return <PeopleTable users={enrolled} />;
}
