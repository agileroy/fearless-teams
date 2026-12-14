---
name: fearless-video
description: Fabriquer la vidéo de présentation en motion design d'un atelier Fearless Teams (voix off, musique, sous-titres) et la publier dans sa fiche sur agileroy.github.io/fearless-teams, avec toutes les vérifications.
---

# Vidéo d'atelier Fearless Teams

Vidéo de présentation d'environ une minute pour un atelier du jeu Fearless Teams (dépôt `agileroy/fearless-teams`) :
animation aux couleurs du jeu, voix off française naturelle, musique de fond sans droits, sous-titres,
puis publication dans la fiche de l'atelier (page des ateliers et onglet « Fiche » du mode Animer).

Tout ce qui suit s'applique sans redemander de consignes. Les scripts sont dans `scripts/` à côté de ce fichier.

## Avant de commencer

- **Réseau** : Hugging Face doit être autorisé (domaines `huggingface.co` et `*.hf.co`) pour la voix (XTTS-v2)
  et la transcription (Whisper). Si un téléchargement échoue sur un domaine `hf.co`, demander à la personne
  de l'ajouter dans Settings > Capabilities ; ne pas modifier ce réglage soi-même.
- **Licence de la voix** : XTTS-v2 est sous Coqui Public Model License (usage non commercial). Le rappeler
  une fois si la vidéo peut servir à promouvoir une activité.
- **Dépôt** : cloner `agileroy/fearless-teams` (accès en écriture) ; ses fiches sont dans `site/js/workshops.js`.
- **Installation** : `bash scripts/setup.sh <dépôt> [dossier de travail]`, puis exporter les variables qu'il affiche
  (`FT_REPO`, `FT_WORK`, `COQUI_TOS_AGREED=1`). Il installe XTTS, Whisper, Playwright et copie les styles,
  polices et illustrations du site dans le dossier de travail.
- Faire une liste de tâches : script, scènes, images clés, voix, rendu et contrôles, publication.

## 1. Écrire la voix off : `$FT_WORK/vo/<atelier>.vo.json`

Une **réplique par scène**, dans l'ordre des scènes ; chaque réplique est une liste de morceaux `[langue, texte]`.
Partir de la fiche de l'atelier (`workshops.js`) : objectif, durée, participants, familles, étapes, vigilance, variantes.

Structure type (8 ou 9 répliques, une minute environ) :
1. `[["en","<Nom de l'atelier>."],["fr","<accroche de la fiche>"]]` : le nom anglais **toujours** en morceau `en`.
2. Le principe : durée, nombre de personnes, familles de cartes.
3. à 6. Une réplique par étape (regrouper deux étapes courtes si besoin), au présent, ton oral : « On… », « Chacun… ».
7. La vigilance en **deux morceaux** `fr` (deux phrases) : la 2e s'affiche à l'écran quand la voix la dit.
8. Les variantes, terminées par « à vous de jouer ! ».

La signature « Fearless Teams. Un jeu de Jean-Christophe Pagès. » est ajoutée automatiquement (`vo/brand.vo.json`).

Pièges connus de la voix française :
- Les noms anglais (Fearless, Dare and Support…) sont mal prononcés en `fr` : toujours un morceau `en`.
- Écrire « Pagèsse » pour qu'il soit dit « Pajèss » (les sous-titres affichent « Pagès »).
- Éviter les anglicismes au milieu d'une phrase française (« check-in », « working agreement », « failure of the week ») :
  dire « une carte accessible », « un accord d'équipe », « l'échec de la semaine ».
- Phrases courtes ; écrire les nombres en lettres ; « Dare & Support » se dit « Dare and Support ».

## 2. Décrire les scènes : `$FT_WORK/specs.js`

`window.SPECS['<atelier>'] = { scenes: [...] }`, **autant de scènes que de répliques**, même ordre. Les 10 ateliers
du jeu y sont déjà décrits : partir de l'existant. Types de scène :

- `{ kind: 'title', n, title, tagline, illustration }` : `illustration` = id de carte (celle de la fiche).
- `{ kind: 'principle', goal, chips: [durée, personnes, intensité], families: [...], line }`.
- `{ kind: 'step', n, title, text, sub?, visual: {...}, timer? }` : texte à gauche, visuel à droite.
  `timer: { label: '10 À 20 MIN', max: 20, x?, y? }` ajoute un minuteur qui file.
- `{ kind: 'vigilance', h1, h2 }` : fond sombre, h2 en rose.
- `{ kind: 'end', variants: [3 textes courts] }` : variantes, rideau cramoisi, signature.

Visuels d'étape (`visual.type`) :
`cards` (`ids`, 1 à 3 cartes) · `fan` (`ids` ×4, `pick`) · `rules` (`title`, `items`, `hl`) ·
`tiles` (`tiles: [{t, s, c}]`, `layout: 'grid'` pour 2×2, `chain: true` pour des flèches) ·
`zonesFill` (`tags: [[carte, zone f|p|d|e, rang]]`) · `spread` (`id`, `counts`) · `groups` · `triangle` (`roles`, `rotAt`) ·
`postits` (`notes: [{t, c}]`, `cluster: { at, pos: [[x, y] par post-it], dim: [indices estompés] }`) ·
`columns` (`cols: [{t, c, items}]`, `focus`) · `checklist` (`items`) · `calendar` (`hl`, `label` court, `ticks`, `note`) ·
`bigchips` (`items: [{t, c}]`) · `scenario` (`items`, `pick`) · `stagePeople` · `speaker` (`id`) ·
`questions` (`qs` ×3 sous le texte, `note` en post-it) · `confetti` (`id` d'une carte Célèbre).
Couleurs des familles : Dévoile `#D74760`, Ose `#FF9136`, Soutiens `#1FB09D`, Célèbre `#B15391` ; zone « À explorer » `#8B7F85`.
Les cartes affichées doivent appartenir à la bonne famille (liste dans `site/js/cards.js`).

## 3. Vérifier les images clés, avant toute voix et tout rendu

`python3 scripts/render.py stills <atelier>` : une image par scène au moment le plus chargé, et une planche
`<atelier>-planche.png`. La **regarder** (outil Read) et corriger jusqu'à ce que :
- aucun texte ne chevauche un visuel, ne déborde de sa boîte ni ne sorte de l'écran (les titres longs rapetissent seuls) ;
- aucun titre de vigilance ne passe sur deux lignes ;
- les étiquettes restent dans leurs zones, les post-its regroupés restent lisibles et dans le cadre ;
- la page n'affiche aucune erreur (`ERREURS DE PAGE`).
Pour un instant précis : `render.py stills <atelier> 4@2.5 7@6`.

## 4. Générer la voix off

`python3 scripts/voice.py brand <atelier> [autres ateliers]` (`brand` une seule fois). Pour chaque morceau, jusqu'à
6 prises XTTS (voix « Ana Florence », d'un seul tenant, sans découpage en phrases), chacune **transcrite par Whisper** ;
on garde la plus fidèle au texte et la moins hachée, puis on ramène les pauses de plus de 0,22 s à 0,22 s.
Lire le journal : chaque ligne donne la fidélité et la transcription retenue. Sous 0,9, vérifier s'il s'agit
d'un homophone sans gravité (« Dévoile » transcrit « des voiles », pluriels muets) ou d'une vraie erreur ;
dans ce cas reformuler la réplique et relancer `voice.py` pour cet atelier.
Compter 5 à 10 minutes par atelier (processeur seul). Lancer la voix en arrière-plan et travailler les scènes pendant ce temps.

## 5. Produire, contrôler, publier

`python3 scripts/produce.py <atelier>` (ajouter `--no-publish` pour une première écoute) :
- cale la durée de chaque scène sur sa réplique (respiration comprise), fait apparaître la 2e phrase de vigilance
  au moment où elle est dite, place le rideau de fin après les variantes ;
- rend chaque scène, assemble, mixe voix et musique (musique baissée sous la voix, fondu final) ;
- **contrôle** que chaque réplique tombe dans sa scène, puis transcrit toute la piste voix et donne la fidélité
  globale (attendu : plus de 90 %) ;
- publie dans `site/video/` la vidéo, son aperçu (.jpg) et ses sous-titres (.vtt), et déclare
  `video: { id, duration }` dans la fiche de `workshops.js`.

Ensuite, extraire 3 ou 4 images de la vidéo finale aux moments clés (`ffmpeg -ss <t> -i <atelier>.mp4 -frames:v 1 …`)
et les regarder. Envoyer la vidéo à la personne (SendUserFile) ; on ne peut pas l'écouter soi-même :
lui demander son avis à l'oreille, et donner un moment précis si quelque chose accroche.

## 6. Mettre en ligne

Dans le dépôt : `npm test` (un test vérifie que chaque vidéo déclarée a son .mp4, son .jpg et son .vtt), commit
en français, push sur `main`, puis attendre que le workflow « Tests et publication » réussisse. La vidéo s'affiche
dans la fiche de l'atelier (chargée seulement au lancement) et dans l'onglet « Fiche » du mode Animer.

## Itérer sur une vidéo

- Une scène à changer : modifier `specs.js`, revérifier ses images clés, puis relancer `produce.py` (ou, pour gagner
  du temps, `render.py full <atelier> <n°>` puis l'assemblage et `mix2.py`).
- Une réplique à changer : modifier le `.vo.json`, relancer `voice.py <atelier>` puis `produce.py`.
- Une autre voix : remplacer `SPK` dans `voice.py` (voix XTTS : « Ana Florence », « Daisy Studious », « Sofia Hellen »,
  « Damien Black », « Viktor Eka »…), régénérer la signature `brand` avec la même voix.

## Leçons apprises (ne pas refaire)

- Ne pas animer l'espacement des lettres d'un titre : il passe sur deux lignes puis revient sur une.
- Les voix de synthèse hors ligne (Pico, Kokoro) sont jugées trop robotiques : XTTS-v2 vérifié par transcription.
- Le découpage automatique en phrases d'XTTS coupe les phrases et peut inventer des syllabes : `split_sentences=False`.
- Les longues pauses aux virgules donnent un débit saccadé : les raccourcir (déjà fait dans `voice.py`).
- XTTS demande `transformers` < 4.58 ; le téléchargement Hugging Face passe par `*.hf.co`.
- Les positions fixes des pastilles se chevauchent quand un texte est long : les mettre en ligne souple.
