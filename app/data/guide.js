/**
 * Guide « Comment bien prompter » / « How to write good prompts ».
 *
 * Contenu en deux langues (adaptation, pas traduction mot à mot). Rendu par pages/comment-bien-prompter.vue.
 *
 * Blocs d'une section :
 *   { p: 'texte' }                      paragraphe
 *   { ul: [...] } / { ol: [...] }       listes
 *   { h3: 'titre', id? }                sous-titre
 *   { code: 'texte', label? }           exemple de prompt
 *   { tokens: 'clé' }                   découpage en tokens (TOKENS ci-dessous)
 *   { callout: 'texte', title? }        encadré
 *   { beforeAfter: true }               avant / après, le « après » est généré par le moteur (RD-02)
 *   { cta: true }                       liens vers les tâches et le prompt sur mesure
 *
 * Mise en forme dans les textes : **gras**, `code`, [lien](/adresse ou https://…).
 * Les adresses internes sont converties dans la langue de la page.
 *
 * ⚠️ Chiffres et recommandations : chaque donnée officielle est liée à sa source (section « Sources »).
 */

export const GUIDE_META = {
  published: '2026-12-02',
  updated: '2026-12-02',
  // photo : recadrage carré 192 px de public/profile-picture.webp, centré sur le visage
  author: { name: 'Edouard Herrengt', url: 'https://edouard-herrengt.com/', initials: 'EH', photo: '/author-edouard.webp' }
}

// Découpages calculés avec js-tiktoken, encodage o200k_base (OpenAI). Chaque IA découpe un peu différemment.
export const TOKENS = {
  fr: {
    text: "Rédige un email pour relancer un client qui n'a pas payé sa facture.",
    parts: ['R', 'éd', 'ige', ' un', ' email', ' pour', ' rel', 'ancer', ' un', ' client', ' qui', ' n', "'a", ' pas', ' payé', ' sa', ' facture', '.'],
    chars: 68
  },
  en: {
    text: "Write an email to follow up with a client who hasn't paid their invoice.",
    parts: ['Write', ' an', ' email', ' to', ' follow', ' up', ' with', ' a', ' client', ' who', " hasn't", ' paid', ' their', ' invoice', '.'],
    chars: 72
  },
  long: {
    text: 'anticonstitutionnellement',
    parts: ['ant', 'icon', 'stitution', 'nel', 'lement'],
    chars: 25
  },
  brand: {
    text: 'Promptailor',
    parts: ['Prompt', 'ail', 'or'],
    chars: 11
  }
}

const SRC = {
  openaiTokens: 'https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them',
  tiktoken: 'https://github.com/openai/tiktoken',
  openaiGuide: 'https://developers.openai.com/api/docs/guides/prompt-engineering',
  openaiBest: 'https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api',
  openaiChatgpt: 'https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt',
  claude: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
  gemini: 'https://ai.google.dev/gemini-api/docs/prompting-strategies',
  geminiFr: 'https://ai.google.dev/gemini-api/docs/prompting-strategies?hl=fr',
  googleCloud: 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/prompts/prompt-design-strategies',
  azure: 'https://learn.microsoft.com/azure/ai-foundry/openai/concepts/prompt-engineering'
}

export const GUIDE = {
  fr: {
    title: 'Comment bien prompter : le guide pour des réponses vraiment utiles',
    metaTitle: 'Comment bien prompter : guide complet et exemples',
    description: 'Ce qu\'est un prompt, comment l\'IA lit votre texte (les tokens) et la structure en 8 ingrédients pour obtenir des réponses précises de ChatGPT, Claude, Gemini ou Le Chat. Exemples avant / après.',
    lead: 'Vous avez déjà reçu d\'une IA une réponse vague, trop longue ou à côté de la plaque ? Le plus souvent, le problème n\'est pas l\'IA mais la demande. Ce guide explique ce qui se passe quand vous écrivez à ChatGPT, Claude, Gemini ou Le Chat, puis la méthode que Promptailor applique à chaque prompt.',
    tldrTitle: 'L\'essentiel en 30 secondes',
    tldr: [
      'L\'IA ne connaît que ce que vous écrivez : **ce qui n\'est pas dans le prompt n\'existe pas**.',
      'Donnez-lui un **rôle**, votre **contexte** et vos **données**, clairement séparés des consignes.',
      'Découpez la **tâche en étapes** et précisez le **format** de la réponse.',
      'Fixez les **limites** : ne rien inventer, longueur, ton, ce qu\'il faut éviter.',
      'Terminez par une **vérification** : l\'IA relit sa réponse avant de vous la donner.'
    ],
    tocTitle: 'Sommaire',
    readingTime: '{n} min de lecture',
    by: 'Par',
    published: 'Publié le',
    updated: 'Mis à jour le',
    breadcrumb: 'Guide',
    tokenLabel: '{n} tokens · {c} caractères',
    tokenNote: 'Découpage réel avec le tokenizer « o200k_base » d\'OpenAI ; « · » représente un espace. Chaque IA découpe un peu différemment.',
    beforeLabel: 'Avant : ce qu\'on tape d\'habitude',
    afterLabel: 'Après : le même besoin, structuré par Promptailor',
    afterMore: 'Afficher la suite du prompt ({n} lignes)',
    tryIt: 'Essayer ce formulaire',
    sections: [
      {
        id: 'prompt',
        title: 'Qu\'est-ce qu\'un prompt ?',
        blocks: [
          { p: 'Un **prompt**, c\'est tout le texte que vous envoyez à une IA conversationnelle pour obtenir une réponse : votre question, vos consignes, le contexte, les documents que vous collez. Le mot vient de l\'anglais *to prompt*, « inciter, souffler une réplique ».' },
          { p: 'Le point essentiel est simple : **l\'IA ne sait que ce que vous lui écrivez**. Elle ne connaît ni votre entreprise, ni votre client, ni le ton que vous aimez, ni ce que vous avez en tête. Quand une information manque, elle comble le vide avec ce qui est le plus probable en général. D\'où les réponses génériques.' },
          { p: 'Un bon prompt ressemble donc moins à une question qu\'à un **brief**, comme celui qu\'on donnerait à un collègue compétent qui découvre le dossier. Anthropic propose d\'ailleurs ce test : [faire lire son prompt à un collègue](' + SRC.claude + ') qui ne connaît pas le sujet. S\'il est perdu, l\'IA le sera aussi.' }
        ]
      },
      {
        id: 'tokens',
        title: 'Comment l\'IA lit votre texte : les tokens',
        blocks: [
          { p: 'Une IA ne lit pas des mots, mais des **tokens** : des morceaux de texte, parfois un mot entier, parfois une syllabe, un signe de ponctuation ou un espace suivi d\'un mot. Voici une vraie demande, telle que l\'IA la découpe :' },
          { tokens: 'fr' },
          { p: 'La même demande en anglais ne prend que 15 tokens :' },
          { tokens: 'en' },
          { p: 'Pour l\'anglais, OpenAI donne un ordre de grandeur : [1 token ≈ 4 caractères, soit environ ¾ de mot](' + SRC.openaiTokens + '), et 100 tokens ≈ 75 mots. Le français, avec ses accents, ses élisions et ses mots longs, en consomme souvent un peu plus pour dire la même chose. Les mots rares sont découpés en plusieurs morceaux :' },
          { tokens: 'long' },
          { p: 'Ce découpage n\'est pas universel : OpenAI précise que [le même texte peut donner un nombre de tokens différent](' + SRC.openaiTokens + ') selon le modèle, son encodage et la langue. Pour compter précisément, OpenAI publie sa bibliothèque [tiktoken](' + SRC.tiktoken + ') ; les exemples de ce guide ont été calculés avec sa version JavaScript.' },
          { h3: 'La fenêtre de contexte : ce que l\'IA « voit »' },
          { p: 'À chaque réponse, l\'IA lit l\'ensemble de la conversation : vos messages, ses réponses précédentes, les fichiers joints. Cet ensemble a une taille maximale, exprimée en tokens, appelée **fenêtre de contexte**. Elle est très large sur les modèles récents, mais pas infinie : dans une très longue conversation, les consignes du début peuvent perdre de leur poids. Pour une nouvelle tâche, mieux vaut souvent repartir d\'une conversation neuve, avec un prompt complet.' },
          { h3: 'Prédire le token suivant' },
          { p: 'Une IA comme ChatGPT génère sa réponse **token après token** : à chaque étape, elle calcule quels morceaux de texte sont les plus probables pour continuer, en fonction de tout ce qui précède. Google la compare à [une sorte d\'autocomplétion très sophistiquée](' + SRC.googleCloud + '), et Microsoft rappelle qu\'elle répond avec [ce qu\'elle juge le plus probable](' + SRC.azure + ') d\'après son entraînement.' },
          { callout: 'Chaque mot de votre prompt oriente ces probabilités. Un prompt vague laisse l\'IA choisir la suite « moyenne », donc banale. Un prompt précis rend probable la réponse que vous attendez.', title: 'Ce que ça change pour vous' }
        ]
      },
      {
        id: 'variabilite',
        title: 'Pourquoi la même question donne des réponses différentes',
        blocks: [
          { p: 'Posez deux fois la même question : vous obtiendrez deux réponses différentes. C\'est normal. L\'IA ne choisit pas toujours le token le plus probable : elle tire parmi les meilleurs candidats, avec une part de hasard réglée par un paramètre appelé [**température**](' + SRC.openaiBest + '). Basse, les réponses sont plus prévisibles ; haute, elles sont plus variées et créatives. Dans ChatGPT, Claude, Gemini ou Le Chat, ce réglage est fait pour vous.' },
          { p: 'Vous ne contrôlez pas la température, mais vous contrôlez le cadre : plus votre prompt est précis sur le contexte, la tâche et le format, moins il reste de place pour les écarts. C\'est le rôle de la structure qui suit.' }
        ]
      },
      {
        id: 'structure',
        title: 'Les 8 ingrédients d\'un bon prompt',
        blocks: [
          { p: 'Les guides officiels d\'[OpenAI](' + SRC.openaiGuide + '), d\'[Anthropic](' + SRC.claude + ') et de [Google](' + SRC.geminiFr + ') convergent sur les mêmes principes : des consignes claires, du contexte, des exemples, une structure. Promptailor les assemble en 8 blocs, toujours dans le même ordre. Chaque formulaire du site les remplit pour vous.' },
          { h3: '1. Le rôle : qui doit répondre', id: 'role' },
          { p: 'Indiquez quel expert vous voulez en face de vous, et sur quoi il se concentre. Anthropic note qu\'[une seule phrase de rôle](' + SRC.claude + ') fait déjà une différence sur le comportement et le ton.' },
          { code: 'Tu es un responsable de la relation client expérimenté, habitué aux situations tendues.\nTa priorité : être payé sans abîmer la relation.' },
          { h3: '2. Le contexte : pourquoi, pour qui', id: 'contexte' },
          { p: 'Qui êtes-vous, à qui s\'adresse le résultat, quel est l\'enjeu ? C\'est ce qui transforme une réponse générique en réponse adaptée.' },
          { code: 'Je suis gérant d\'une agence web de 8 personnes. Claire est notre interlocutrice chez un client fidèle depuis 3 ans.' },
          { h3: '3. Les données, entre balises', id: 'donnees' },
          { p: 'Faits, chiffres, extraits, notes : placez-les dans des blocs balisés, séparés des consignes. Selon Anthropic, ces balises [réduisent les erreurs d\'interprétation](' + SRC.claude + ') quand un prompt mélange consignes, contexte, exemples et données. OpenAI recommande aussi les [balises XML et le Markdown](' + SRC.openaiGuide + ') pour délimiter les parties d\'un prompt.' },
          { code: '<faits>\nFacture de 4 800 € impayée depuis 45 jours.\nDeux relances restées sans réponse.\n</faits>' },
          { h3: '4. La tâche, découpée en étapes', id: 'tache' },
          { p: 'Plutôt qu\'un « fais-moi un mail », décrivez le travail étape par étape. Anthropic recommande de [donner les consignes en étapes numérotées](' + SRC.claude + ') dès que l\'ordre ou l\'exhaustivité comptent.' },
          { code: '1. Rappelle les faits sans reproche.\n2. Propose une solution concrète (échéancier, date limite).\n3. Termine par une question qui appelle une réponse.' },
          { h3: '5. Le mode : faits ou créativité', id: 'mode' },
          { p: 'Dites si l\'IA doit s\'en tenir strictement à vos informations ou si elle peut proposer des idées. Et surtout, donnez-lui une issue quand une information manque : sans consigne, elle risque de l\'inventer.' },
          { code: 'N\'invente aucun chiffre ni aucune date. Si une information manque, écris [INFO MANQUANTE : …].' },
          { h3: '6. Le format de la réponse', id: 'format' },
          { p: 'Texte, liste, tableau, CSV, JSON, plan de présentation : précisez-le, ainsi que la longueur et le ton. Sans indication, [le modèle choisit le format à votre place](' + SRC.geminiFr + '). Un exemple de ce que vous attendez vaut souvent mieux qu\'une longue description : Google recommande d\'[inclure des exemples](' + SRC.geminiFr + ') dans les prompts.' },
          { code: 'Donne 3 versions courtes (moins de 120 mots), chacune avec un objet d\'email. Ton : direct et cordial.' },
          { h3: '7. Les contraintes', id: 'contraintes' },
          { p: 'Ce qu\'il faut éviter, ce qu\'il faut respecter : vocabulaire, informations confidentielles, règles de l\'entreprise. Formulez-les clairement : OpenAI conseille de [dire quoi faire plutôt que seulement ce qu\'il ne faut pas faire](' + SRC.openaiBest + ') (« utilise le vouvoiement » plutôt que « ne tutoie pas »).' },
          { code: '- Vouvoiement.\n- Pas de menace juridique à ce stade.\n- Pas de formules toutes faites (« je me permets de revenir vers vous »).' },
          { h3: '8. Le contrôle qualité', id: 'qualite' },
          { p: 'Terminez par une courte liste de vérifications que l\'IA applique avant de répondre. C\'est simple et redoutablement efficace pour éviter les oublis.' },
          { code: 'Avant de répondre, vérifie que :\n- [ ] le montant et le délai sont exacts ;\n- [ ] chaque version contient une proposition concrète ;\n- [ ] aucune formule n\'est agressive.' }
        ]
      },
      {
        id: 'avant-apres',
        title: 'Avant / après : le même besoin, deux prompts',
        blocks: [
          { p: 'Voici une demande typique, puis le prompt que Promptailor génère pour le même besoin avec le formulaire « Écrire un email délicat ». Le second est plus long à lire pour vous, mais l\'IA n\'a plus rien à deviner.' },
          { beforeAfter: true }
        ]
      },
      {
        id: 'erreurs',
        title: 'Les erreurs les plus fréquentes',
        blocks: [
          { ul: [
            '**Rester vague** : « fais-moi un post LinkedIn » sans sujet, public ni objectif. L\'IA produira le post le plus banal possible.',
            '**Tout demander d\'un coup** : analyse, plan, rédaction et traduction dans le même message. Pour un travail complexe, mieux vaut souvent enchaîner plusieurs prompts ciblés.',
            '**Mélanger données et consignes** : un long texte collé au milieu des instructions, sans délimitation. Mettez-le entre balises.',
            '**Oublier le format** : vous vouliez un tableau, vous recevez trois pages de texte.',
            '**Ne pas autoriser le « je ne sais pas »** : sans issue prévue, l\'IA comble les trous, parfois en inventant.',
            '**Coller des données sensibles** : noms, salaires, données de santé, secrets d\'affaires. Anonymisez avant d\'envoyer, et vérifiez les conditions d\'utilisation du service.'
          ] }
        ]
      },
      {
        id: 'iterer',
        title: 'Itérer : un prompt est une conversation',
        blocks: [
          { p: 'Même un excellent prompt donne rarement le résultat parfait du premier coup. OpenAI conseille une [approche itérative](' + SRC.openaiChatgpt + ') : un premier prompt, la lecture de la réponse, puis des ajustements. Trois réflexes utiles :' },
          { ul: [
            '**Faire poser des questions d\'abord** : « Avant de répondre, pose-moi jusqu\'à 3 questions sur ce qui n\'est pas clair. » Les prompts de Promptailor demandent déjà à l\'IA de poser ces questions quand une information indispensable manque, et le prompt sur mesure propose une option « Questions d\'abord ».',
            '**Corriger précisément** : « la version 2, plus courte et sans le dernier paragraphe » plutôt que « refais ».',
            '**Repartir d\'une conversation neuve** quand le sujet change, avec un prompt complet, plutôt que d\'empiler les corrections.'
          ] }
        ]
      },
      {
        id: 'faq',
        title: 'Questions fréquentes',
        faq: [
          { q: 'Faut-il être poli avec une IA ?', a: 'La politesse ne coûte presque rien et ne nuit pas. Mais ce n\'est pas elle qui fait la qualité d\'une réponse : ce sont la clarté de la demande, le contexte et le format attendu.' },
          { q: 'Vaut-il mieux écrire ses prompts en anglais ?', a: 'Pas nécessairement. Les IA récentes comprennent très bien le français. L\'anglais consomme un peu moins de tokens, ce qui compte surtout pour de très longs documents. Le plus simple : écrire dans la langue de la réponse que vous voulez obtenir, ou le préciser.' },
          { q: 'Quelle est la longueur idéale d\'un prompt ?', a: 'Celle qui donne toutes les informations utiles, sans remplissage : des détails hors sujet peuvent aussi brouiller la réponse. Un prompt structuré de quelques centaines de mots obtient souvent de bien meilleurs résultats qu\'une phrase de 15 mots. De longues données ne posent pas de problème si elles sont balisées et séparées des consignes.' },
          { q: 'Un même prompt fonctionne-t-il sur toutes les IA ?', a: 'Oui pour l\'essentiel : clarté, contexte, étapes, format et balises sont recommandés par OpenAI, Anthropic et Google. Les réponses varient selon les modèles, mais un prompt bien construit donne de bons résultats partout. C\'est pourquoi les prompts de Promptailor sont pensés pour ChatGPT, Claude, Gemini et Le Chat.' },
          { q: 'Puis-je coller des informations confidentielles ?', a: 'Avec prudence. Le service d\'IA traite ce que vous lui envoyez selon sa propre politique de confidentialité. Anonymisez les noms et les données personnelles, et suivez les règles de votre entreprise. Promptailor, lui, ne collecte rien : tout reste dans votre navigateur.' }
        ]
      },
      {
        id: 'pratique',
        title: 'Passez à la pratique',
        blocks: [
          { p: 'Vous connaissez la méthode : il ne reste qu\'à l\'appliquer. Choisissez une tâche, remplissez quelques champs, et Promptailor assemble pour vous un prompt avec ces 8 ingrédients. Votre besoin n\'est pas dans la liste ? Le prompt sur mesure applique la même structure à n\'importe quelle demande, ou améliore un prompt que vous avez déjà.' },
          { cta: true }
        ]
      }
    ],
    ctaTasks: 'Choisir une tâche',
    ctaCustom: 'Créer un prompt sur mesure',
    sourcesTitle: 'Sources',
    sources: [
      { label: 'OpenAI : What are tokens and how to count them?', url: SRC.openaiTokens },
      { label: 'OpenAI : tiktoken, la bibliothèque de découpage en tokens', url: SRC.tiktoken },
      { label: 'OpenAI : Prompt engineering (guide développeurs)', url: SRC.openaiGuide },
      { label: 'OpenAI : Best practices for prompt engineering', url: SRC.openaiBest },
      { label: 'OpenAI : Prompt engineering best practices for ChatGPT', url: SRC.openaiChatgpt },
      { label: 'Anthropic : Prompting best practices (Claude)', url: SRC.claude },
      { label: 'Google : Stratégies de conception des prompts (API Gemini)', url: SRC.geminiFr },
      { label: 'Google Cloud : Prompt design strategies', url: SRC.googleCloud },
      { label: 'Microsoft : Prompt engineering techniques (Azure)', url: SRC.azure }
    ]
  },

  en: {
    title: 'How to write good prompts: a practical guide to genuinely useful answers',
    metaTitle: 'How to write good prompts: complete guide with examples',
    description: 'What a prompt is, how AI reads your text (tokens), and an 8-part structure for precise answers from ChatGPT, Claude, Gemini or Le Chat. Before and after examples.',
    lead: 'Ever had an AI give you a vague, overlong or off-target answer? Most of the time the problem isn\'t the AI, it\'s the request. This guide explains what actually happens when you write to ChatGPT, Claude, Gemini or Le Chat, then walks through the method Promptailor applies to every prompt.',
    tldrTitle: 'The short version',
    tldr: [
      'The AI only knows what you write: **if it isn\'t in the prompt, it doesn\'t exist**.',
      'Give it a **role**, your **context** and your **data**, clearly separated from the instructions.',
      'Break the **task into steps** and state the **format** you want back.',
      'Set **limits**: don\'t make things up, length, tone, what to avoid.',
      'Finish with a **check**: the AI reviews its answer before giving it to you.'
    ],
    tocTitle: 'Contents',
    readingTime: '{n} min read',
    by: 'By',
    published: 'Published',
    updated: 'Updated',
    breadcrumb: 'Guide',
    tokenLabel: '{n} tokens · {c} characters',
    tokenNote: 'Actual split from OpenAI\'s "o200k_base" tokenizer; "·" marks a space. Every AI splits text slightly differently.',
    beforeLabel: 'Before: what we usually type',
    afterLabel: 'After: the same need, structured by Promptailor',
    afterMore: 'Show the rest of the prompt ({n} lines)',
    tryIt: 'Try this form',
    sections: [
      {
        id: 'prompt',
        title: 'What is a prompt?',
        blocks: [
          { p: 'A **prompt** is all the text you send to a conversational AI to get an answer: your question, your instructions, the context, any documents you paste in.' },
          { p: 'The key point is simple: **the AI only knows what you tell it**. It doesn\'t know your company, your client, the tone you like or what you have in mind. When information is missing, it fills the gap with whatever is most likely in general. Hence the generic answers.' },
          { p: 'So a good prompt is less a question than a **brief**, the kind you\'d give a capable colleague who\'s new to the project. Anthropic even suggests a test: [show your prompt to a colleague](' + SRC.claude + ') with minimal context on the task. If they\'d be confused, the AI will be too.' }
        ]
      },
      {
        id: 'tokens',
        title: 'How AI reads your text: tokens',
        blocks: [
          { p: 'An AI doesn\'t read words, it reads **tokens**: chunks of text that can be a whole word, part of a word, a punctuation mark, or a space followed by a word. Here is a real request, split the way the AI sees it:' },
          { tokens: 'en' },
          { p: 'OpenAI gives a rule of thumb for English: [1 token ≈ 4 characters, or about ¾ of a word](' + SRC.openaiTokens + '), and 100 tokens ≈ 75 words. Other languages often need more tokens for the same meaning. The same request in French takes 18 tokens:' },
          { tokens: 'fr' },
          { p: 'Rare words and names get split into several pieces, which is why made-up product names cost more than everyday words:' },
          { tokens: 'brand' },
          { p: 'There is no universal split: OpenAI notes that [the same text can produce different token counts](' + SRC.openaiTokens + ') depending on the model, its encoding and the language. To count precisely, OpenAI publishes its [tiktoken](' + SRC.tiktoken + ') library; these examples were computed with its JavaScript port.' },
          { h3: 'The context window: what the AI "sees"' },
          { p: 'For every answer, the AI reads the whole conversation: your messages, its previous replies, attached files. That whole has a maximum size, measured in tokens, called the **context window**. It is very large on recent models, but not infinite: in a very long conversation, early instructions can lose weight. For a new task, it\'s often better to start a fresh chat with a complete prompt.' },
          { h3: 'Predicting the next token' },
          { p: 'An AI like ChatGPT writes its answer **one token at a time**: at each step, it works out which pieces of text are most likely to come next, based on everything before. Google compares this to [a sophisticated autocompletion tool](' + SRC.googleCloud + '), and Microsoft notes that the model responds with [what it determines is most likely](' + SRC.azure + ') given its training.' },
          { callout: 'Every word in your prompt shifts those probabilities. A vague prompt lets the AI pick the "average" continuation, which is bland. A precise prompt makes the answer you want the likely one.', title: 'What this means for you' }
        ]
      },
      {
        id: 'variability',
        title: 'Why the same question gets different answers',
        blocks: [
          { p: 'Ask the same question twice and you\'ll get two different answers. That\'s expected. The AI doesn\'t always pick the single most likely token: it samples among the best candidates, with an amount of randomness set by a parameter called [**temperature**](' + SRC.openaiBest + '). Low means more predictable answers; high means more varied, creative ones. In ChatGPT, Claude, Gemini or Le Chat, this is set for you.' },
          { p: 'You can\'t control the temperature, but you control the frame: the more precise your prompt is about context, task and format, the less room there is for drift. That\'s what the structure below is for.' }
        ]
      },
      {
        id: 'structure',
        title: 'The 8 ingredients of a good prompt',
        blocks: [
          { p: 'The official guides from [OpenAI](' + SRC.openaiGuide + '), [Anthropic](' + SRC.claude + ') and [Google](' + SRC.gemini + ') agree on the same principles: clear instructions, context, examples, structure. Promptailor puts them together in 8 blocks, always in the same order. Every form on the site fills them in for you.' },
          { h3: '1. Role: who should answer', id: 'role' },
          { p: 'Say which expert you want on the other side, and what they should focus on. Anthropic notes that [even a single sentence of role](' + SRC.claude + ') makes a difference to behaviour and tone.' },
          { code: 'You are an experienced account manager, used to tense situations.\nYour priority: get paid without damaging the relationship.' },
          { h3: '2. Context: why and for whom', id: 'context' },
          { p: 'Who are you, who is the result for, what\'s at stake? This is what turns a generic answer into a tailored one.' },
          { code: 'I run an 8-person web agency. Claire is our contact at a client who has been loyal for 3 years.' },
          { h3: '3. Data, inside tags', id: 'data' },
          { p: 'Facts, figures, excerpts, notes: put them in tagged blocks, separate from the instructions. According to Anthropic, tags [reduce misinterpretation](' + SRC.claude + ') when a prompt mixes instructions, context, examples and data. OpenAI also recommends [XML tags and Markdown](' + SRC.openaiGuide + ') to mark out the parts of a prompt.' },
          { code: '<facts>\n€4,800 invoice unpaid for 45 days.\nTwo reminders left unanswered.\n</facts>' },
          { h3: '4. The task, broken into steps', id: 'task' },
          { p: 'Instead of "write me an email", describe the job step by step. Anthropic recommends [giving instructions as numbered steps](' + SRC.claude + ') whenever order or completeness matters.' },
          { code: '1. Restate the facts without blame.\n2. Offer a concrete solution (payment plan, deadline).\n3. End with a question that calls for a reply.' },
          { h3: '5. Mode: facts or creativity', id: 'mode' },
          { p: 'Say whether the AI must stick strictly to your information or may suggest ideas. Above all, give it a way out when information is missing: without one, it may make it up.' },
          { code: 'Do not invent any figure or date. If information is missing, write [MISSING INFO: …].' },
          { h3: '6. Output format', id: 'format' },
          { p: 'Text, list, table, CSV, JSON, slide outline: say which, plus length and tone. Without that, [the model chooses a format for you](' + SRC.gemini + '). An example of what you expect often beats a long description: Google recommends [including examples](' + SRC.gemini + ') in your prompts.' },
          { code: 'Give 3 short versions (under 120 words), each with an email subject line. Tone: direct and friendly.' },
          { h3: '7. Constraints', id: 'constraints' },
          { p: 'What to avoid and what to respect: vocabulary, confidential information, company rules. State them clearly: OpenAI advises [saying what to do instead of only what not to do](' + SRC.openaiBest + ') ("keep it formal" rather than "don\'t be casual").' },
          { code: '- Keep a professional tone.\n- No legal threats at this stage.\n- No stock phrases ("just circling back").' },
          { h3: '8. Quality check', id: 'quality' },
          { p: 'End with a short checklist the AI applies before answering. It\'s simple and remarkably effective at catching omissions.' },
          { code: 'Before answering, check that:\n- [ ] the amount and deadline are correct;\n- [ ] each version includes a concrete proposal;\n- [ ] nothing sounds aggressive.' }
        ]
      },
      {
        id: 'before-after',
        title: 'Before and after: one need, two prompts',
        blocks: [
          { p: 'Here is a typical request, then the prompt Promptailor generates for the same need with the "Write a delicate email" form. The second takes you longer to read, but the AI no longer has to guess anything.' },
          { beforeAfter: true }
        ]
      },
      {
        id: 'mistakes',
        title: 'The most common mistakes',
        blocks: [
          { ul: [
            '**Being vague**: "write me a LinkedIn post" with no topic, audience or goal. You\'ll get the blandest post possible.',
            '**Asking for everything at once**: analysis, outline, drafting and translation in one message. For complex work, chaining several focused prompts often works better.',
            '**Mixing data and instructions**: a long pasted text in the middle of the instructions, with no boundaries. Put it inside tags.',
            '**Forgetting the format**: you wanted a table, you get three pages of prose.',
            '**Not allowing "I don\'t know"**: with no way out, the AI fills the gaps, sometimes by inventing.',
            '**Pasting sensitive data**: names, salaries, health data, trade secrets. Anonymise first, and check the service\'s terms of use.'
          ] }
        ]
      },
      {
        id: 'iterate',
        title: 'Iterate: a prompt is a conversation',
        blocks: [
          { p: 'Even an excellent prompt rarely nails it first time. OpenAI recommends an [iterative approach](' + SRC.openaiChatgpt + '): start with a prompt, review the response, then refine. Three useful habits:' },
          { ul: [
            '**Ask for questions first**: "Before answering, ask me up to 3 questions about anything unclear." Promptailor\'s prompts already tell the AI to ask such questions when essential information is missing, and the custom prompt has a "Questions first" option.',
            '**Correct precisely**: "version 2, shorter and without the last paragraph" rather than "try again".',
            '**Start a fresh chat** when the topic changes, with a complete prompt, rather than piling up corrections.'
          ] }
        ]
      },
      {
        id: 'faq',
        title: 'Frequently asked questions',
        faq: [
          { q: 'Should I be polite to an AI?', a: 'Politeness costs next to nothing and does no harm. But it isn\'t what makes a good answer: clarity, context and the expected format are.' },
          { q: 'Should I write prompts in English?', a: 'Not necessarily. Recent AIs understand many languages very well. English uses slightly fewer tokens, which mostly matters for very long documents. The simplest rule: write in the language you want the answer in, or say which one.' },
          { q: 'How long should a prompt be?', a: 'As long as it takes to give all the useful information, with no padding: off-topic details can muddy the answer too. A structured prompt of a few hundred words often does far better than a 15-word sentence. Long data is fine as long as it\'s tagged and kept separate from the instructions.' },
          { q: 'Does the same prompt work with every AI?', a: 'For the most part, yes: clarity, context, steps, format and tags are recommended by OpenAI, Anthropic and Google alike. Answers vary between models, but a well-built prompt works well everywhere. That\'s why Promptailor\'s prompts are designed for ChatGPT, Claude, Gemini and Le Chat.' },
          { q: 'Can I paste confidential information?', a: 'Carefully. The AI service processes what you send under its own privacy policy. Anonymise names and personal data, and follow your company\'s rules. Promptailor itself collects nothing: everything stays in your browser.' }
        ]
      },
      {
        id: 'practice',
        title: 'Put it into practice',
        blocks: [
          { p: 'You know the method: now apply it. Pick a task, fill in a few fields, and Promptailor assembles a prompt with these 8 ingredients for you. Not seeing your need? The custom prompt applies the same structure to any request, or improves a prompt you already have.' },
          { cta: true }
        ]
      }
    ],
    ctaTasks: 'Pick a task',
    ctaCustom: 'Create a custom prompt',
    sourcesTitle: 'Sources',
    sources: [
      { label: 'OpenAI: What are tokens and how to count them?', url: SRC.openaiTokens },
      { label: 'OpenAI: tiktoken, the tokenizer library', url: SRC.tiktoken },
      { label: 'OpenAI: Prompt engineering (developer guide)', url: SRC.openaiGuide },
      { label: 'OpenAI: Best practices for prompt engineering', url: SRC.openaiBest },
      { label: 'OpenAI: Prompt engineering best practices for ChatGPT', url: SRC.openaiChatgpt },
      { label: 'Anthropic: Prompting best practices (Claude)', url: SRC.claude },
      { label: 'Google: Prompt design strategies (Gemini API)', url: SRC.gemini },
      { label: 'Google Cloud: Prompt design strategies', url: SRC.googleCloud },
      { label: 'Microsoft: Prompt engineering techniques (Azure)', url: SRC.azure }
    ]
  }
}
