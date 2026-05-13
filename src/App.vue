<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="app-header">
    <RouterLink class="brand" to="/">VHL Admin</RouterLink>
    <nav>
      <RouterLink to="/">Trang chủ</RouterLink>
      <RouterLink to="/organizations/internal">Tổ chức VHL</RouterLink>
      <RouterLink to="/organizations/external">Đối tác ngoài VHL</RouterLink>
    </nav>
  </header>

  <RouterView />
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0 1.5rem;
}

.brand {
  color: var(--color-heading);
  font-size: 1.2rem;
  font-weight: 700;
  white-space: nowrap;
}

nav {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}

nav a {
  border: 1px solid var(--color-border);
  border-radius: 6px;
  color: var(--color-text);
  padding: 0.45rem 0.75rem;
}

nav a.router-link-active {
  border-color: #2563eb;
  color: #1d4ed8;
}

@media (max-width: 720px) {
  .app-header {
    align-items: flex-start;
    flex-direction: column;
  }

  nav {
    justify-content: flex-start;
  }
}
</style>
