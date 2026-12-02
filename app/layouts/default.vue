<script setup>
const { t, lp } = useLocale()
</script>

<template>
  <div class="app">
    <a href="#main" class="skip-link">{{ t('nav.skip') }}</a>
    <AppHeader />
    <LocaleBanner />
    <main id="main" class="app-main">
      <slot />
    </main>
    <footer class="app-footer">
      <div class="container app-footer-inner">
        <div class="footer-text small muted">
          <p class="footer-credit">
            {{ t('footer.credit') }}
            <a href="https://edouard-herrengt.com/" target="_blank" rel="noopener" class="author"><span class="author-name">Dev Ed</span></a>
          </p>
          <nav class="footer-links" :aria-label="t('nav.footer')">
            <NuxtLink :to="lp('/comment-bien-prompter')">{{ t('nav.guide') }}</NuxtLink>
            <NuxtLink :to="lp('/mentions-legales')">{{ t('legal.title') }}</NuxtLink>
          </nav>
        </div>
        <NuxtLink :to="lp('/')" class="footer-brand">
          <AppLogo />
        </NuxtLink>
      </div>
    </footer>
  </div>
</template>