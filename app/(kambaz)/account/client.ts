import axios from "axios";
import type { User } from "./AccountContext";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const USERS_API = `${HTTP_SERVER}/api/users`;
const axiosWithCredentials = axios.create({ withCredentials: true });

type Credentials = Pick<User, "username" | "password">;
type AccountResponse = User | null | "";

export const findAllUsers = async () => {
  const response = await axiosWithCredentials.get(USERS_API);
  return response.data;
};

export const findUsersByRole = async (role: string) => {
  const response = await axios.get(`${USERS_API}?role=${role}`);
  return response.data;
};

export const findUsersByPartialName = async (name: string) => {
  const response = await axios.get(`${USERS_API}?name=${name}`);
  return response.data;
};

export const findUserById = async (id: string) => {
  const response = await axios.get(`${USERS_API}/${id}`);
  return response.data;
};

export const deleteUser = async (userId: string) => {
  const response = await axios.delete(`${USERS_API}/${userId}`);
  return response.data;
};

export const signin = async (credentials: Credentials) => {
  const response = await axiosWithCredentials.post<User>(`${USERS_API}/signin`, credentials);
  return response.data;
};

export const signup = async (user: Credentials & Partial<Omit<User, "_id">>) => {
  const response = await axiosWithCredentials.post<User>(`${USERS_API}/signup`, user);
  return response.data;
};

export const createUser = async (user: Credentials & Partial<Omit<User, "_id">>) => {
  const response = await axios.post<User>(`${USERS_API}`, user);
  return response.data;
};

export const updateUser = async (user: Pick<User, "_id"> & Partial<User>) => {
  const response = await axiosWithCredentials.put<AccountResponse>(`${USERS_API}/${user._id}`, user);
  return response.data;
};

export const profile = async () => {
  const response = await axiosWithCredentials.get<User>(`${USERS_API}/profile`);
  return response.data;
};

export const signout = async () => {
  const response = await axiosWithCredentials.post<string>(`${USERS_API}/signout`);
  return response.data;
};
