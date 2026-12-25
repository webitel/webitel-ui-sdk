<script setup>
import ExampleNotificationsBar from './examples/example-notifications-bar.vue';
</script>

# WtNotificationsBar

## Specification

Notification bar listens to <b>eventBus 'notification' event</b> and represents sent
notifications using wt-notification component. 'notification' <b>events</b> should have
the following <b>format</b>:

```js
{
  type: 'success',
  text: 'Notification message',
  timeout: 4,
  onClick: () => {},
}
```

'timeout' and 'onClick' are not required. 'timeout' is in seconds. If 'timeout'
is not specified notifications-bar message will be discarded after 4s.

If 'onClick' is passed, the message gets a pointer cursor. A click on the message
closes it and calls 'onClick'. A click on the close button only closes the message.

## Important

Notifications bar won't work without eventBus,
registered in plugin (check "Quick start" page).

## Example Notifications bar

::: raw
<ExampleNotificationsBar/>
:::

::: details Code
<<< ./examples/example-notifications-bar.vue
:::
