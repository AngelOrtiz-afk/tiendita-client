import client from "./client";

export async function login(username, password) {
  const { data } = await client.post("/token/", { username, password });
  return data;
}

export async function refreshToken(refresh) {
  const { data } = await client.post("/token/refresh/", { refresh });
  return data;
}
