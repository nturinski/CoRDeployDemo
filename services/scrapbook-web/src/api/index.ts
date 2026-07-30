import { httpClient } from "./httpClient";

export type { ApiClient } from "./client";
export * from "./types";
export { setToken, createDevToken } from "./httpClient";

export const api = httpClient;
