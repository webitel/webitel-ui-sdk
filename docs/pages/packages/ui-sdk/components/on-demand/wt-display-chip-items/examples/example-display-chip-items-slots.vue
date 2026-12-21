<script setup>
const participants = [
	{
		id: '1',
		name: 'Emily Johnson',
	},
	{
		id: '2',
		name: 'Alina Timoshenko',
	},
	{
		id: '3',
		name: 'John Smith',
	},
];
</script>

<template>
  <wt-display-chip-items
    :items="participants"
    hide-first-item
  >
    <template #activator="{ toggle }">
      <wt-button
        size="sm"
        variant="outlined"
        @click="toggle"
      >
        {{ participants.length }} participants
      </wt-button>
    </template>

    <template #items="{ items }">
      <div
        v-for="{ id, name } of items"
        :key="id"
        class="example-display-chip-items-slots__item"
      >
        <wt-avatar
          size="2xs"
          :username="name"
        />
        {{ name }}
      </div>
    </template>
  </wt-display-chip-items>
</template>

<style scoped>
.example-display-chip-items-slots__item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>
