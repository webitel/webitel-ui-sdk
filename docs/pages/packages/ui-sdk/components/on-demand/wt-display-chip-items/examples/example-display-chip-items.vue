<script setup>
const teams = [
	{
		id: '1',
		name: 'Support',
	},
	{
		id: '2',
		name: 'Sales',
	},
	{
		id: '3',
		name: 'Billing',
	},
	{
		id: '4',
		name: 'Onboarding',
	},
];
</script>

<template>
  <div class="example-display-chip-items">
    <wt-display-chip-items :items="teams" />
    <wt-display-chip-items
      :items="teams"
      title="Teams"
    />
    <wt-display-chip-items
      :items="teams"
      chip-color="secondary"
    />
    <wt-display-chip-items :items="teams.slice(0, 1)" />
    <wt-display-chip-items :items="[]" />
  </div>
</template>

<style scoped>
.example-display-chip-items {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
</style>
