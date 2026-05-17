<script>
  let { children } = $props();
</script>

<div class="app-shell">
  <main class="app-content">
    {@render children()}
  </main>
</div>

<style>
.app-shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1;
  width: 100%;
  max-width: var(--content-max);
  margin-inline: auto;
  padding-inline: var(--space-md);
  padding-block: var(--space-lg);
}

@media (min-width: 48rem) {
  .app-content {
    padding-inline: var(--space-lg);
  }
}

@media (min-width: 64rem) {
  .app-content {
    padding-inline: var(--space-xl);
  }
}
</style>
