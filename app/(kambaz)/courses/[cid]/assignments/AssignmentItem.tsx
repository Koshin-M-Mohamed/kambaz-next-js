import Link from "next/link";
import { FaFileAlt } from "react-icons/fa";

export default function AssignmentItem({
  cid,
  aid,
  title,
  details,
  onDelete,
  deleting,
}: {
  cid: string;
  aid: string;
  title: string;
  details: string;
  onDelete: () => void;
  deleting: boolean;
}) {
  return (
    <li className="wd-assignment-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaFileAlt className="mt-1 shrink-0 text-xl text-green-700" />

      <div>
        <Link
          href={`/courses/${cid}/assignments/${aid}`}
          className="wd-assignment-link font-semibold text-neutral-900 no-underline"
        >
          {title}
        </Link>

        <div className="mt-1 text-sm text-neutral-600">
          {details}
        </div>
      </div>
      <button
        type="button"
        id={`wd-delete-assignment-${aid}-click`}
        disabled={deleting}
        className="ms-auto self-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
        onClick={() => {
          const confirmed = window.confirm(
            "Are you sure you want to delete this assignment?"
          );
          if (confirmed) onDelete();
        }}
      >
        Delete
      </button>
    </li>
  );
}
