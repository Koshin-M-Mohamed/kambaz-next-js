"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import ModulesControls from "./ModulesControls";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  return courseId ? <CourseModules key={courseId} courseId={courseId} /> : null;
}

function CourseModules({ courseId }: { courseId: string }) {
  const modules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const requestScope = useRef<{ active: boolean; busy: boolean } | null>(null);

  useEffect(() => {
    const scope = { active: true, busy: false };
    requestScope.current = scope;

    client.findModulesForCourse(courseId).then(
      (courseModules) => {
        if (!scope.active) return;
        setModules(courseModules);
        setLoaded(true);
      },
      () => {
        if (scope.active) setError("Unable to load modules.");
      },
    );

    return () => { scope.active = false; };
  }, [courseId, setModules]);

  async function saveChange<T>(request: () => Promise<T>, apply: (result: T) => void) {
    const scope = requestScope.current;
    if (!loaded || !scope?.active || scope.busy) return false;
    scope.busy = true;
    setSaving(true);
    setError("");

    try {
      const result = await request();
      if (!scope.active) return false;
      apply(result);
      return true;
    } catch {
      if (scope.active) setError("Unable to save the module change.");
      return false;
    } finally {
      scope.busy = false;
      if (scope.active) setSaving(false);
    }
  }

  const onAddModule = (name: string) =>
    saveChange(() => client.createModuleForCourse(courseId, { name }), addModule);
  const onRemoveModule = (moduleId: string) =>
    saveChange(() => client.deleteModule(moduleId), () => deleteModule(moduleId));
  const onUpdateModule = (module: client.ModuleUpdate) =>
    saveChange(() => client.updateModule(module), (saved) => {
      const current = modules.find((item) => item._id === module._id);
      if (current && saved.acknowledged && saved.matchedCount > 0) {
        updateModule({ ...current, ...module, editing: false });
      }
    });

  return (
    <div>
      <ModulesControls onAddModule={onAddModule} disabled={!loaded || saving} />

      {error && <p role="alert">{error}</p>}

      <ul id="wd-modules" className="m-0 list-none p-0">
        {loaded && modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            onRemoveModule={onRemoveModule}
            onUpdateModule={onUpdateModule}
            saving={saving}
          />
        ))}
      </ul>
    </div>
  );
}
