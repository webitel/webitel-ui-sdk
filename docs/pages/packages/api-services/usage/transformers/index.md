# Request Transformers

Transformers are pure functions which receive data and return transformed data.

## applyTransform

Apply transform functions to passed data.

```js
import { applyTransform } from '@webitel/api-services/api/transformers';

const result = applyTransform(data, [
  () => {},
  // ...
]);
```

## camelToSnake

Convert object keys from camelCase to snake_case, at every depth. Returns a transformer.

```js
import { camelToSnake } from '@webitel/api-services/api/transformers';

// => { user_id: 1, fields: ['first_name'] }
camelToSnake()({ userId: 1, fields: ['firstName'] });
```

Takes the same options as [`snakeToCamel`](#snaketocamel), except `strictSegments`.

## snakeToCamel

Convert object keys from snake_case to camelCase, at every depth. Returns a transformer.

```js
import { snakeToCamel } from '@webitel/api-services/api/transformers';

// => { userId: 1, tags: ['vipCustomer'] }
snakeToCamel()({ user_id: 1, tags: ['vip_customer'] });
```

By default string items of arrays are converted too, and only `x_y` pairs of lowercase letters are joined, so `a_b_c` becomes `aB_c`.

### Options

Pass the `skipKeys` array, or an options object. Every option is opt-in: leaving one out keeps the default above.

| Option | Type | Default | Effect |
| --- | --- | --- | --- |
| `skipKeys` | `string[]` | `[]` | Keys copied as-is, key and value, at any depth. |
| `convertArrayValues` | `boolean \| string[]` | `true` | `false`: keys only, string items of arrays stay. A list of keys: convert string items only in arrays under those keys. |
| `stopPaths` | `string[]` | `[]` | Dot paths of source keys whose value is copied as-is; the key itself is still converted. Array indices are left out, so `items.raw_data` matches every item. |
| `strictSegments` | `boolean` | `false` | `snakeToCamel` only: convert every segment, so `a_b_c` becomes `aBC`. |

```js
// same as before: skip `variables`, key and value
snakeToCamel(['variables']);

// keys only; keep `variables`' contents, but convert its key
// => { variableSetEvent: { threadId: 't-1', variables: { customer_name: 'Ann' } }, tags: ['vip_customer'] }
snakeToCamel({
  convertArrayValues: false,
  stopPaths: ['variable_set_event.variables'],
})({
  variable_set_event: { thread_id: 't-1', variables: { customer_name: 'Ann' } },
  tags: ['vip_customer'],
});

// convert string items only under `fields`
// => { fields: ['first_name'], tags: ['vipCustomer'] }
camelToSnake({ convertArrayValues: ['fields'] })({
  fields: ['firstName'],
  tags: ['vipCustomer'],
});

// => { aBC: 1 }
snakeToCamel({ strictSegments: true })({ a_b_c: 1 });
```

The same options are taken by `objSnakeToCamel`, `objCamelToSnake` and `objCamelToKebab` from `@webitel/api-services/utils`. The `CaseConvertOptions` type is exported from there too.

## generateUrl

Generate URL from passed params.

```js
import { generateUrl } from '@webitel/api-services/api/transformers';

const base = '/base';

// => /base?q1=v1&q2=v2
generateUrl(base)({ q1: 'v1', q2: 'v2' });
```

## addQueryParamsToUrl

Add query parameters to the URL.

```js
import { addQueryParamsToUrl } from '@webitel/api-services/api/transformers';

const url = 'api_url/base?page=1&page=2';
const queryArray = ['q=test*', 'user_id=2'];

// => api_url/base?page=1&page=2&q=test*&user_id=2
addQueryParamsToUrl(queryArray)(url);
```

## log

Log passed data.

```js
import { log } from '@webitel/api-services/api/transformers';

// => console.log('message'), returns 'message'
log('message');
```

## merge

Merge passed data.

```js
import { merge } from '@webitel/api-services/api/transformers';

const base = {
  value: 'value',
};

const data = {
  value2: 'value2',
};

// => { value: 'value', value2: 'value2' }
merge(base)(data);
```

## mergeEach

Merge each item of passed data.

```js
import { mergeEach } from '@webitel/api-services/api/transformers';

const base = {
  value: 'value',
};

const data = [
  {
    value2: 'value2',
  },
  {
    value3: 'value3',
  },
];

// => [{ value: 'value', value2: 'value2' }, { value: 'value', value3: 'value3' }]
mergeEach(base)(data);
```

## notify

emits `notification` event to the eventBus passed to api-services `setConfig({ eventBus })` (usually the `eventBus` from `@webitel/ui-sdk/scripts`). Without it nothing is shown.

- If passed data is an **Error**, emits event with type 'error' and text from Error;
- If passed data is a **Function**, calls it with callback which emits event with received data.

```js
import { notify } from '@webitel/api-services/api/transformers';

// case 1

const notificationCallback = ({
  // callback which actually emits event with received
  callback,
}) => {
  callback({ type: 'success', text: 'custom message' });
};

// => emits event; returns data;
notify(notificationCallback)(data);

// case 2

// => emits event; returns new Error('error message');
notify(new Error('error message'));
```

## sanitize

Sanitize passed data.

```js
import { sanitize } from '@webitel/api-services/api/transformers';

const fieldsToSend = ['field1', 'field2'];

// => { field1: 'value1', field2: 'value2' }
sanitize(fieldsToSend)({
  field1: 'value1',
  field2: 'value2',
  field3: 'value3',
});
```

## starToSearch

Add `*` to property from passed object, if not exists.

```js
import { starToSearch } from '@webitel/api-services/api/transformers';

// => { search: 'string*' }
starToSearch('search')({ search: 'string' });

// => { search: 'string*' }
starToSearch('search')({ search: 'string*' });
```

## withContext

You can pass withContext option to pass context into transformer function as a second argument.

example:

```js
const context = {
  value: '1',
  // ...
};

convert = () => {
  return applyTransform({}, [transformSchema], {
    withContext: context,
  });
};
```

How it passes context into transformer function:

```js
transformer(result, withContext);
```

That give you option to work with node context into transformer.
