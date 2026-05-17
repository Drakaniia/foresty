<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let activeTab = $state('home');

  const tabs = [
    { id: 'home', label: 'Home', icon: 'globe' },
    { id: 'game', label: 'Game', icon: 'gamepad' },
    { id: 'community', label: 'Community', icon: 'people' },
    { id: 'gift', label: 'Gift', icon: 'gift' },
    { id: 'impact', label: 'Impact', icon: 'smile' }
  ];

  function selectTab(tabId) {
    activeTab = tabId;
    dispatch('change', { tabId });
  }

  function handleKeydown(e, tabId) {
    const currentIndex = tabs.findIndex(t => t.id === activeTab);
    let newIndex = currentIndex;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      newIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      newIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      newIndex = tabs.length - 1;
    } else {
      return;
    }

    const newTab = tabs[newIndex];
    selectTab(newTab.id);
    document.getElementById(`tab-${newTab.id}`)?.focus();
  }
</script>

<nav class="nav-tabs" role="tablist" aria-label="Main navigation">
  {#each tabs as tab}
    <button
      id="tab-{tab.id}"
      class="nav-tab"
      class:active={activeTab === tab.id}
      role="tab"
      aria-selected={activeTab === tab.id}
      aria-controls="panel-{tab.id}"
      tabindex={activeTab === tab.id ? 0 : -1}
      onclick={() => selectTab(tab.id)}
      onkeydown={(e) => handleKeydown(e, tab.id)}
    >
      <span class="nav-tab-icon">
        {#if tab.icon === 'globe'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path d="M2 12h20"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </svg>
        {:else if tab.icon === 'gamepad'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="6" width="20" height="12" rx="4"/>
            <path d="M6 12h4"/>
            <path d="M8 10v4"/>
            <circle cx="16" cy="11" r="0.5" fill="currentColor"/>
            <circle cx="18" cy="13" r="0.5" fill="currentColor"/>
          </svg>
        {:else if tab.icon === 'people'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="7" r="3"/>
            <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
            <circle cx="17" cy="8" r="2.5"/>
            <path d="M21 21v-1.5a3 3 0 0 0-2-2.83"/>
          </svg>
        {:else if tab.icon === 'gift'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="8" width="18" height="13" rx="1"/>
            <path d="M12 8v13"/>
            <path d="M3 12h18"/>
            <path d="M12 8c-1.5-2-4-3-4-1s2 3 4 1"/>
            <path d="M12 8c1.5-2 4-3 4-1s-2 3-4 1"/>
          </svg>
        {:else if tab.icon === 'smile'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/>
            <circle cx="15" cy="9" r="1" fill="currentColor" stroke="none"/>
          </svg>
        {/if}
      </span>
      <span class="nav-tab-label">{tab.label}</span>
    </button>
  {/each}
</nav>

<style>
  .nav-tabs {
    display: flex;
    position: relative;
    border-bottom: 2px solid #e0e0e0;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .nav-tabs::-webkit-scrollbar {
    display: none;
  }

  .nav-tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-xs);
    flex: 1;
    min-width: 0;
    padding: var(--space-sm) var(--space-xs);
    border: none;
    background: transparent;
    color: #666;
    font-family: inherit;
    font-size: var(--text-xs);
    font-weight: 500;
    cursor: pointer;
    position: relative;
    transition: color var(--transition-base);
    -webkit-tap-highlight-color: transparent;
    min-height: auto;
    min-width: auto;
  }

  .nav-tab::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    right: 0;
    height: 3px;
    background: transparent;
    border-radius: 3px 3px 0 0;
    transition: background var(--transition-base);
  }

  .nav-tab.active {
    color: #22c55e;
  }

  .nav-tab.active::after {
    background: #22c55e;
  }

  .nav-tab:hover:not(.active) {
    color: #333;
  }

  .nav-tab:focus-visible {
    outline: 2px solid #22c55e;
    outline-offset: -2px;
    border-radius: var(--radius-sm);
  }

  .nav-tab-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }

  .nav-tab-icon svg {
    width: 100%;
    height: 100%;
  }

  .nav-tab-label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  @media (min-width: 48rem) {
    .nav-tab {
      flex-direction: row;
      gap: var(--space-sm);
      padding: var(--space-md) var(--space-lg);
      font-size: var(--text-sm);
    }

    .nav-tab-icon {
      width: 20px;
      height: 20px;
    }
  }

  @media (min-width: 64rem) {
    .nav-tab {
      padding: var(--space-md) var(--space-xl);
    }
  }

  @media (prefers-color-scheme: dark) {
    .nav-tabs {
      border-bottom-color: #444;
    }

    .nav-tab {
      color: #999;
    }

    .nav-tab:hover:not(.active) {
      color: #ccc;
    }

    .nav-tab.active {
      color: #4ade80;
    }

    .nav-tab.active::after {
      background: #4ade80;
    }

    .nav-tab:focus-visible {
      outline-color: #4ade80;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .nav-tab,
    .nav-tab::after {
      transition: none;
    }
  }
</style>
