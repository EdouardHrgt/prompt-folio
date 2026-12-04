/**
 * Mentions légales et politique de confidentialité (FR / EN).
 *
 * Hébergeur : adresse tirée des contrats publiés par Netlify (Enterprise Master Subscription Agreement).
 * Pour un particulier, la loi (LCEN, art. 6 III) impose d'indiquer l'éditeur et l'hébergeur.
 * Ce texte décrit le fonctionnement actuel du site : à mettre à jour si tu ajoutes
 * des statistiques de visite, une API, un formulaire de contact, etc.
 */
export const LEGAL_INFO = {
  editor: 'Edouard Herrengt',
  website: 'https://edouard-herrengt.com/',
  host: 'Netlify, Inc., 101 2nd Street, Suite 575, San Francisco, CA 94105, USA (www.netlify.com)',
  updated: '2026-12-03'
}

/** Sections de la page. `items` = liste à puces, `text` = paragraphes. `{clé}` = valeur de LEGAL_INFO. */
export const LEGAL_SECTIONS = {
  fr: [
    {
      title: 'En résumé',
      text: [
        'Promptailor fonctionne entièrement dans votre navigateur. Les informations que vous saisissez ne sont envoyées à aucun serveur, ne sont ni collectées ni partagées, et ne sont utilisées par aucun service tiers.',
        'Le site n\'utilise ni compte utilisateur, ni base de données, ni API, ni cookie publicitaire ou de mesure d\'audience.'
      ]
    },
    {
      title: 'Vos saisies',
      text: [
        'Le prompt est assemblé directement sur votre appareil, à partir de ce que vous saisissez dans le formulaire. Rien n\'est transmis à Promptailor ni à un tiers.',
        'Lorsque vous copiez le prompt et le collez dans un service d\'intelligence artificielle (ChatGPT, Claude, Gemini, Le Chat…), c\'est ce service qui traite alors vos données, selon sa propre politique de confidentialité. Évitez d\'y coller des informations confidentielles ou personnelles sans vérifier ses conditions d\'utilisation.'
      ]
    },
    {
      title: 'Ce qui est enregistré dans votre navigateur',
      text: ['Pour votre confort, quelques informations sont conservées localement, sur votre appareil uniquement :'],
      items: [
        'Le fait que vous ayez fermé le bandeau de choix de langue, pour ne plus l\'afficher (stockage local « pf-lang-banner »). La langue elle-même est donnée par l\'adresse de la page (/en pour l\'anglais).',
        'Votre choix de thème clair ou sombre (stockage local « pf-theme »).',
        'Le brouillon de chaque formulaire, pour le retrouver si vous rechargez la page (stockage local « pf-draft-… »).',
        'Vos favoris et vos presets (formulaires enregistrés et nommés), uniquement si vous en créez (stockage local « pf-library »). Ils ne quittent jamais votre navigateur, sauf si vous les exportez vous-même en fichier.'
      ],
      after: [
        'Ces éléments sont strictement nécessaires aux fonctions que vous utilisez : ils ne nécessitent donc pas de consentement. Le bouton « Réinitialiser » efface le brouillon d\'un formulaire, et chaque preset peut être supprimé depuis « Mes presets » ; vous pouvez tout supprimer à tout moment depuis les réglages de votre navigateur (données du site).'
      ]
    },
    {
      title: 'Hébergement',
      text: [
        'Le site est hébergé par : {host}.',
        'Comme pour tout site web, l\'hébergeur peut enregistrer des données techniques de connexion (adresse IP, date, page demandée) à des fins de sécurité et de bon fonctionnement. Promptailor n\'y a pas accès pour vous identifier et ne les exploite pas.'
      ]
    },
    {
      title: 'Liens externes',
      text: ['Les liens vers d\'autres sites (services d\'IA, site de l\'auteur) ouvrent des sites indépendants, soumis à leurs propres politiques de confidentialité.']
    },
    {
      title: 'Éditeur du site',
      items: [
        'Éditeur et directeur de la publication : {editor}.',
        'Site : {website}'
      ]
    },
    {
      title: 'Vos droits',
      text: ['Promptailor ne collectant aucune donnée personnelle, aucun traitement n\'est effectué à votre sujet. Pour toute question, vous pouvez me contacter via {website}']
    }
  ],

  en: [
    {
      title: 'In short',
      text: [
        'Promptailor runs entirely in your browser. The information you enter is not sent to any server, is neither collected nor shared, and is not used by any third-party service.',
        'The site uses no user account, no database, no API, and no advertising or analytics cookies.'
      ]
    },
    {
      title: 'What you enter',
      text: [
        'The prompt is assembled directly on your device from what you type into the form. Nothing is sent to Promptailor or to any third party.',
        'When you copy the prompt and paste it into an AI service (ChatGPT, Claude, Gemini, Le Chat…), that service then processes your data under its own privacy policy. Avoid pasting confidential or personal information there without checking its terms of use.'
      ]
    },
    {
      title: 'What is stored in your browser',
      text: ['For your convenience, a few pieces of information are kept locally, on your device only:'],
      items: [
        'Whether you closed the language banner, so it is not shown again (local storage "pf-lang-banner"). The language itself comes from the page address (/en for English).',
        'Your light or dark theme choice (local storage "pf-theme").',
        'The draft of each form, so you get it back if you reload the page (local storage "pf-draft-…").',
        'Your favourites and presets (saved, named forms), only if you create any (local storage "pf-library"). They never leave your browser unless you export them to a file yourself.'
      ],
      after: [
        'These items are strictly necessary for the features you use, so they do not require consent. The "Reset" button clears a form\'s draft, and each preset can be deleted from "My presets"; you can delete everything at any time from your browser settings (site data).'
      ]
    },
    {
      title: 'Hosting',
      text: [
        'The site is hosted by: {host}.',
        'As with any website, the host may record technical connection data (IP address, date, page requested) for security and operational purposes. Promptailor has no access to it to identify you and does not use it.'
      ]
    },
    {
      title: 'External links',
      text: ['Links to other sites (AI services, the author\'s website) open independent sites, subject to their own privacy policies.']
    },
    {
      title: 'Publisher',
      items: [
        'Publisher and publication director: {editor}.',
        'Website: {website}'
      ]
    },
    {
      title: 'Your rights',
      text: ['As Promptailor collects no personal data, no processing is carried out about you. For any question, you can reach me via {website}']
    }
  ]
}
