import { request } from "./client";

export function getGames(search) {
  return request(`/games?search=${encodeURIComponent(search)}`);
}

export function getGame(id) {
  return request(`/games/${encodeURIComponent(id)}`);
}
