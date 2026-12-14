# facilitation Specification

## Purpose
Le mode « Animer » : conduire un atelier étape par étape. Aucune donnée ne quitte le navigateur.

## Requirements

### Requirement: Étapes et minuteurs
Le mode Animer SHALL afficher les étapes de l'atelier avec leur timebox, une étape courante en grand et un minuteur par étape réglé sur la borne haute de la timebox (lancer, pause, +1 min, remise à zéro, temps dépassé en négatif, son de fin désactivable). Une étape sans durée fixe SHALL afficher son libellé sans minuteur. Le temps écoulé de la séance SHALL être la somme des minuteurs.

#### Scenario: Reprise
- **GIVEN** un atelier en cours, minuteur lancé
- **WHEN** la page est fermée puis rouverte
- **THEN** l'étape, les minuteurs, les cartes piochées et les notes sont retrouvés

### Requirement: Ressources de l'étape
La première étape SHALL montrer le script d'introduction ; une étape de cadre SHALL rappeler les règles d'or ; une étape de pioche SHALL piocher dans les cartes prévues pour elle ; l'étape de scénario du Safety Simulator SHALL tirer un scénario du guide.

### Requirement: Cartes, questions, notes
Le mode Animer SHALL proposer les cartes de l'atelier (recommandées par le guide d'abord), filtrables par famille et intensité, avec la pioche ; les questions de débrief, le résultat attendu et le point de vigilance ; des notes et un compte rendu à copier ou imprimer ; un mode projection.
