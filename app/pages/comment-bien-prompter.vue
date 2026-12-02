<script setup>
/**
 * Guide « Comment bien prompter » (/comment-bien-prompter, /en/how-to-write-good-prompts).
 * Contenu dans data/guide.js. L'exemple « après » est généré par le moteur (RD-02) : il reste
 * toujours identique à ce que produit réellement le site.
 */
import { GUIDE, GUIDE_META, TOKENS } from '~/data/guide.js'
import { DOMAINS, CUSTOM_TEMPLATE } from '~/data/prompts/index.js'
import { buildPrompt, getInitialValues } from '~/utils/prompt-builder.js'

const { t, locale, lp } = useLocale()
const { siteUrl } = useRuntimeConfig().public
const g = computed(() => GUIDE[locale.value] ?? GUIDE.fr)
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')

// ─── Mise en forme légère des textes : **gras**, *italique*, `code`, [lien](adresse) ───
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
function md (text) {
  return escape(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => (href.startsWith('/')
      ? `<a href="${lp(href)}">${label}</a>`
      : `<a href="${href}" target="_blank" rel="noopener">${label}</a>`))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
}

// ─── Dates, auteur, temps de lecture ───
const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
const published = computed(() => dateFormat.value.format(new Date(GUIDE_META.published)))
const updated = computed(() => dateFormat.value.format(new Date(GUIDE_META.updated)))
const readingMinutes = computed(() => {
  const words = JSON.stringify(g.value).split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
})

// ─── Avant / après : le prompt réellement généré par le formulaire « Écrire un email délicat » ───
const EXAMPLE_ID = 'rd-02'
const exampleTemplate = DOMAINS.flatMap(d => d.templates).find(tpl => tpl.id === EXAMPLE_ID)
const BEFORE = {
  fr: 'Écris un mail pour relancer un client qui ne paie pas.',
  en: 'Write an email to chase a client who hasn\'t paid.'
}
const EXAMPLE_VALUES = {
  fr: { DESTINATAIRE: 'Claire', FAITS: 'Facture de 4 800 € impayée depuis 45 jours, deux relances restées sans réponse', ISSUE: 'Être payé sous 15 jours sans perdre le client' },
  en: { DESTINATAIRE: 'Claire', FAITS: '€4,800 invoice unpaid for 45 days, two reminders left unanswered', ISSUE: 'Get paid within 15 days without losing the client' }
}
const after = computed(() => {
  const lang = locale.value
  const text = buildPrompt(exampleTemplate, {
    ...getInitialValues(exampleTemplate, lang),
    SITUATION: 'relancer',
    RELATION_DEST: 'client',
    A_PRESERVER_EMAIL: ['relation'],
    ...EXAMPLE_VALUES[lang]
  }, { locale: lang })
  const lines = text.split('\n')
  return { head: lines.slice(0, 14).join('\n'), rest: lines.slice(14).join('\n'), count: lines.length - 14 }
})

// ─── Sommaire : section en cours de lecture ───
const activeId = ref('')
// Sommaire ouvert sur grand écran, replié sur mobile (pour arriver directement au texte).
const tocOpen = ref(true)
let observer
onMounted(() => {
  if (window.matchMedia('(max-width: 900px)').matches) tocOpen.value = false
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) activeId.value = entry.target.id
  }, { rootMargin: '-20% 0px -70% 0px' })
  document.querySelectorAll('.guide-section').forEach(el => observer.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())

// ─── SEO : article, FAQ, fil d'Ariane ───
useSeo(({ abs }) => ({
  title: `${g.value.metaTitle} | Promptailor`,
  description: g.value.description,
  path: '/comment-bien-prompter',
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: g.value.title,
        description: g.value.description,
        inLanguage: locale.value,
        datePublished: GUIDE_META.published,
        dateModified: GUIDE_META.updated,
        mainEntityOfPage: abs('/comment-bien-prompter'),
        image: siteUrl ? `${siteUrl}${locale.value === 'en' ? '/og-image-en.png' : '/og-image.png'}` : undefined,
        author: { '@type': 'Person', name: GUIDE_META.author.name, url: GUIDE_META.author.url, image: siteUrl && GUIDE_META.author.photo ? `${siteUrl}${GUIDE_META.author.photo}` : undefined },
        publisher: { '@type': 'Organization', name: 'Promptailor', url: abs('/') }
      },
      {
        '@type': 'FAQPage',
        mainEntity: g.value.sections.find(s => s.faq).faq.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('nav.home'), item: abs('/') },
          { '@type': 'ListItem', position: 2, name: g.value.breadcrumb, item: abs('/comment-bien-prompter') }
        ]
      }
    ]
  }
}))
useSeoMeta({ ogType: 'article', articlePublishedTime: GUIDE_META.published, articleModifiedTime: GUIDE_META.updated, articleAuthor: [GUIDE_META.author.url] })
</script>

<template>
  <div class="container guide">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <NuxtLink :to="lp('/')">{{ t('nav.home') }}</NuxtLink> / {{ g.breadcrumb }}
    </nav>

    <header class="guide-head">
      <h1>{{ g.title }}</h1>
      <p class="guide-lead">{{ g.lead }}</p>
      <div class="guide-byline">
        <a :href="GUIDE_META.author.url" target="_blank" rel="noopener author" class="guide-avatar" aria-hidden="true" tabindex="-1">
          <img v-if="GUIDE_META.author.photo" :src="GUIDE_META.author.photo" alt="" width="48" height="48" loading="eager" decoding="async">
          <template v-else>{{ GUIDE_META.author.initials }}</template>
        </a>
        <div class="small">
          <p>{{ g.by }} <a :href="GUIDE_META.author.url" target="_blank" rel="noopener author" class="guide-author">{{ GUIDE_META.author.name }}</a></p>
          <p class="muted">
            {{ g.published }} <time :datetime="GUIDE_META.published">{{ published }}</time>
            <template v-if="GUIDE_META.updated !== GUIDE_META.published"> · {{ g.updated }} <time :datetime="GUIDE_META.updated">{{ updated }}</time></template>
            · {{ fill(g.readingTime, { n: readingMinutes }) }}
          </p>
        </div>
      </div>
    </header>

    <div class="guide-layout">
      <!-- Sommaire : colonne fixe sur grand écran, repliable sur mobile -->
      <aside class="guide-toc">
        <details :open="tocOpen" @toggle="tocOpen = $event.target.open">
          <summary>{{ g.tocTitle }}</summary>
          <ol>
            <li v-for="section in g.sections" :key="section.id">
              <a :href="`#${section.id}`" :aria-current="activeId === section.id ? 'true' : undefined">{{ section.title }}</a>
            </li>
            <li><a href="#sources" :aria-current="activeId === 'sources' ? 'true' : undefined">{{ g.sourcesTitle }}</a></li>
          </ol>
        </details>
      </aside>

      <article class="guide-body">
        <section class="guide-tldr" :aria-label="g.tldrTitle">
          <h2>{{ g.tldrTitle }}</h2>
          <ul>
            <li v-for="(item, i) in g.tldr" :key="i" v-html="md(item)" />
          </ul>
        </section>

        <section v-for="section in g.sections" :id="section.id" :key="section.id" class="guide-section">
          <h2>{{ section.title }}</h2>

          <template v-for="(block, i) in section.blocks || []" :key="i">
            <p v-if="block.p" v-html="md(block.p)" />
            <h3 v-else-if="block.h3" :id="block.id">{{ block.h3 }}</h3>
            <ul v-else-if="block.ul"><li v-for="(item, j) in block.ul" :key="j" v-html="md(item)" /></ul>
            <ol v-else-if="block.ol"><li v-for="(item, j) in block.ol" :key="j" v-html="md(item)" /></ol>
            <pre v-else-if="block.code" class="guide-code"><code>{{ block.code }}</code></pre>

            <figure v-else-if="block.tokens" class="guide-tokens">
              <p class="token-row" :lang="block.tokens === 'en' || block.tokens === 'brand' ? 'en' : 'fr'">
                <span v-for="(part, j) in TOKENS[block.tokens].parts" :key="j" class="token" :class="`token-${j % 5}`">{{ part.replace(/ /g, '·') }}</span>
              </p>
              <figcaption class="small muted">
                {{ fill(g.tokenLabel, { n: TOKENS[block.tokens].parts.length, c: TOKENS[block.tokens].chars }) }}
                <template v-if="block.tokens === locale"> · {{ g.tokenNote }}</template>
              </figcaption>
            </figure>

            <aside v-else-if="block.callout" class="guide-callout">
              <p v-if="block.title" class="guide-callout-title">{{ block.title }}</p>
              <p v-html="md(block.callout)" />
            </aside>

            <div v-else-if="block.beforeAfter" class="guide-compare">
              <div>
                <p class="guide-compare-label">{{ g.beforeLabel }}</p>
                <pre class="guide-code guide-code--before"><code>{{ BEFORE[locale] }}</code></pre>
              </div>
              <div>
                <p class="guide-compare-label">{{ g.afterLabel }}</p>
                <pre class="guide-code"><code>{{ after.head }}</code></pre>
                <details class="guide-more">
                  <summary>{{ fill(g.afterMore, { n: after.count }) }}</summary>
                  <pre class="guide-code guide-code--rest"><code>{{ after.rest }}</code></pre>
                </details>
                <NuxtLink :to="lp(`/prompt/${EXAMPLE_ID}`)" class="guide-try">{{ g.tryIt }} →</NuxtLink>
              </div>
            </div>

            <div v-else-if="block.cta" class="guide-cta">
              <NuxtLink :to="lp('/#taches')" class="btn btn-gradient">{{ g.ctaTasks }} →</NuxtLink>
              <NuxtLink :to="lp(`/prompt/${CUSTOM_TEMPLATE.id}`)" class="btn">{{ g.ctaCustom }}</NuxtLink>
            </div>
          </template>

          <div v-if="section.faq" class="guide-faq">
            <details v-for="(item, j) in section.faq" :key="j">
              <summary>{{ item.q }}</summary>
              <p>{{ item.a }}</p>
            </details>
          </div>
        </section>

        <section id="sources" class="guide-section guide-sources">
          <h2>{{ g.sourcesTitle }}</h2>
          <ul>
            <li v-for="source in g.sources" :key="source.url">
              <a :href="source.url" target="_blank" rel="noopener">{{ source.label }}</a>
            </li>
          </ul>
        </section>
      </article>
    </div>
  </div>
</template>
