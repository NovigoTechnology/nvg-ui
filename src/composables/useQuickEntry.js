import { reactive } from 'vue';
import { cloneDeep, isEqual } from 'lodash-es';
import { call } from '../libs/frappe-client';

/**
 * Evaluates a condition on the document: a function that receives it, or a Frappe `eval:`
 * expression. Without a condition, or when it throws, the answer is `fallback`.
 * @param {string|Function|null|undefined} condition
 * @param {Object} doc
 * @param {boolean} fallback
 * @returns {boolean}
 */
const evaluate = (condition, doc, fallback) => {
  if (!condition) return fallback;
  try {
    if (typeof condition === 'function') return !!condition(doc);
    if (!condition.startsWith('eval:')) return !!doc[condition];
    return !!Function('doc', `return (${condition.slice(5)})`)(doc);
  } catch (error) {
    console.error(error);
    return fallback;
  }
};

/** @param {*} value */
const isEmpty = value => value == null || value === '' || (Array.isArray(value) && !value.length);

/**
 * Store that drives a QuickEntry: the field list, the values, their validation and the saving.
 * Each call returns an independent reactive store, so a screen can hold more than one.
 */
export const useQuickEntry = () => {
  const store = reactive({
    fields: [],
    fieldValues: {},
    originalValues: {},
    sectionState: {},
    missingFields: [],
    fieldErrors: {},
    visible: false,
    disabledButton: false,
    mode: 'create',
    docName: null,
    api: null,
    label: '',

    /**
     * The visible fields grouped by their "Section Break", with `reqd`, `disabled` and `filters`
     * already resolved for the current values. A disabled field is never required.
     */
    get sections() {
      const sections = [];
      let current = { title: null, collapsible: false, columns: null, fields: [] };
      const close = () => {
        if (current.fields.length) sections.push(current);
      };
      for (const field of this.fields) {
        if (field.fieldtype === 'Section Break') {
          close();
          current = {
            title: field.label || null,
            collapsible: !!field.collapsible,
            columns: field.columns || null,
            fields: [],
          };
        } else if (
          field.fieldtype !== 'Column Break' &&
          !field.hidden &&
          evaluate(field.depends_on, this.fieldValues, true)
        ) {
          current.fields.push(this.resolveField(field));
        }
      }
      close();
      return sections;
    },

    /** @param {Object} field */
    resolveField(field) {
      const doc = this.fieldValues;
      const disabled = !!field.disabled || evaluate(field.read_only_depends_on, doc, false);
      return {
        ...field,
        disabled,
        reqd: !disabled && (!!field.reqd || evaluate(field.mandatory_depends_on, doc, false)),
        filters: typeof field.filters === 'function' ? field.filters(doc) : field.filters,
      };
    },

    /**
     * Resets the form and shows the dialog.
     * @param {'create'|'edit'} mode
     * @param {{ fields: Object[], api: string|Function, label?: string, values?: Object, docName?: string }} options
     */
    start(mode, { fields, api, label = '', values = {}, docName = null }) {
      const defaults = {};
      if (mode === 'create') {
        for (const field of fields) {
          if (field.fieldname && !isEmpty(field.default)) defaults[field.fieldname] = field.default;
        }
      }
      this.fields = fields;
      this.fieldValues = { ...defaults, ...cloneDeep(values) };
      this.originalValues = cloneDeep(values);
      this.sectionState = {};
      this.missingFields = [];
      this.fieldErrors = {};
      this.disabledButton = false;
      this.mode = mode;
      this.docName = docName;
      this.api = api;
      this.label = label;
      this.visible = true;
    },

    /** Opens the dialog to create a document. */
    open(fields, api, label = '', values = {}) {
      this.start('create', { fields, api, label, values });
    },

    /** Opens the dialog to edit `docName`, with its current values. */
    edit(fields, api, docName, label = '', values = {}) {
      this.start('edit', { fields, api, label, values, docName });
    },

    close() {
      this.visible = false;
    },

    /** @param {{ title: string|null, collapsible: boolean }} section */
    toggleSection(section) {
      if (!section.collapsible) return;
      const title = section.title || '';
      this.sectionState[title] = this.sectionState[title] === false;
    },

    /**
     * A Select's options, given as a list or as Frappe's one-per-line text.
     * @param {Object} field
     */
    getSelectOptions(field) {
      const options = Array.isArray(field.options)
        ? field.options
        : (field.options || '').split('\n');
      return options.filter(Boolean).map(option => ({ label: __(option), value: option }));
    },

    /**
     * Runs a field's `validations` and keeps the message of the first rule that fails. A field
     * without them keeps the error its own component reported.
     * @param {Object} field
     */
    validateField(field) {
      if (!field.validations?.length) return;
      const doc = this.fieldValues;
      const failed = field.validations.find(
        ({ condition, rule }) => evaluate(condition, doc, true) && !evaluate(rule, doc, true)
      );
      if (failed) this.fieldErrors[field.fieldname] = failed.message;
      else delete this.fieldErrors[field.fieldname];
    },

    /**
     * Checks the visible fields: the required ones have a value and none is invalid.
     * @returns {{ missingFields: string[], fieldErrors: Object }|null} What is wrong, if anything.
     */
    validate() {
      const fields = this.sections.flatMap(section => section.fields);
      this.missingFields = fields
        .filter(field => field.reqd && isEmpty(this.fieldValues[field.fieldname]))
        .map(field => field.label);
      fields.forEach(field => this.validateField(field));
      const fieldErrors = Object.fromEntries(
        fields
          .filter(field => !field.disabled && this.fieldErrors[field.fieldname])
          .map(field => [field.fieldname, this.fieldErrors[field.fieldname]])
      );
      if (!this.missingFields.length && !Object.keys(fieldErrors).length) return null;
      return { missingFields: this.missingFields, fieldErrors };
    },

    /** What to save: the filled values of a new document, or the changed ones of an existing one. */
    getPayload() {
      const entries = Object.entries(this.fieldValues);
      if (this.mode === 'create') {
        return { data: Object.fromEntries(entries.filter(([, value]) => !isEmpty(value))) };
      }
      return {
        doc_name: this.docName,
        data: Object.fromEntries(
          entries.filter(([key, value]) => !isEqual(value ?? '', this.originalValues[key] ?? ''))
        ),
      };
    },

    /**
     * Validates and saves through `api`: a whitelisted method, or a function that receives the
     * payload and resolves to the document or its name.
     * @returns {Promise<{ success: boolean, doc?: Object, noChanges?: boolean, missingFields?: string[], fieldErrors?: Object }>}
     */
    async save() {
      const problems = this.validate();
      if (problems) return { success: false, ...problems };

      const payload = cloneDeep(this.getPayload());
      if (this.mode === 'edit' && !Object.keys(payload.data).length) {
        return { success: true, doc: { name: this.docName }, noChanges: true };
      }

      this.disabledButton = true;
      try {
        const saved =
          typeof this.api === 'function' ? await this.api(payload) : await call(this.api, payload);
        if (!saved) return { success: false };
        return { success: true, doc: typeof saved === 'string' ? { name: saved } : saved };
      } catch (error) {
        console.error(error);
        return { success: false };
      } finally {
        this.disabledButton = false;
      }
    },
  });

  return store;
};
