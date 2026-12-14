# team-map Specification

## Purpose
La Fearless Map en équipe, en direct (equipe.html pour l'animateur, participer.html pour les participants).

## Requirements

### Requirement: Créer une séance
L'animateur SHALL créer une séance avec un nom, des participants anonymes ou nommés, les familles et intensités proposées ; ces choix ne changent plus ensuite. Il SHALL obtenir un lien participant, un QR code et un lien d'animation porteur d'une clé.

### Requirement: Placer et partager
Le participant SHALL placer au plus 15 comportements de la séance dans une des quatre zones (Facilement, Parfois, Difficilement, À explorer), puis partager sa carte, la modifier (mise à jour automatique) ou la retirer. En séance nominative, le partage SHALL exiger un prénom ; en séance anonyme, aucun prénom n'est envoyé. Une carte vide SHALL être retirée plutôt que partagée.

### Requirement: Carte collective et écarts
L'animateur SHALL voir chaque comportement dans chaque zone où il a été placé, avec le nombre de personnes, et les écarts de perception : comportement placé à la fois en Facilement et en Difficilement, réparti sur au moins trois zones, ou sans zone majoritaire (au moins trois personnes). Aucun score ni comparaison d'équipes.

### Requirement: Expérimentations et trace
L'animateur SHALL noter des expérimentations (comportement, comment, date de réinspection) et des notes, gardées dans son navigateur ; copier une synthèse, imprimer, enregistrer la séance en .json (sans prénom en séance anonyme) et la relire hors connexion ; fermer les partages et supprimer la séance.

### Requirement: Sécurité
Les règles de la base SHALL garantir que chaque participant ne lit et n'écrit que sa carte, que seuls les détenteurs de la clé lisent toutes les cartes, et que chaque champ écrit est validé.
