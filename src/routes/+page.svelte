<script>
  import NavTabs from '$lib/components/NavTabs.svelte';

  function handleTabChange(e) {
    console.log('Selected tab:', e.detail.tabId);
  }
</script>

<div class="container">
  <h1 class="text-center">Navigation Tabs Demo</h1>

  <NavTabs onchange={handleTabChange} />

  <p class="text-center" style="margin-top: var(--space-xl);">
    Click a tab or use arrow keys to navigate.
  </p>
</div>
