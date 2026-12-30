/**
 * The sort that follows clicking a column header: ascending, then descending, then back to the
 * list's default sort.
 * @param {{ fieldname: string, order: 'asc'|'desc' }|null} current
 * @param {string} fieldname - Column clicked
 * @param {{ fieldname: string, order: 'asc'|'desc' }|null} [defaultSort]
 * @returns {{ fieldname: string, order: 'asc'|'desc' }}
 */
export function nextSort(current, fieldname, defaultSort = null) {
  if (current?.fieldname !== fieldname) return { fieldname, order: 'asc' };
  if (current.order === 'asc') return { fieldname, order: 'desc' };
  if (defaultSort && defaultSort.fieldname !== fieldname) {
    return { fieldname: defaultSort.fieldname, order: defaultSort.order };
  }
  return { fieldname, order: 'asc' };
}

/**
 * Page numbers to offer around the current one.
 * @param {number} page - Zero-based current page
 * @param {number} pageCount
 * @param {number} [size] - How many to offer at most
 * @returns {number[]} Zero-based pages
 */
export function pagesAround(page, pageCount, size = 5) {
  const length = Math.min(size, pageCount);
  const start = Math.max(0, Math.min(page - Math.floor(length / 2), pageCount - length));
  return Array.from({ length }, (_, index) => start + index);
}
