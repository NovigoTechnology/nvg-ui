import { beforeAll, describe, expect, it, vi } from 'vitest';
import { useQuickEntry } from './useQuickEntry';

beforeAll(() => {
  globalThis.__ = text => text;
});

const FIELDS = [
  { fieldtype: 'Section Break', label: 'Data', columns: 3 },
  { fieldname: 'first_name', label: 'Name', fieldtype: 'Data', reqd: 1 },
  { fieldtype: 'Column Break' },
  { fieldname: 'country', label: 'Country', fieldtype: 'Link', default: 'Argentina' },
  { fieldtype: 'Section Break', label: 'Contact' },
  {
    fieldname: 'email',
    label: 'Email',
    fieldtype: 'Data',
    mandatory_depends_on: 'eval:!doc.no_email',
    read_only_depends_on: 'eval:doc.no_email',
    validations: [
      { condition: 'eval:doc.email', rule: doc => doc.email.includes('@'), message: 'Bad email' },
    ],
  },
  { fieldname: 'no_email', label: 'No email', fieldtype: 'Check', depends_on: 'eval:!doc.email' },
];

const opened = (api = async ({ data }) => ({ name: 'P-1', ...data })) => {
  const store = useQuickEntry();
  store.open(FIELDS, api, 'Patient');
  return store;
};

const field = (store, fieldname) =>
  store.sections.flatMap(section => section.fields).find(item => item.fieldname === fieldname);

describe('useQuickEntry', () => {
  it('groups the fields by section, with their columns and defaults', () => {
    const store = opened();
    expect(
      store.sections.map(({ title, columns, fields }) => [title, columns, fields.length])
    ).toEqual([
      ['Data', 3, 2],
      ['Contact', null, 2],
    ]);
    expect(store.fieldValues).toEqual({ country: 'Argentina' });
  });

  it('resolves the conditions for the current values', () => {
    const store = opened();
    expect(field(store, 'email')).toMatchObject({ reqd: true, disabled: false });
    store.fieldValues.no_email = 1;
    expect(field(store, 'email')).toMatchObject({ reqd: false, disabled: true });
    store.fieldValues = { email: 'a@b.com' };
    expect(field(store, 'no_email')).toBeUndefined();
  });

  it('builds the filters of a Link from the document', () => {
    const store = useQuickEntry();
    store.open(
      [{ fieldname: 'plan', fieldtype: 'Link', filters: doc => ({ payer: doc.payer }) }],
      'x'
    );
    store.fieldValues.payer = 'P1';
    expect(field(store, 'plan').filters).toEqual({ payer: 'P1' });
  });

  it('does not save while something required is missing or invalid', async () => {
    const api = vi.fn();
    const store = opened(api);
    store.fieldValues.email = 'nope';
    expect(await store.save()).toEqual({
      success: false,
      missingFields: ['Name'],
      fieldErrors: { email: 'Bad email' },
    });
    expect(api).not.toHaveBeenCalled();
  });

  it('keeps the error a component reported', async () => {
    const store = opened();
    Object.assign(store.fieldValues, { first_name: 'Ana', no_email: 1 });
    store.fieldErrors.first_name = 'Taken';
    expect(await store.save()).toMatchObject({
      success: false,
      fieldErrors: { first_name: 'Taken' },
    });
  });

  it('creates with the filled values', async () => {
    const store = opened();
    Object.assign(store.fieldValues, { first_name: 'Ana', no_email: 1, middle_name: '' });
    expect(await store.save()).toEqual({
      success: true,
      doc: { name: 'P-1', first_name: 'Ana', no_email: 1, country: 'Argentina' },
    });
  });

  it('edits only what changed, without applying defaults', async () => {
    const api = vi.fn(async () => 'P-1');
    const store = useQuickEntry();
    const values = { first_name: 'Ana', email: 'a@b.com', ids: [{ id: 1 }] };
    store.edit(FIELDS, api, 'P-1', 'Patient', values);
    expect(await store.save()).toMatchObject({ success: true, noChanges: true });
    store.fieldValues.ids[0].id = 2;
    store.fieldValues.phone = '';
    expect(await store.save()).toEqual({ success: true, doc: { name: 'P-1' } });
    expect(api).toHaveBeenCalledExactlyOnceWith({ doc_name: 'P-1', data: { ids: [{ id: 2 }] } });
    expect(values.ids[0].id).toBe(1);
  });

  it('reports a failed save and lets try again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = opened(async () => {
      throw new Error('no');
    });
    Object.assign(store.fieldValues, { first_name: 'Ana', no_email: 1 });
    expect(await store.save()).toEqual({ success: false });
    expect(store.disabledButton).toBe(false);
  });

  it('gives independent stores', () => {
    const first = opened();
    const second = useQuickEntry();
    first.fieldValues.first_name = 'Ana';
    expect(second.fieldValues).toEqual({});
    expect(second.visible).toBe(false);
  });
});
