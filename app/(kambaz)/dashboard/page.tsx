"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CourseCard from "./CourseCard";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";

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
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [loadedFor, setLoadedFor] = useState<typeof currentUser>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const courseLoad = useRef<AbortController | null>(null);
  const loaded = loadedFor === currentUser;
  const enrolledCourseIds = new Set(enrolledIds);
  const visibleCourses = loaded
    ? (currentUser && !showAllCourses ? courses.filter((item) => enrolledCourseIds.has(item._id)) : courses)
    : [];

  const reload = useCallback(async (signal: AbortSignal) => {
    const [catalog, mine] = await Promise.all([
      client.fetchAllCourses(),
      currentUser ? client.findMyCourses() : Promise.resolve([]),
    ]);
    if (signal.aborted) return;
    setCourses(catalog);
    setEnrolledIds(mine.map((item) => item._id));
  }, [currentUser, setCourses]);

  useEffect(() => {
    const controller = new AbortController();
    courseLoad.current = controller;

    async function loadCourses() {
      try {
        await reload(controller.signal);
        if (controller.signal.aborted) return;
        setError("");
      } catch {
        if (controller.signal.aborted) return;
        setCourses([]);
        setEnrolledIds([]);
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
  }, [currentUser, reload, setCourses]);

  async function changeCourse<T>(
    request: () => Promise<T>,
    apply: (result: T, signal: AbortSignal) => void | Promise<void>,
  ) {
    const signal = courseLoad.current?.signal;
    if (!loaded || pending || !signal || signal.aborted) return;
    setPending(true);
    setError("");

    try {
      const result = await request();
      if (signal.aborted) return;
      await apply(result, signal);
    } catch {
      if (!signal.aborted) setError("Unable to complete the course request.");
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }

  const onAddCourse = () =>
    changeCourse(() => client.createCourse(course), async (newCourse, signal) => {
      addCourse(newCourse);
      await reload(signal);
    });
  const onUpdateCourse = () =>
    changeCourse(() => client.updateCourse(course), (saved) => {
      if (saved.acknowledged && saved.matchedCount > 0) updateCourse(course);
    });
  const onDeleteCourse = (courseId: string) =>
    changeCourse(() => client.deleteCourse(courseId), () => deleteCourse(courseId));

  const onToggleEnrollment = (courseId: string, enrolled: boolean) => {
    if (!currentUser) return;
    const userId = currentUser._id;
    return changeCourse(async () => {
      if (enrolled) {
        await client.unenrollFromCourse(userId, courseId);
      } else {
        await client.enrollIntoCourse(userId, courseId);
      }
    }, (_result, signal) => reload(signal));
  };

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
        value={course.startDate?.slice(0, 10) ?? ""}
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
              onToggle: () => onToggleEnrollment(c._id, enrolledCourseIds.has(c._id)),
            } : undefined}
          />
        ))}
      </div>
    </div>
  );
}
