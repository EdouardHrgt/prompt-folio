<script setup>
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'
import { KINDS } from '~/data/prompts/kinds.js'
import { LLM_LINKS } from '~/locales/ui.js'
import { buildPrompt, getInitialValues } from '~/utils/prompt-builder.js'

const { t, l, locale, lp } = useLocale()
const route = useRoute()
const router = useRouter()

const activeDomains = DOMAINS.filter(d => !d.comingSoon)
const soonDomains = DOMAINS.filter(d => d.comingSoon)

// Phrase d'accroche : le texte autour de {llms}, puis les IA en liens séparés par « , » et « ou ».
const subtitle = computed(() => {
  const [before, after = ''] = t('home.subtitle').split('{llms}')
  return { before, after }
})
// ─── Exemple avant / après : un vrai prompt, généré par le moteur avec le modèle RD-02 ───
const EXAMPLE_ID = 'rd-02'
const exampleTemplate = DOMAINS.flatMap(d => d.templates).find(tpl => tpl.id === EXAMPLE_ID)
const EXAMPLE_VALUES = {
  fr: {
    DESTINATAIRE: 'Claire',
    FAITS: 'Facture de 4 800 € impayée depuis 45 jours, deux relances restées sans réponse',
    ISSUE: 'Être payé sous 15 jours sans perdre le client'
  },
  en: {
    DESTINATAIRE: 'Claire',
    FAITS: '€4,800 invoice unpaid for 45 days, two reminders left unanswered',
    ISSUE: 'Get paid within 15 days without losing the client'
  }
}
const example = computed(() => {
  const lang = locale.value === 'en' ? 'en' : 'fr'
  const values = {
    ...getInitialValues(exampleTemplate, lang),
    SITUATION: 'relancer',
    RELATION_DEST: 'client',
    A_PRESERVER_EMAIL: ['relation'],
    ...EXAMPLE_VALUES[lang]
  }
  const text = buildPrompt(exampleTemplate, values, { locale: lang })
  // On montre le cœur du prompt : la 1re ligne du rôle, puis contexte, données et tâche.
  // Le reste (mode, sources, format, vérifications) est résumé par son nombre de lignes.
  const lines = text.split('\n')
  const cut = lines.findIndex(line => /^### (MODE|INFORMATIONS|SOURCES)/.test(line))
  const head = lines.slice(0, cut > 0 ? cut : 24)
  const roleEnd = head.findIndex((line, i) => i > 0 && line === '')
  const shown = [head[0], head[1], '…', ...head.slice(roleEnd)]
  return { text: shown.join('\n').trim(), hidden: lines.length - (head.length - roleEnd) - 2 }
})

// Titre : le mot entre crochets dans la traduction (« Des prompts [professionnels]… ») est mis en couleur,
// et « \n » marque un retour à la ligne sur grand écran (sur mobile, le titre se coupe tout seul :
// garder une espace avant « \n » pour que les mots restent séparés).
const titleParts = computed(() => t('home.title')
  .split(/(\[[^\]]+\]|\n)/)
  .filter(Boolean)
  .map(text => {
    if (text === '\n') return { br: true }
    return text.startsWith('[') ? { text: text.slice(1, -1), hl: true } : { text, hl: false }
  }))

// Les 3 étapes de l'accroche, chacune avec son icône (data/prompts/icons.js)
const STEPS = [
  { n: 1, icon: 'list-checks' },
  { n: 2, icon: 'square-pen' },
  { n: 3, icon: 'clipboard-copy' }
]

// Nombres affichés dans l'accroche : calculés, pour rester justes quand on ajoute des tâches.
const taskCount = activeDomains.reduce((n, d) => n + d.templates.length, 0)

function goToTasks () {
  document.getElementById('taches')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const separator = i => (i === LLM_LINKS.length - 1 ? '' : i === LLM_LINKS.length - 2 ? ` ${t('list.or')} ` : ', ')

// ─── Filtre : type de livrable + recherche libre ───────────────
const kind = ref('')
const query = ref('')

// Minuscules et sans accents, pour que « reecrire » trouve « Réécrire ».
const normalize = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// La recherche porte sur le titre, le résumé et le nom du domaine, dans la langue affichée.
const matchesQuery = (tpl, domain) => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const haystack = normalize(`${l(tpl.title)} ${l(tpl.summary)} ${l(domain.label)}`)
  return words.every(word => haystack.includes(word))
}

// Nombre de tâches par type, parmi celles qui correspondent à la recherche.
const kindCounts = computed(() => {
  const counts = { '': 0 }
  for (const domain of activeDomains) {
    for (const tpl of domain.templates) {
      if (!matchesQuery(tpl, domain)) continue
      counts[''] += 1
      for (const k of tpl.kinds) counts[k] = (counts[k] || 0) + 1
    }
  }
  return counts
})

const visibleDomains = computed(() => activeDomains
  .map(domain => ({
    ...domain,
    templates: domain.templates.filter(tpl => (!kind.value || tpl.kinds.includes(kind.value)) && matchesQuery(tpl, domain))
  }))
  .filter(domain => domain.templates.length))

const visibleCount = computed(() => visibleDomains.value.reduce((n, d) => n + d.templates.length, 0))

// ─── Bandeau de navigation : le domaine en cours de lecture est mis en avant ─
const activeId = ref('')
const sectionId = id => `domaine-${id}`

// Le domaine actif est le dernier dont le titre est passé sous le haut de l'écran ;
// tout en bas de page, c'est le dernier domaine (souvent trop court pour remonter jusque-là).
// Pendant le défilement lancé par un clic dans le bandeau, le domaine cliqué reste actif
// (sinon les domaines traversés s'allumeraient tour à tour).
let lockedUntil = 0
// Domaine cliqué : reste actif en bas de page (sinon le dernier domaine prend toujours la main),
// jusqu'à ce que l'utilisateur fasse défiler lui-même.
let clickedId = ''
const forgetClick = () => { clickedId = '' }

function updateActive () {
  if (Date.now() < lockedUntil) return
  const ids = visibleDomains.value.map(d => d.id)
  if (!ids.length) return
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  let current = ids[0]
  for (const id of ids) {
    const el = document.getElementById(sectionId(id))
    if (el && el.getBoundingClientRect().top <= 140) current = id
  }
  activeId.value = atBottom ? (clickedId && ids.includes(clickedId) ? clickedId : ids.at(-1)) : current
}

let frame = 0
const onScroll = () => {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(updateActive)
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  for (const type of ['wheel', 'touchmove', 'keydown']) window.addEventListener(type, forgetClick, { passive: true })
  updateActive()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  for (const type of ['wheel', 'touchmove', 'keydown']) window.removeEventListener(type, forgetClick)
  cancelAnimationFrame(frame)
})
watch(visibleDomains, () => nextTick(updateActive))

// Sur mobile, le bandeau défile horizontalement : on garde le lien actif visible.
const navRef = ref(null)
watch(activeId, id => {
  const link = navRef.value?.querySelector(`[data-domain="${id}"]`)
  if (link && navRef.value.scrollWidth > navRef.value.clientWidth) {
    navRef.value.scrollTo({ left: link.offsetLeft - 16, behavior: 'smooth' })
  }
})

function goTo (id) {
  activeId.value = id
  clickedId = id
  lockedUntil = Date.now() + 1500
  // Fin du défilement : on rend la main au suivi normal (scrollend n'existe pas partout, d'où le délai ci-dessus).
  window.addEventListener('scrollend', () => { lockedUntil = 0 }, { once: true })
  document.getElementById(sectionId(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// « Mon espace » (favoris, presets) : entrée de navigation quand il y a quelque chose à montrer.
const { library } = useLibrary()
const hasSpace = computed(() => library.ready && (library.favorites.length > 0 || library.presets.length > 0))
const goToSpace = () => document.getElementById('mon-espace')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// Prompt sur mesure : la recherche en cours devient l'objectif de départ.
const customLink = computed(() => {
  const q = query.value.trim()
  return { path: lp(`/prompt/${CUSTOM_TEMPLATE.id}`), query: q ? { objectif: q } : {} }
})

function resetFilters () {
  kind.value = ''
  query.value = ''
}

// L'URL garde le filtre (?type=rediger&q=email) : on peut la partager ou revenir en arrière.
// Lue au montage seulement : la page est générée en statique, sans paramètres.
onMounted(() => {
  const type = String(route.query.type || '')
  if (KINDS.some(k => k.id === type)) kind.value = type
  query.value = String(route.query.q || '')
})
watch([kind, query], ([type, q]) => {
  router.replace({ query: { ...(type && { type }), ...(q.trim() && { q: q.trim() }) } })
})

// SEO : titre, description, et données structurées (le site et l'application gratuite).
useSeo(({ abs }) => ({
  title: t('home.metaTitle'),
  description: t('home.metaDescription', { tasks: taskCount }),
  path: '/',
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: 'Promptailor', url: abs('/'), inLanguage: locale.value },
      {
        '@type': 'WebApplication',
        name: 'Promptailor',
        url: abs('/'),
        description: t('home.metaDescription', { tasks: taskCount }),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: locale.value,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        author: { '@type': 'Person', name: 'Edouard Herrengt', url: 'https://edouard-herrengt.com/' }
      }
    ]
  }
}))
</script>

<template>
  <div class="home">
    <!-- Bandeau du haut, sur un fond plus sombre que le reste de la page -->
    <section class="hero-band">
      <div class="container">
        <div class="hero">
          <div class="hero-title-block">
            <p class="hero-eyebrow">{{ t('home.eyebrow', { tasks: taskCount, domains: activeDomains.length }) }}</p>
            <h1 class="hero-title">
              <template v-for="(part, i) in titleParts" :key="i"><br v-if="part.br" class="br-desktop"><span v-else-if="part.hl" class="hl">{{ part.text }}</span><template v-else>{{ part.text }}</template></template>
            </h1>
          </div>
          <div class="hero-intro">
            <span class="accent-bar" aria-hidden="true" />
            <p class="hero-subtitle">
              {{ subtitle.before }}<template v-for="(llm, i) in LLM_LINKS" :key="llm.name"><a class="llm-link" :href="llm.url" target="_blank" rel="noopener">{{ llm.name }}</a>{{ separator(i) }}</template>{{ subtitle.after }}
            </p>
          </div>
        </div>

        <!-- Ligne 2 : les 3 étapes à l'horizontale, puis le bouton -->
        <ol class="hero-steps">
          <li v-for="step in STEPS" :key="step.n" class="hero-step">
            <span class="hero-step-num" aria-hidden="true">0{{ step.n }}</span>
            <TaskIcon :name="step.icon" />
            <div>
              <strong class="hero-step-title">{{ t(`home.step${step.n}`) }}</strong>
              <p class="hero-step-text">{{ t(`home.step${step.n}Text`, { tasks: taskCount }) }}</p>
            </div>
          </li>
        </ol>
        <div class="hero-cta-row">
          <button type="button" class="btn btn-gradient hero-cta" @click="goToTasks">{{ t('home.cta') }} ↓</button>
          <NuxtLink :to="lp('/comment-bien-prompter')" class="hero-guide-link">{{ t('home.guideLink') }} →</NuxtLink>
        </div>

        <!-- Ligne 3 : l'exemple avant / après -->
        <figure class="hero-example">
          <figcaption class="sr-only">{{ t('home.exampleCaption') }}</figcaption>
          <div class="example-before">
            <span class="example-label">{{ t('home.before') }}</span>
            <p class="example-request">{{ t('home.beforeText') }}</p>
          </div>
          <div class="example-arrow" aria-hidden="true">→</div>
          <div class="example-after">
            <span class="example-label">{{ t('home.after') }}</span>
            <pre class="example-prompt">{{ example.text }}</pre>
            <p class="example-foot">
              <span>{{ t('home.moreLines', { n: example.hidden }) }}</span>
              <NuxtLink :to="lp(`/prompt/${EXAMPLE_ID}`)" class="example-link">{{ t('home.tryExample') }} →</NuxtLink>
            </p>
          </div>
        </figure>
      </div>
    </section>

    <div class="container">
      <!-- Titre de la section des tâches : cible du bouton « Choisir une tâche » -->
      <header id="taches" class="tasks-head">
        <h2 class="tasks-title">{{ t('home.tasksTitle') }}</h2>
        <p class="muted tasks-intro">{{ t('home.tasksIntro', { tasks: taskCount }) }}</p>
      </header>

      <div class="home-layout">
        <nav ref="navRef" class="domain-nav" :aria-label="t('home.domains')">
          <ul>
            <template v-if="hasSpace">
              <li>
                <a href="#mon-espace" class="domain-nav-link domain-nav-space" @click.prevent="goToSpace">
                  <DomainIcon name="star" />
                  <span class="domain-nav-label">{{ t('space.title') }}</span>
                </a>
              </li>
              <li class="domain-nav-sep" aria-hidden="true" />
            </template>
            <li v-for="domain in visibleDomains" :key="domain.id">
              <a
                :href="`#${sectionId(domain.id)}`"
                :data-domain="domain.id"
                class="domain-nav-link"
                :class="[`dom-${domain.id}`, { 'is-active': activeId === domain.id }]"
                :aria-current="activeId === domain.id ? 'true' : undefined"
                @click.prevent="goTo(domain.id)"
              >
                <DomainIcon :name="domain.icon" />
                <span class="domain-nav-label">{{ l(domain.label) }}</span>
                <span class="domain-nav-count">{{ domain.templates.length }}</span>
              </a>
            </li>
            <!-- Prompt sur mesure : ouvre directement le formulaire (avec la recherche en cours) -->
            <li class="domain-nav-sep" aria-hidden="true" />
            <li>
              <NuxtLink :to="customLink" class="domain-nav-link domain-nav-custom dom-sur-mesure">
                <DomainIcon name="wand" />
                <span class="domain-nav-label">{{ t('home.customNav') }}</span>
                <span class="domain-nav-count" aria-hidden="true">→</span>
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="home-content">
          <MySpace />

          <section class="filters" :aria-label="t('home.filters')">
            <input
              v-model="query"
              type="search"
              class="filter-search"
              :placeholder="t('home.search')"
              :aria-label="t('home.search')"
            >
            <div class="filter-kinds" role="group" :aria-label="t('home.filterBy')">
              <button
                v-for="k in [{ id: '', label: null }, ...KINDS]"
                :key="k.id || 'all'"
                type="button"
                class="filter-chip"
                :class="{ 'is-selected': kind === k.id }"
                :aria-pressed="kind === k.id"
                :disabled="Boolean(k.id) && !kindCounts[k.id]"
                @click="kind = k.id"
              >
                {{ k.label ? l(k.label) : t('home.all') }}
                <span class="filter-count">{{ kindCounts[k.id] || 0 }}</span>
              </button>
            </div>
          </section>

          <section
            v-for="domain in visibleDomains"
            :id="sectionId(domain.id)"
            :key="domain.id"
            class="domain"
            :class="`dom-${domain.id}`"
          >
            <header class="domain-head">
              <h3 class="domain-title">
                <DomainIcon :name="domain.icon" />
                {{ l(domain.label) }}
              </h3>
            </header>
            <p v-if="domain.summary" class="muted domain-summary">{{ l(domain.summary) }}</p>

            <ul class="card-grid">
              <li v-for="tpl in domain.templates" :key="tpl.id" class="task-item">
                <NuxtLink :to="lp(`/prompt/${tpl.id}`)" class="card card-link task-card">
                  <TaskIcon :name="tpl.icon" />
                  <span class="task-card-text">
                    <strong class="task-card-title">{{ l(tpl.title) }}</strong>
                    <span class="muted small task-card-summary">{{ l(tpl.summary) }}</span>
                  </span>
                </NuxtLink>
                <FavoriteButton :id="tpl.id" :title="l(tpl.title)" />
              </li>
            </ul>
          </section>

          <p v-if="!visibleCount" class="empty-state" aria-live="polite">
            {{ t('home.noResult') }}
            <button type="button" class="link-btn" @click="resetFilters">{{ t('home.reset') }}</button>
          </p>

          <!-- Pour tout ce que les tâches ne couvrent pas (et après une recherche sans résultat) -->
          <aside id="sur-mesure" class="custom-card dom-sur-mesure">
            <TaskIcon :name="CUSTOM_TEMPLATE.icon" />
            <div class="custom-card-text">
              <h3 class="custom-card-title">{{ t('home.customTitle') }}</h3>
              <p class="muted">
                {{ query.trim() && !visibleCount ? t('home.customTextQuery', { q: query.trim() }) : t('home.customText') }}
              </p>
            </div>
            <NuxtLink :to="customLink" class="btn btn-gradient custom-card-cta">{{ t('home.customCta') }} →</NuxtLink>
          </aside>
        </div>
      </div>

      <p v-if="soonDomains.length" class="muted">
        {{ t('home.soonDomains') }}
        <span v-for="domain in soonDomains" :key="domain.id" class="badge badge-icon">
          <DomainIcon :name="domain.icon" />{{ l(domain.label) }}
        </span>
      </p>
    </div>
  </div>
</template>
