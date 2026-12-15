# Fearless Teams

Outil en ligne pour le jeu de cartes **Fearless Teams** de [Jean-Christophe Pagès](https://www.linkedin.com/in/jcpages/) : 60 comportements, 4 familles, 3 intensités et 10 ateliers pour développer la sécurité psychologique dans les équipes. Cartes, illustrations, textes, règles et ateliers reproduits avec son accord.

**Ouvrir l'outil :** https://agileroy.github.io/fearless-teams/

Construit sur la base de [Moving Motivators](https://github.com/agileroy/moving-motivators) et [Managers Fears](https://github.com/agileroy/manager-fears) (même architecture, même projet Firebase).

## Les pages

- **Le jeu** (`index.html`) : les quatre familles (Dévoile, Ose, Soutiens, Célèbre), les trois intensités (Warm up, Dare, Fearless), les 60 cartes filtrables par famille, intensité ou mot-clé, le détail de chaque carte (carte originale, famille, niveau, ateliers qui la recommandent), la pioche plein écran avec minuteur, les règles d'or.
- **Les ateliers** (`ateliers.html`) : le guide de facilitation (comprendre la sécurité psychologique, posture du facilitateur, situations délicates, choisir le bon atelier, parcours sur huit semaines, observer les progrès) et les dix fiches, rendues depuis `site/js/workshops.js`.
- **Animer** (`animer.html?atelier=…`) : un atelier pas à pas. Liste des étapes avec leur timebox, minuteur par étape (son de fin désactivable, +1 min, temps dépassé), script d'introduction, règles d'or, pioche (dans les cartes de l'atelier ou celles prévues pour l'étape), tirage d'un scénario (Safety Simulator), cartes recommandées par le guide, questions de débrief, notes et compte rendu (copie, impression). Mode projection pour partager l'écran. L'état est gardé dans le navigateur.
- **Fearless Map en équipe** (`equipe.html` et `participer.html`) : l'atelier 03 en direct.

## Fearless Map en équipe

1. L'animateur crée une séance : nom, participants anonymes ou avec prénom, familles et intensités proposées.
2. Il partage le lien participant (ou le QR code). Chacun place quelques comportements (15 au plus) dans les quatre zones : Facilement, Parfois, Difficilement, À explorer.
3. Chacun **partage sa carte** quand il le souhaite, peut la modifier (elle se met à jour) ou la **retirer**.
4. L'animateur voit en direct la **carte collective** (chaque comportement dans chaque zone où il a été placé, avec le nombre de personnes), les **écarts de perception** (placé à la fois en Facilement et en Difficilement, réparti sur trois zones ou sans zone majoritaire), les questions de facilitation, et en séance nominative la carte de chacun. Il note une ou deux **expérimentations** (comportement, comment, date de réinspection) et des notes, gardées dans son navigateur.
5. Il peut fermer les partages, copier une synthèse, imprimer, **enregistrer la séance** en `.json` (relisible plus tard hors connexion depuis « La revoir à partir du fichier ») et supprimer la séance.

Le lien d'animation porte une clé (`equipe.html?seance=…#cle=…`), gardée dans le navigateur de l'animateur : ne pas la partager. Le VPN de l'entreprise (proxy Zscaler) bloque Firebase : ouvrir la séance hors VPN ou depuis un téléphone.

## Confidentialité

- **Le jeu, le guide et le mode Animer** : aucune donnée ne quitte le navigateur (Firebase n'est pas chargé).
- **Fearless Map en équipe** : seules les cartes partagées volontairement vont dans Firebase. Chaque participant ne lit et n'écrit que sa propre carte ; seuls les navigateurs qui présentent la clé d'animation lisent toutes les cartes. En séance anonyme, la base refuse tout prénom. Les expérimentations et les notes de l'animateur ne vont jamais dans la base. Supprimer la séance après le débrief.

## Architecture

Site statique (HTML, CSS, JavaScript en modules, sans build), publié sur GitHub Pages. Thème aux couleurs du jeu : cramoisi de la couverture, couleurs des quatre familles, cartes reproduites en HTML (bandeau, illustration, nom, question, flammes), Bebas Neue et Nunito auto-hébergées (`site/fonts`, licence SIL OFL), thème clair et sombre (mémorisé avec la même clé que la boîte à outils).

- `site/js/cards.js` : familles, niveaux, les 60 cartes et les règles d'or ;
- `site/js/workshops.js` : les dix ateliers (déroulé, timebox, questions, cartes recommandées), les zones de la Fearless Map, le parcours sur huit semaines ;
- `site/js/core.js` : logique pure (filtres, pioche sans remise, minuteur, cartes d'un atelier, encodage d'une carte), testée avec Node.js ;
- `site/js/team-core.js` : séance d'équipe, logique pure (données échangées, carte collective, écarts, synthèse, fichier), testée avec Node.js ;
- `site/js/team-store.js` : seul module qui parle à Firebase ;
- `site/js/shared.js` : carte, flammes, détail, pioche, règles d'or, thème, outils ;
- `site/js/deck.js`, `guide.js`, `fiche.js`, `animate.js`, `facilitator.js`, `participant.js` : les pages ;
- `site/img/cards/` (illustrations) et `site/img/full/` (cartes entières, couverture, règles d'or), extraites du PDF du jeu.

### Firebase : projet partagé avec Moving Motivators et Managers Fears

Même projet (`moving-motivators-vleroy`), même configuration web, branche **`fearlessTeams`** :

```
fearlessTeams/
  keys/<séance>                      clé d'animation (jamais lisible)
  sessions/<séance>/
    meta                             title, named, families, levels, closed, createdAt
    owners/<uid>                     clé présentée par chaque animateur
    participants/<uid>               name, map (« ecoute:f,erreur:d »), updatedAt
```

Les règles d'une base se publient d'un seul bloc. À chaque push sur `main`, après les tests, le job `rules` lit les règles des deux autres dépôts, les fusionne avec les nôtres (`scripts/merge-rules.mjs`) et publie l'ensemble ; si l'une est illisible, rien n'est publié. Moving Motivators et Managers Fears font de même et lisent ce dépôt. Le job a besoin du secret `FIREBASE_SERVICE_ACCOUNT` ; sans lui, il est sauté avec un avertissement (les deux autres dépôts publient aussi nos règles).

## Développer

```sh
npm test        # tests du cœur métier, des données et des règles
npm run serve   # http://localhost:8080
```

Chaque push sur `main` lance les tests, publie les règles Firebase puis publie `site/` sur GitHub Pages ; un test en échec bloque les deux publications.

## Méthode

Développement piloté par les spécifications avec [OpenSpec](https://github.com/Fission-AI/OpenSpec) : `openspec/specs/` décrit le comportement attendu, `openspec/changes/` les changements en cours. Commandes Claude Code : `/opsx:explore`, `/opsx:propose`, `/opsx:apply`, `/opsx:archive`.

## Prochaines étapes envisagées

- Fiche Fearless Challenge (individuelle, à rouvrir à l'inspection) et Fearless Team Agreement (droits et responsabilités, à imprimer).
- Séances d'équipe pour Safe & Bold (rétro en quatre espaces) et The Elephant in the Room (sujets anonymes).
- Version anglaise.

## Vidéo de présentation

L'accueil présente le jeu en une minute (`site/video/presentation.mp4`, avec aperçu et sous-titres) : les quatre familles, les cartes, les dix ateliers, la Fearless Map et comment commencer.
