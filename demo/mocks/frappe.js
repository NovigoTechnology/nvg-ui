export const DOCTYPE_DATA = {
  Customer: [
    { value: 'CUST-0001', label: 'Acme Corp' },
    { value: 'CUST-0002', label: 'Globex SA' },
    { value: 'CUST-0003', label: 'Umbrella Inc' },
    { value: 'CUST-0004', label: 'Initech' },
    { value: 'CUST-0005', label: 'Wayne Enterprises' },
  ],
  Item: [
    { value: 'ITEM-001', label: 'Widget A', description: 'General purpose widget, steel finish' },
    { value: 'ITEM-002', label: 'Widget B', description: 'Reinforced widget for heavy-duty use' },
    { value: 'ITEM-003', label: 'Gadget C', description: 'Compact gadget, battery included' },
    { value: 'ITEM-004', label: 'Widget C', description: 'Lightweight widget, plastic finish' },
    { value: 'ITEM-005', label: 'Gadget A', description: 'Entry-level gadget, no accessories' },
    { value: 'ITEM-006', label: 'Gadget B', description: 'Mid-range gadget, travel case included' },
    {
      value: 'ITEM-007',
      label: 'Tool Kit A',
      description: 'Basic maintenance kit with compact tools',
    },
    {
      value: 'ITEM-008',
      label: 'Tool Kit B',
      description: 'Extended maintenance kit for workshop use',
    },
    {
      value: 'ITEM-009',
      label: 'Cable Pack A',
      description: 'Assorted cable pack, one meter length',
    },
    {
      value: 'ITEM-010',
      label: 'Cable Pack B',
      description: 'Assorted cable pack, reinforced connectors',
    },
    {
      value: 'ITEM-011',
      label: 'Adapter A',
      description: 'Universal adapter for standard accessories',
    },
    {
      value: 'ITEM-012',
      label: 'Adapter B',
      description: 'Compact adapter with reinforced housing',
    },
    { value: 'ITEM-013', label: 'Mount A', description: 'Adjustable desk mount, matte finish' },
    { value: 'ITEM-014', label: 'Mount B', description: 'Wall mount with quick-release bracket' },
    { value: 'ITEM-015', label: 'Case A', description: 'Protective carrying case, soft interior' },
  ],
};

function searchLink({ doctype, txt = '', page_length } = {}) {
  const pool = DOCTYPE_DATA[doctype] || [];
  const q = txt.toLowerCase();
  const filtered = pool.filter(
    o => o.value.toLowerCase().includes(q) || o.label.toLowerCase().includes(q)
  );
  const limit = Number(page_length);
  const visible = Number.isFinite(limit) && limit > 0 ? filtered.slice(0, limit) : filtered;
  const results = visible.map(o => ({
    value: o.value,
    label: o.label,
    description: o.description || o.label,
  }));

  results.total_count = filtered.length;
  return results;
}

const COUNTRY_INFO = {
  Argentina: { code: 'AR', isd: '+54' },
  Brazil: { code: 'BR', isd: '+55' },
  'United States': { code: 'US', isd: '+1' },
  Spain: { code: 'ES', isd: '+34' },
};

const linkTitleCache = {};

/**
 * Every call the mock answers, in order, and an optional `delay(method, args)` in milliseconds.
 * The E2E tests read the first and set the second to answer some searches later than others.
 */
window.mockServer = window.mockServer || { calls: [], delay: null };

/**
 * Stands in for a whitelisted method that does not follow the link-query signature, the kind
 * LinkField reaches through `customCall`: it answers with `name` and `title`.
 */
function customSearch({ doctype = 'Customer', txt = '' } = {}) {
  return searchLink({ doctype, txt }).map(row => ({ name: row.value, title: row.label }));
}

/** Documents GenericList lists: 45 tasks, one of every three closed. */
const TASKS = Array.from({ length: 45 }, (_, index) => ({
  name: `TASK-${String(index + 1).padStart(3, '0')}`,
  subject: `Task ${String(index + 1).padStart(3, '0')}`,
  due_date: `2026-01-${String((index % 28) + 1).padStart(2, '0')}`,
  status: index % 3 ? 'Open' : 'Closed',
  is_urgent: index % 2,
}));

const filterTasks = (filters = []) =>
  TASKS.filter(task =>
    filters.every(([fieldname, operator, value]) =>
      operator === 'like'
        ? task[fieldname].includes(value.replaceAll('%', ''))
        : task[fieldname] === value
    )
  );

function getList({ filters, order_by = 'name asc', limit_start, limit_page_length }) {
  const [fieldname, order] = order_by.split(' ');
  const direction = order === 'desc' ? -1 : 1;
  return filterTasks(filters)
    .sort((a, b) => direction * String(a[fieldname]).localeCompare(String(b[fieldname])))
    .slice(limit_start, limit_start + limit_page_length)
    .map(task => ({ ...task }));
}

/** Status Flow Actions of every task: a primary one, one with a comment and a Web one. */
const FLOW_ACTIONS = [
  { name: 'FA-1', title: 'Close Task', action_type: 'Both', is_primary_web_action: 1 },
  {
    name: 'FA-2',
    title: 'Reject',
    action_type: 'Both',
    allow_comment: 1,
    required_comment: 1,
  },
  { name: 'FA-3', title: 'Print', action_type: 'Web', web_method: 'print_task' },
];

async function handleMethod(method, args) {
  window.mockServer.calls.push({ method, args });
  const delay = window.mockServer.delay?.(method, args);
  if (delay) await new Promise(resolve => setTimeout(resolve, delay));
  if (method === 'frappe.desk.search.search_link') return searchLink(args);
  if (method === 'demo.custom_search') return customSearch(args);
  if (method === 'frappe.geo.country_info.get_country_timezone_info') {
    return { country_info: COUNTRY_INFO };
  }
  if (method === 'frappe.client.get_list') return getList(args);
  if (method === 'frappe.client.get_count') return filterTasks(args.filters).length;
  if (method === 'nvg_base.api.flow_control.get_list_flow_actions') {
    return {
      has_flow: true,
      actions: Object.fromEntries(args.names.map(name => [name, FLOW_ACTIONS])),
    };
  }
  if (method === 'nvg_base.api.flow_control.run_flow_action') return null;
  console.warn('[demo mock] unhandled frappe method:', method, args);
  return null;
}

window.$ = window.$ || { extend: Object.assign };

window.frappe = {
  provide(path) {
    let obj = window;
    path.split('.').forEach(key => {
      obj[key] = obj[key] || {};
      obj = obj[key];
    });
    return obj;
  },
  _(text, variable) {
    if (!text || variable == null) return text;
    const list = Array.isArray(variable) ? variable : [variable];
    return text.replace(/\{(\d+)\}/g, (m, i) => list[i] ?? m);
  },
  boot: {
    link_title_doctypes: ['Customer', 'Item'],
    sysdefaults: { date_format: 'dd-mm-yyyy' },
    docs: [{ code: 'AR' }],
  },
  /**
   * Mirrors ERPNext's own Item link formatter (erpnext/public/js/utils.js `add_link_title`):
   * a row whose title field differs from the link value renders as "CODE: Title". LinkField
   * delegates to whatever is registered here, so without an entry the formatter path — and
   * the "CODE: Title" display it produces — can't be exercised outside a real desk page.
   */
  form: {
    link_formatters: {
      Item(value, doc, df) {
        if (value && doc?.item_name) {
          if (doc.item_name !== value && doc[df.fieldname] === value) {
            return `${value}: ${doc.item_name}`;
          }
          return value;
        }
        return value;
      },
    },
  },
  set_route(...parts) {
    window.dispatchEvent(new CustomEvent('demo:set-route', { detail: parts }));
  },
  utils: {
    get_link_title(doctype, name) {
      return linkTitleCache[`${doctype}:${name}`];
    },
    async fetch_link_title(doctype, name) {
      const title = (DOCTYPE_DATA[doctype] || []).find(o => o.value === name)?.label || name;
      linkTitleCache[`${doctype}:${name}`] = title;
      return title;
    },
    add_link_title(doctype, name, title) {
      linkTitleCache[`${doctype}:${name}`] = title;
    },
  },
  call({ method, args, callback, error }) {
    return handleMethod(method, args)
      .then(result => {
        callback?.({ message: result });
        return { message: result };
      })
      .catch(err => {
        error?.(err);
        throw err;
      });
  },
  xcall(method, args) {
    return handleMethod(method, args);
  },
};
