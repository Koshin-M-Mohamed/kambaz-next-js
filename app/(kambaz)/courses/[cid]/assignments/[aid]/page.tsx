"use client";

import { useEffect, useRef, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import {
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";
import * as client from "../../../client";

export default function AssignmentEditor() {
  const { cid, aid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const assignmentId = typeof aid === "string" ? aid : "";

  return (
    <AssignmentFormLoader
      key={`${courseId}/${assignmentId}`}
      courseId={courseId}
      assignmentId={assignmentId}
    />
  );
}

function AssignmentFormLoader({
  courseId,
  assignmentId,
}: {
  courseId: string;
  assignmentId: string;
}) {
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const [existing, setExisting] = useState<Assignment | null>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    client.findAssignmentsForCourse(courseId).then(
      (assignments) => {
        if (!active) return;
        setAssignments(assignments);
        setExisting(assignments.find((assignment) => assignment._id === assignmentId) ?? null);
      },
      () => {
        if (active) setError("Unable to load the assignment.");
      },
    );
    return () => { active = false; };
  }, [assignmentId, courseId, setAssignments]);

  if (error) return <p role="alert">{error}</p>;
  if (existing === undefined) return null;
  if (!existing && assignmentId !== "new") notFound();

  return <AssignmentForm courseId={courseId} assignmentId={assignmentId} existing={existing} />;
}

function AssignmentForm({
  courseId,
  assignmentId,
  existing,
}: {
  courseId: string;
  assignmentId: string;
  existing: Assignment | null;
}) {
  const router = useRouter();
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore((state) => state.updateAssignment);
  const isNew = assignmentId === "new";
  const [assignment, setAssignment] = useState<Assignment>(
    existing ?? {
      _id: "new",
      title: "New Assignment",
      description: "New Assignment Description",
      points: 100,
      due: "",
      available: "",
      until: "",
      course: courseId,
    }
  );

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const active = useRef(false);
  const saving = useRef(false);
  const assignmentsPath = `/courses/${courseId}/assignments`;

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function updateOnlineEntryOption(option: keyof NonNullable<Assignment["onlineEntryOptions"]>, checked: boolean) {
    setAssignment({
      ...assignment,
      onlineEntryOptions: { ...assignment.onlineEntryOptions, [option]: checked },
    });
  }

  const save = async () => {
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      const { _id, course, ...fields } = assignment;
      const saved = isNew
        ? await client.createAssignmentForCourse(courseId, fields)
        : await client.updateAssignment({ ...fields, _id, course });
      if (!active.current) return;
      if (isNew) addAssignment(saved);
      else updateAssignment(saved);
      router.push(assignmentsPath);
    } catch {
      if (active.current) setError("Unable to save the assignment.");
    } finally {
      saving.current = false;
      if (active.current) setPending(false);
    }
  };

  return (
    <div id="wd-assignments-editor" className="mx-auto max-w-3xl">
      <div className="mb-5">
        <label
          htmlFor="wd-name"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Assignment Name
        </label>

        <input
          id="wd-name"
          value={assignment.title}
          onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
        <p className="mt-1 text-sm text-neutral-600">Assignment id: {assignmentId}</p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-description"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Description
        </label>

        <textarea
          id="wd-description"
          className="min-h-[160px] w-full rounded border border-neutral-300 px-3 py-2"
          value={assignment.description}
          onChange={(e) => setAssignment({ ...assignment, description: e.target.value })}
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-points"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Points
        </label>

        <input
          id="wd-points"
          type="number"
          value={assignment.points}
          onChange={(e) => setAssignment({ ...assignment, points: Number(e.target.value) })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-group"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Assignment Group
        </label>

        <select
          id="wd-group"
          value={assignment.group ?? "ASSIGNMENTS"}
          onChange={(e) => setAssignment({ ...assignment, group: e.target.value })}
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2"
        >
          <option value="ASSIGNMENTS">ASSIGNMENTS</option>
          <option value="QUIZZES">QUIZZES</option>
          <option value="EXAMS">EXAMS</option>
          <option value="PROJECT">PROJECT</option>
        </select>
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-display-grade-as"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Display Grade as
        </label>

        <select
          id="wd-display-grade-as"
          value={assignment.displayGradeAs ?? "Letter Grade"}
          onChange={(e) => setAssignment({ ...assignment, displayGradeAs: e.target.value })}
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2"
        >
          <option value="Letter Grade">Letter Grade</option>
          <option value="Points">Points</option>
        </select>
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-submission-type"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Submission Type
        </label>

        <select
          id="wd-submission-type"
          value={assignment.submissionType ?? "Online"}
          onChange={(e) => setAssignment({ ...assignment, submissionType: e.target.value })}
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2"
        >
          <option value="Online">Online</option>
          <option value="In-Person">In-Person</option>
        </select>
      </div>

      <div className="mb-5 rounded border border-neutral-300 p-4">
        <h3 className="mb-3 font-semibold">Online Entry Options</h3>

        <div className="mb-2 flex items-center gap-2">
          <input type="checkbox" id="wd-text-entry"
            checked={assignment.onlineEntryOptions?.textEntry ?? false}
            onChange={(e) => updateOnlineEntryOption("textEntry", e.target.checked)}
          />
          <label htmlFor="wd-text-entry">Text Entry</label>
        </div>

        <div className="mb-2 flex items-center gap-2">
          <input type="checkbox" id="wd-website-url"
            checked={assignment.onlineEntryOptions?.websiteUrl ?? false}
            onChange={(e) => updateOnlineEntryOption("websiteUrl", e.target.checked)}
          />
          <label htmlFor="wd-website-url">Website URL</label>
        </div>

        <div className="mb-2 flex items-center gap-2">
          <input type="checkbox" id="wd-media-recordings"
            checked={assignment.onlineEntryOptions?.mediaRecordings ?? false}
            onChange={(e) => updateOnlineEntryOption("mediaRecordings", e.target.checked)}
          />
          <label htmlFor="wd-media-recordings">Media Recordings</label>
        </div>

        <div className="mb-2 flex items-center gap-2">
          <input type="checkbox" id="wd-student-annotation"
            checked={assignment.onlineEntryOptions?.studentAnnotation ?? false}
            onChange={(e) => updateOnlineEntryOption("studentAnnotation", e.target.checked)}
          />
          <label htmlFor="wd-student-annotation">Student Annotation</label>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-file-upload"
            checked={assignment.onlineEntryOptions?.fileUpload ?? false}
            onChange={(e) => updateOnlineEntryOption("fileUpload", e.target.checked)}
          />
          <label htmlFor="wd-file-upload">File Upload</label>
        </div>
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-assign-to"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Assign to
        </label>

        <input
          id="wd-assign-to"
          value={assignment.assignTo ?? ""}
          onChange={(e) => setAssignment({ ...assignment, assignTo: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-due-date"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Due
        </label>

        <input
          type="date"
          id="wd-due-date"
          value={assignment.due}
          onChange={(e) => setAssignment({ ...assignment, due: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-available-from"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Available from
        </label>

        <input
          type="date"
          id="wd-available-from"
          value={assignment.available}
          onChange={(e) => setAssignment({ ...assignment, available: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="mb-6">
        <label
          htmlFor="wd-available-until"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Until
        </label>

        <input
          type="date"
          id="wd-available-until"
          value={assignment.until ?? ""}
          onChange={(e) => setAssignment({ ...assignment, until: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="wd-ai-editor-notes"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Sample notes
        </label>

        <textarea
          id="wd-ai-editor-notes"
          value={assignment.notes ?? ""}
          onChange={(e) => setAssignment({ ...assignment, notes: e.target.value })}
          className="min-h-[160px] w-full rounded border border-neutral-300 px-3 py-2"
        />
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button
          id="wd-cancel"
          type="button"
          onClick={() => router.push(assignmentsPath)}
          disabled={pending}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-700 no-underline"
        >
          Cancel
        </button>

        <button
          id="wd-save"
          type="button"
          onClick={save}
          disabled={pending}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white no-underline"
        >
          Save
        </button>
      </div>
    </div>
  );
}
