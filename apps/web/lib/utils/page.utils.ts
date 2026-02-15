import { DEFAULT_LIMIT } from "../constants/pagitation.constants";
import { SearchParams } from "../types/page.types";


export function getPaginationRange(
  page: number,
  limit: number = DEFAULT_LIMIT
) {
  const safePage = Math.max(1, Math.floor(page || 1));

  const from = (safePage - 1) * limit;
  const to = from + limit - 1;

  return { from, to, };
}

export function parsePageFromObject(
  sp?: SearchParams,
  defaultPage: number = 1
): number {
  const raw = Array.isArray(sp?.page) ? sp?.page[0] : sp?.page;

  const parsed = Number.parseInt(
    typeof raw === "string" ? raw.trim() : "",
    10
  );

  return Number.isNaN(parsed) || parsed < 1 ? defaultPage : parsed;
}