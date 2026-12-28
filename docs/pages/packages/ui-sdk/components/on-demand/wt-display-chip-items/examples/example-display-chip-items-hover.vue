<script setup>
const queues = [
	{
		id: '1',
		name: 'Inbound',
	},
	{
		id: '2',
		name: 'Callback',
	},
	{
		id: '3',
		name: 'VIP clients',
	},
];
</script>

<template>
  <wt-display-chip-items
    :items="queues"
    trigger="hover"
  />
</template>
