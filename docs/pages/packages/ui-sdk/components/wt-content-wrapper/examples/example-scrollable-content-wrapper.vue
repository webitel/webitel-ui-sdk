<template>
  <div style="display: flex; height: 320px; padding: 16px; background: var(--wt-page-background-color)">
    <wt-layout>
      <wt-content-wrapper>Header / action bar</wt-content-wrapper>
      <wt-content-wrapper align="stretch" scrollable>
        <div v-for="item in 30" :key="item">List item {{ item }}</div>
      </wt-content-wrapper>
    </wt-layout>
  </div>
</template>
