import { PaginationParams } from "./pagination-types";

export const toSkipTake = ({ page, limit }: PaginationParams) => ({
  skip: (page - 1) * limit,
  take: limit,
});

export const toPage = <T>(data: T[], total: number, { page,limit}: PaginationParams) => ({
    data,
    meta: {page, limit, total, totalPages: Math.ceil(total / limit)}
})
