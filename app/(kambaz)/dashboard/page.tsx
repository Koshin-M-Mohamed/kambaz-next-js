"use client";

import { useEffect, useRef, useState } from "react";
import CourseCard from "./CourseCard";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";

async function fetchCourseLists(signedIn: boolean) {
  if (!signedIn) {
    const catalog = await client.fetchAllCourses();
    return { courses: catalog, catalog };
  }

  const [courses, catalog] = await Promise.all([
    client.findMyCourses(),
    client.fetchAllCourses(),
  ]);
  return { courses, catalog };
}

export default function Dashboard() {
  const { currentUser } = useAccountContext();
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const updateCourse = useCoursesStore(
    (state) => state.updateCourse
  );
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [catalog, setCatalog] = useState<Course[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [loadedFor, setLoadedFor] = useState<typeof currentUser>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const courseLoad = useRef<AbortController | null>(null);
  const loaded = loadedFor === currentUser;
  const visibleCourses = loaded ? (currentUser && showAllCourses ? catalog : courses) : [];
  const enrolledCourseIds = new Set(courses.map((item) => item._id));

  useEffect(() => {
    const controller = new AbortController();
    courseLoad.current = controller;

    async function loadCourses() {
      try {
        const lists = await fetchCourseLists(!!currentUser);
        if (controller.signal.aborted) return;
        setCourses(lists.courses);
        setCatalog(lists.catalog);
        setError("");
      } catch {
        if (controller.signal.aborted) return;
        setCourses([]);
        setCatalog([]);
        setError("Unable to load courses.");
      } finally {
        if (!controller.signal.aborted) {
          setLoadedFor(currentUser);
          setPending(false);
        }
      }
    }

    void loadCourses();
    return () => controller.abort();
  }, [currentUser, setCourses]);

  async function changeCourse<T>(request: () => Promise<T>, apply: (result: T) => void) {
    const signal = courseLoad.current?.signal;
    if (!loaded || pending || !signal || signal.aborted) return;
    setPending(true);
    setError("");

    try {
      const result = await request();
      if (signal.aborted) return;
      apply(result);
      const lists = await fetchCourseLists(!!currentUser);
      if (!signal.aborted) {
        setCourses(lists.courses);
        setCatalog(lists.catalog);
      }
    } catch {
      if (!signal.aborted) setError("Unable to complete the course request.");
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }

  const onAddCourse = () => changeCourse(() => client.createCourse(course), addCourse);
  const onUpdateCourse = () => changeCourse(() => client.updateCourse(course), updateCourse);
  const onDeleteCourse = (courseId: string) =>
    changeCourse(() => client.deleteCourse(courseId), () => deleteCourse(courseId));
  function onToggleEnrollment(item: Course, isEnrolled: boolean) {
    if (isEnrolled) {
      return changeCourse(
        () => client.unenrollFromCourse("current", item._id),
        () => deleteCourse(item._id),
      );
    }

    return changeCourse(
      () => client.enrollIntoCourse("current", item._id),
      () => addCourse(item),
    );
  }

  return (
    <div id="wd-dashboard">
      <div className="flex items-center justify-between gap-2">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        {currentUser && (
          <button
            type="button"
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            id="wd-enrollments-toggle"
            aria-pressed={showAllCourses}
            onClick={() => setShowAllCourses(!showAllCourses)}
          >
            Enrollments
          </button>
        )}
      </div>
      <hr />
      <button
        type="button"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
        id="wd-add-new-course-click"
        onClick={onAddCourse}
        disabled={!currentUser || !loaded || pending}
      >
        Add
      </button>
      <button
        type="button"
        className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
        id="wd-update-course-click"
        onClick={onUpdateCourse}
        disabled={!loaded || pending || course._id === emptyCourse._id}
      >
        Update
      </button>
      <input
        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        rows={3}
        value={course.description}
        onChange={(e) => setCourse({ ...course, description: e.target.value })}
        id="wd-course-description"
      />
      <input
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
      />
      <input
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-my-own-course-number"
      />
      <input
        type="date"
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-my-own-course-start-date"
      />
      <h2 id="wd-dashboard-published">Published Courses ({visibleCourses.length})</h2>
      <hr />
      {loaded && error && <p role="alert">{error}</p>}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
            actionsDisabled={pending}
            enrollment={currentUser ? {
              isEnrolled: enrolledCourseIds.has(c._id),
              onToggle: () => onToggleEnrollment(c, enrolledCourseIds.has(c._id)),
            } : undefined}
          />
        ))}
      </div>
    </div>
  );
}
