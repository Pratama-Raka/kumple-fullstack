import { request } from "./client";

export function draftEvent(prompt) {
  return request("/ai/event-draft", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}
