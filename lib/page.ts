export const PAGE_SIZE = 25;

export function pageOf<T>(rows: T[], raw?: string, size = PAGE_SIZE) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const requested = Number(raw);
  const page = Math.min(pages, Math.max(1, Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : 1));
  const start = (page - 1) * size;
  const end = Math.min(start + size, total);
  return {
    rows: rows.slice(start, end),
    page,
    pages,
    total,
    start,
    end,
    from: total ? start + 1 : 0,
    to: end,
  };
}
