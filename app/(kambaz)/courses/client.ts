import axios from "axios";
import type { Course } from "../store/coursesStore";
import type { User } from "../account/users/page";
import type { CourseModule } from "../store/modulesStore";
import type { Assignment } from "../store/assignmentsStore";
import type { Enrollment } from "../store/enrollmentsStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;
const axiosWithCredentials = axios.create({ withCredentials: true });

export type ModuleUpdate = Pick<CourseModule, "_id"> &
  Partial<Omit<CourseModule, "_id" | "editing">>;

export const fetchAllCourses = async () => {
  const { data } = await axios.get<Course[]>(COURSES_API);
  return data;
};

export const findCourseById = async (courseId: string) => {
  const { data } = await axios.get<Course | null>(`${COURSES_API}/${courseId}`);
  return data;
};

export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get<Course[]>(`${USERS_API}/current/courses`);
  return data;
};

export const findUsersForCourse = async (courseId: string) => {
  const { data } = await axios.get<User[]>(`${COURSES_API}/${courseId}/users`);
  return data;
};

export const createCourse = async (course: unknown) => {
  const { data } = await axiosWithCredentials.post<Course>(COURSES_API, course);
  return data;
};

export const deleteCourse = async (courseId: string) => {
  const { data } = await axios.delete<{ acknowledged: boolean; deletedCount: number }>(
    `${COURSES_API}/${courseId}`,
  );
  return data;
};

export const updateCourse = async (course: { _id: string }) => {
  const { data } = await axios.put<{ acknowledged: boolean; matchedCount: number }>(
    `${COURSES_API}/${course._id}`,
    course,
  );
  return data;
};

export const findModulesForCourse = async (courseId: string) => {
  const { data } = await axios.get<CourseModule[]>(`${COURSES_API}/${courseId}/modules`);
  return data;
};

export const createModuleForCourse = async (courseId: string, module: unknown) => {
  const { data } = await axios.post<CourseModule>(`${COURSES_API}/${courseId}/modules`, module);
  return data;
};

export const deleteModule = async (moduleId: string) => {
  const { data } = await axios.delete<{ acknowledged: boolean; deletedCount: number }>(
    `${MODULES_API}/${moduleId}`,
  );
  return data;
};

export const updateModule = async (module: { _id: string }) => {
  const { data } = await axios.put<{ acknowledged: boolean; matchedCount: number }>(
    `${MODULES_API}/${module._id}`,
    module,
  );
  return data;
};

export const findAssignmentsForCourse = async (courseId: string) => {
  const { data } = await axios.get<Assignment[]>(`${COURSES_API}/${courseId}/assignments`);
  return data;
};

export const createAssignmentForCourse = async (courseId: string, assignment: Omit<Assignment, "_id" | "course">) => {
  const { data } = await axios.post<Assignment>(`${COURSES_API}/${courseId}/assignments`, assignment);
  return data;
};

export const updateAssignment = async (assignment: Assignment) => {
  const { data } = await axios.put<Assignment>(`${ASSIGNMENTS_API}/${assignment._id}`, assignment);
  return data;
};

export const deleteAssignment = async (assignmentId: string) => {
  const { data } = await axios.delete<string>(`${ASSIGNMENTS_API}/${assignmentId}`);
  return data;
};

export const enrollIntoCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.post<Enrollment>(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};

export const unenrollFromCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.delete<string>(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};
