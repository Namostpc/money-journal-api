import { PaginationParams } from "./pagination-types";

export const toSkipTake = ({ page, limit }: PaginationParams) => ({
  skip: (page - 1) * limit,
  take: limit,
});
