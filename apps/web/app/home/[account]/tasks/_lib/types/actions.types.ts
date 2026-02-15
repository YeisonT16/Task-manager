export type CreateTaskActionResult =
  | { success: true }
  | { success: false; error?: string };
