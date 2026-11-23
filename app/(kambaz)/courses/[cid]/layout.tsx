"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import type { Course } from "../../store/coursesStore";
import { useAccountContext } from "../../account/AccountContext";
import * as client from "../client";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const [showCourseNav, setShowCourseNav] = useState(true);
  const { currentUser } = useAccountContext();
  const [lookup, setLookup] = useState<{
    user: typeof currentUser;
    courseId: string;
    course?: Course;
    failed?: boolean;
  }>();
  const router = useRouter();
  const result = lookup?.user === currentUser && lookup.courseId === courseId ? lookup : undefined;
  const course = result?.course;
  const accessDenied = !!currentUser && !!result && !result.failed && !course;

  useEffect(() => {
    let active = true;
    const fetchCourses = currentUser ? client.findMyCourses : client.fetchAllCourses;
    fetchCourses().then(
      (courses) => {
        if (active) {
          setLookup({ user: currentUser, courseId, course: courses.find((c) => c._id === courseId) });
        }
      },
      () => {
        if (active) setLookup({ user: currentUser, courseId, failed: true });
      },
    );
    return () => { active = false; };
  }, [courseId, currentUser]);

  useEffect(() => {
    if (accessDenied) router.push("/dashboard");
  }, [accessDenied, router]);

  if (!result || accessDenied) return null;
  if (result.failed) return <p role="alert">Unable to load course.</p>;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        <span className="ms-2 text-sm">({course?._id})</span>
      </h2>

      <hr className="my-3" />

      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
