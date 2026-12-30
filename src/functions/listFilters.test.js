import { describe, it, expect } from 'vitest';
import { buildFilters, defaultFilterValues, filterOptions } from './listFilters';

const SECTIONS = [
  {
    title: 'Patient',
    fields: [
      { fieldname: 'patient_name', fieldtype: 'Data' },
      { fieldname: 'dob', fieldtype: 'Date' },
    ],
  },
  { title: 'More', fields: [{ fieldname: 'status', fieldtype: 'Select', value: 'Active' }] },
];

describe('defaultFilterValues', () => {
  it('takes only the fields that define a value', () => {
    expect(defaultFilterValues(SECTIONS)).toEqual({ status: 'Active' });
  });
});

describe('buildFilters', () => {
  it('matches text anywhere and the rest exactly', () => {
    expect(buildFilters(SECTIONS, { patient_name: 'ana', dob: '2020-01-31' })).toEqual([
      ['patient_name', 'like', '%ana%'],
      ['dob', '=', '2020-01-31'],
    ]);
  });

  it('leaves out empty values', () => {
    expect(buildFilters(SECTIONS, { patient_name: '', dob: null })).toEqual([]);
  });
});

describe('filterOptions', () => {
  const all = { label: 'All', value: '' };

  it('reads the text of a doctype', () => {
    expect(filterOptions('\nOpen\nClosed', 'All')).toEqual([
      all,
      { label: 'Open', value: 'Open' },
      { label: 'Closed', value: 'Closed' },
    ]);
  });

  it('does not repeat the option that removes the filter', () => {
    const active = { label: 'Active', value: 'Active' };
    expect(filterOptions([{ label: 'All', value: '' }, active], 'All')).toEqual([all, active]);
  });
});
