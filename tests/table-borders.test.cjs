const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function getConfig(preset) {
  let result;
  const item = {};
  const wrapped = {
    0: item, length: 1,
    hasClass: () => false,
    attr: name => name === 'data-preset' ? preset : undefined,
    addClass() { return this; },
    trigger() { return this; }
  };
  const $ = () => wrapped;
  $.Deferred = () => ({resolve() {}, reject() {}});
  $.extend = Object.assign;
  $.isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === null || Object.getPrototypeOf(value).constructor.name === 'Object');
  const ClassicEditor = {create(config) {
    result = config;
    return {then() {}};
  }};
  const CRM = {$, _: {}, wysiwyg: {}, config: {locale: 'en_US'}};
  vm.runInNewContext(fs.readFileSync(`${__dirname}/../js/wysiwyg/crm.ckeditor5.js`, 'utf8'), {
    CRM, ClassicEditor, window: {ClassicEditor}
  });
  CRM.wysiwyg._create(item);
  return result;
}

// Runs the plugin with the small part of CKEditor's conversion that it uses.
function borderConversion() {
  const listeners = {upcast: [], dataDowncast: []};
  const schema = [];
  const editor = {
    model: {schema: {extend: (name, definition) => schema.push([name, definition.allowAttributes])}},
    conversion: {for: group => ({add: helper => helper({
      on: (name, callback, options = {}) => listeners[group].push({name, callback, priority: options.priority || 'normal'})
    })})}
  };
  const Plugin = getConfig().extraPlugins.find(plugin => plugin.name === 'tableBorderAttribute');
  assert.ok(Plugin, 'The plugin that keeps the border attribute is registered');
  new Plugin(editor).init();
  return {listeners, schema};
}

function upcast(listeners, border) {
  const viewItem = {getAttribute: name => name === 'border' ? border : undefined};
  const consumed = [];
  const attributes = {};
  const table = {is: (type, name) => type === 'element' && name === 'table'};
  const api = {
    consumable: {consume: (item, what) => {
      assert.equal(item, viewItem);
      consumed.push(...what.attributes);
      return true;
    }},
    writer: {setAttribute: (name, value, element) => {
      assert.equal(element, table);
      attributes[name] = value;
    }}
  };
  const run = priority => listeners.upcast.filter(listener => listener.priority === priority)
    .forEach(({name, callback}) => {
      assert.equal(name, 'element:table');
      callback({name}, priority === 'low' ? {viewItem, modelRange: {start: {nodeAfter: table}}} : {viewItem}, api);
    });
  run('highest');
  const takenFirst = [...consumed];
  run('low');
  return {takenFirst, attributes};
}

for (const preset of [undefined, 'civimail', 'formbuilder', 'frontend']) {
  test(`no border is equal to the default, none included (${preset || 'default'})`, () => {
    const {table} = getConfig(preset);
    // CKEditor leaves out a border value that is equal to its default.
    for (const key of ['tableProperties', 'tableCellProperties']) {
      const {borderStyle, borderWidth, borderColor} = table[key].defaultProperties;
      assert.deepEqual([borderStyle, borderWidth, borderColor], ['', '', '']);
    }
    assert.equal(table.tableProperties.defaultProperties.alignment, 'blockLeft');
  });
}

for (const border of ['1', '2', '0', '']) {
  test(`border="${border}" is kept on the table`, () => {
    const {listeners, schema} = borderConversion();
    assert.deepEqual(schema, [['table', 'civiTableBorder']]);
    const {takenFirst, attributes} = upcast(listeners, border);
    assert.deepEqual(takenFirst, ['border'], 'Taken before CKEditor turns it into a width');
    assert.deepEqual(attributes, {civiTableBorder: border});

    const written = [];
    const table = {is: (type, name) => type === 'element' && name === 'table', getChildren: () => []};
    const figure = {is: (type, name) => type === 'element' && name === 'figure', getChildren: () => [table]};
    const [{name, callback}] = listeners.dataDowncast;
    assert.equal(name, 'attribute:civiTableBorder:table');
    callback({name}, {item: 'model table', attributeNewValue: border}, {
      mapper: {toViewElement: () => figure},
      consumable: {consume: () => true},
      writer: {setAttribute: (...args) => written.push(args)}
    });
    assert.deepEqual(written, [['border', border, table]]);
  });
}

test('a table without a border attribute gets none', () => {
  const {listeners} = borderConversion();
  assert.deepEqual(upcast(listeners, undefined), {takenFirst: [], attributes: {}});
});

for (const preset of [undefined, 'civimail']) {
  test(`the attributes that draw or colour the lines of a table are kept (${preset || 'default'})`, () => {
    const rules = getConfig(preset).htmlSupport.allow.filter(rule => rule.name.test && rule.name.test('table'));
    for (const attribute of ['rules', 'frame', 'bordercolor']) {
      assert.ok(rules.some(rule => Array.isArray(rule.attributes) && rule.attributes.includes(attribute)), attribute);
    }
  });
}
