import type { CourseModule } from "../../../store/modulesStore";
import type { ModuleUpdate } from "../../client";
import ModuleControlButtons from "./ModuleControlButtons";
import Lesson from "./Lesson";

export default function Module({
  module,
  onRemoveModule,
  onUpdateModule,
  saving,
}: {
  module: CourseModule;
  onRemoveModule: (moduleId: string) => void;
  onUpdateModule: (module: ModuleUpdate) => void;
  saving: boolean;
}) {
  return (
    <li className="wd-module mb-5 overflow-hidden border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        {module.editing ? (
          <input
            className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
            defaultValue={module.name}
            readOnly={saving}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onUpdateModule({ _id: module._id, name: e.currentTarget.value });
              }
            }}
          />
        ) : (
          <span>{module.name}</span>
        )}
        <ModuleControlButtons moduleId={module._id} onRemoveModule={onRemoveModule} />
      </div>
      <ul className="wd-lessons m-0 list-none p-0">
        {module.lessons?.map((lesson) => (
          <Lesson key={lesson._id} title={lesson.name} />
        ))}
      </ul>
    </li>
  );
}
