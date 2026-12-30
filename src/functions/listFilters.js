const isEmpty = value => value === undefined || value === null || value === '';

/** @param {Array<{ fields: Object[] }>} sections */
const fieldsOf = sections => sections.flatMap(section => section.fields);

/**
 * The values the filters start with: those of the fields that define `value`.
 * @param {Array<{ fields: Object[] }>} sections
 * @returns {Record<string, any>} Values by fieldname
 */
export function defaultFilterValues(sections) {
  return Object.fromEntries(
    fieldsOf(sections)
      .filter(field => !isEmpty(field.value))
      .map(field => [field.fieldname, field.value])
  );
}

/**
 * The Frappe filters for the values picked: Data fields match the text anywhere, the rest are equal
 * to the value. Fields without a value do not filter.
 * @param {Array<{ fields: Object[] }>} sections
 * @param {Record<string, any>} values - By fieldname
 * @returns {Array[]}
 */
export function buildFilters(sections, values) {
  return fieldsOf(sections)
    .filter(field => !isEmpty(values[field.fieldname]))
    .map(field => {
      const value = values[field.fieldname];
      if (field.fieldtype === 'Data') return [field.fieldname, 'like', `%${value}%`];
      return [field.fieldname, '=', value];
    });
}

/**
 * Options of a Select filter as `{ label, value }`, with one that removes the filter first. The
 * doctype gives them as text, one per line; a page may give an array.
 * @param {string|Array<string|{ label: string, value: string }>} options
 * @param {string} allLabel - Label of the option that removes the filter
 */
export function filterOptions(options, allLabel) {
  const list = typeof options === 'string' ? options.split('\n') : options || [];
  return [
    { label: allLabel, value: '' },
    ...list
      .map(option => (typeof option === 'object' ? option : { label: option, value: option }))
      .filter(option => !isEmpty(option.value)),
  ];
}
