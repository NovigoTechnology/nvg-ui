import { describe, it, expect } from 'vitest';
import { nextSort, pagesAround } from './listQuery';

describe('nextSort', () => {
  const byName = { fieldname: 'name', order: 'asc' };

  it('sorts a new column ascending, then descending, then goes back to the default', () => {
    const first = nextSort(byName, 'dob', byName);
    expect(first).toEqual({ fieldname: 'dob', order: 'asc' });
    const second = nextSort(first, 'dob', byName);
    expect(second).toEqual({ fieldname: 'dob', order: 'desc' });
    expect(nextSort(second, 'dob', byName)).toEqual(byName);
  });

  it('toggles the default column and lists without a default', () => {
    const desc = { fieldname: 'name', order: 'desc' };
    expect(nextSort(byName, 'name', byName)).toEqual(desc);
    expect(nextSort(desc, 'name', byName)).toEqual(byName);
    expect(nextSort(desc, 'name')).toEqual(byName);
    expect(nextSort(null, 'name')).toEqual(byName);
  });
});

describe('pagesAround', () => {
  it('centers the current page and stays inside the page count', () => {
    expect(pagesAround(0, 10)).toEqual([0, 1, 2, 3, 4]);
    expect(pagesAround(5, 10)).toEqual([3, 4, 5, 6, 7]);
    expect(pagesAround(9, 10)).toEqual([5, 6, 7, 8, 9]);
    expect(pagesAround(1, 2)).toEqual([0, 1]);
    expect(pagesAround(0, 0)).toEqual([]);
  });
});
