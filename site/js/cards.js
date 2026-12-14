// Contenu du jeu Fearless Teams de Jean-Christophe Pagès, reproduit avec son accord :
// les quatre familles, les trois niveaux d'intensité, les 60 cartes et les règles d'or.
// Les illustrations sont dans img/cards/<id>.webp (vignette) et img/full/<id>.webp (carte entière).

/** Les quatre familles, dans l'ordre du jeu. `band` : couleur du bandeau ; `ink` : la même, assez foncée pour du texte. */
export const FAMILIES = [
  {
    id: 'devoile', name: 'Dévoile', motto: 'Je me montre', band: '#D74760', ink: '#B3263F',
    text: 'Partager une partie de soi, ses besoins, ses limites, ses difficultés et ses réussites.',
  },
  {
    id: 'ose', name: 'Ose', motto: 'Je prends un risque', band: '#FF9136', ink: '#A8530A',
    text: 'Exprimer une idée, poser une question, demander de l\'aide ou remettre en question une décision.',
  },
  {
    id: 'soutiens', name: 'Soutiens', motto: 'J\'accueille le risque', band: '#1FB09D', ink: '#0E7366',
    text: 'Adopter des comportements qui permettent aux autres de s\'exprimer et de contribuer.',
  },
  {
    id: 'celebre', name: 'Célèbre', motto: 'Je renforce', band: '#B15391', ink: '#8E3A73',
    text: 'Reconnaître et valoriser les comportements, les contributions et les apprentissages qui renforcent le collectif.',
  },
];
export const FAMILY = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));
export const FAMILY_IDS = FAMILIES.map((f) => f.id);

/** Les trois niveaux d'intensité (une, deux ou trois flammes). */
export const LEVELS = [
  { n: 1, name: 'Warm up', short: 'Entrer dans le jeu', text: 'Des comportements et sujets généralement accessibles.' },
  { n: 2, name: 'Dare', short: 'Approfondir les échanges', text: 'Des comportements qui peuvent nécessiter davantage de confiance, d\'ouverture ou de remise en question.' },
  { n: 3, name: 'Fearless', short: 'Explorer les sujets sensibles', text: 'Des conversations pouvant exposer davantage les participants sur le plan relationnel.' },
];

/**
 * Les 60 cartes. `prompt` : la question ou l'invitation de la carte, telle qu'imprimée.
 * Dévoile et Ose posent surtout des questions ; Soutiens et Célèbre proposent des comportements à expérimenter.
 */
export const CARDS = [
  // devoile
  { id: "super-pouvoir-cache", family: "devoile", level: 1, name: "Super-pouvoir caché", subtitle: "Révéler mes talents", prompt: "Quel talent as-tu que l'équipe n'exploite pas suffisamment ?" },
  { id: "iceberg", family: "devoile", level: 2, name: "Iceberg", subtitle: "Révéler ma part invisible", prompt: "Qu'est-ce que l'équipe ne voit pas de toi, mais gagnerait à connaître ?" },
  { id: "meteo-interieure", family: "devoile", level: 1, name: "Météo intérieure", subtitle: "Exprimer mon ressenti", prompt: "Si ton quotidien dans l'équipe était une météo, quelle serait-elle et pourquoi ?" },
  { id: "mode-d-emploi", family: "devoile", level: 1, name: "Mode d'emploi", subtitle: "Expliquer mon fonctionnement", prompt: "Si tu pouvais écrire ton propre manuel d'utilisation à destination de l'équipe, quelle serait la première instruction ?" },
  { id: "fierte", family: "devoile", level: 1, name: "Fierté", subtitle: "Reconnaître mes réussites", prompt: "De quoi es-tu particulièrement fier dans ton travail ?" },
  { id: "erreur", family: "devoile", level: 2, name: "Erreur", subtitle: "Reconnaître mes erreurs", prompt: "Partage une erreur dont tu es à l'origine et que tu as su reconnaître" },
  { id: "incertitude", family: "devoile", level: 2, name: "Incertitude", subtitle: "Reconnaître que je ne sais pas", prompt: "Sur quel sujet aimerais-tu pouvoir dire plus facilement « Je ne sais pas » ?" },
  { id: "difficulte", family: "devoile", level: 2, name: "Difficulté", subtitle: "Partager mes difficultés", prompt: "Quelle difficulté rencontres-tu actuellement dans ton travail ?" },
  { id: "besoin", family: "devoile", level: 2, name: "Besoin", subtitle: "Exprimer mes besoins", prompt: "De quoi aurais-tu besoin pour donner le meilleur de toi-même ?" },
  { id: "limite", family: "devoile", level: 2, name: "Limite", subtitle: "Reconnaître mes limites", prompt: "Quelle limite personnelle ou professionnelle aimerais-tu pouvoir exprimer plus facilement ?" },
  { id: "pression", family: "devoile", level: 3, name: "Pression", subtitle: "Exprimer une pression invisible", prompt: "Dans quelle situation ressens-tu une pression que les autres ne perçoivent pas forcément ?" },
  { id: "echec", family: "devoile", level: 2, name: "Échec", subtitle: "Reconnaître mes échecs", prompt: "Raconte une situation où, malgré tes efforts, tu n'as pas obtenu le résultat espéré" },
  { id: "passion", family: "devoile", level: 1, name: "Passion", subtitle: "Partager une facette de moi", prompt: "Partage une passion que peu de personnes connaissent ici" },
  { id: "exclusion", family: "devoile", level: 3, name: "Exclusion", subtitle: "Exprimer mon sentiment d'exclusion", prompt: "Partage, si tu le souhaites, une situation où tu t'es senti exclu ou incompris" },
  { id: "crainte", family: "devoile", level: 3, name: "Crainte", subtitle: "Exprimer mes appréhensions", prompt: "Qu'est-ce qui pourrait te retenir de prendre la parole dans cette équipe ?" },
  // ose
  { id: "curiosite", family: "ose", level: 1, name: "Curiosité", subtitle: "Poser une question", prompt: "Pose une question dont tu aimerais connaître la réponse" },
  { id: "baguette-magique", family: "ose", level: 2, name: "Baguette magique", subtitle: "Imaginer un changement sans contrainte", prompt: "Si tu pouvais changer une seule chose dans cette équipe d'un coup de baguette magique, laquelle serait-ce ?" },
  { id: "creativite", family: "ose", level: 2, name: "Créativité", subtitle: "Proposer une idée audacieuse", prompt: "Propose une idée que tu aurais habituellement écartée par peur qu'elle paraisse ridicule" },
  { id: "question-naive", family: "ose", level: 2, name: "Question naïve", subtitle: "Oser ne pas comprendre", prompt: "Pose une question qui pourrait sembler évidente, mais dont tu ignores la réponse" },
  { id: "appel-a-l-aide", family: "ose", level: 2, name: "Appel à l'aide", subtitle: "Demander de l'aide", prompt: "Demande de l'aide sur un sujet où tu rencontres une difficulté" },
  { id: "sans-regret", family: "ose", level: 3, name: "Sans regret", subtitle: "Exprimer ce qui me pèse", prompt: "Qu'est-ce qui te manquerait le moins si tu quittais l'équipe aujourd'hui ?" },
  { id: "effet-miroir", family: "ose", level: 2, name: "Effet miroir", subtitle: "Solliciter du feedback", prompt: "Demande à l'équipe un feedback sur l'un de tes comportements" },
  { id: "feedback", family: "ose", level: 2, name: "Feedback", subtitle: "Donner un feedback constructif", prompt: "Propose un feedback à une personne qui accepte de le recevoir" },
  { id: "changement-de-cap", family: "ose", level: 2, name: "Changement de cap", subtitle: "Assumer un changement d'avis", prompt: "Partage une situation où tu as changé d'avis. Qu'est-ce qui t'a fait changer de position ?" },
  { id: "dire-non", family: "ose", level: 3, name: "Dire non", subtitle: "Poser mes limites", prompt: "Identifie une demande à laquelle tu aimerais pouvoir dire non plus facilement et formule ton refus" },
  { id: "desaccord", family: "ose", level: 3, name: "Désaccord", subtitle: "Exprimer un avis contraire", prompt: "Exprime un désaccord que tu n'as pas encore partagé" },
  { id: "sans-filtre", family: "ose", level: 3, name: "Sans filtre", subtitle: "Exprimer librement mes pensées", prompt: "Si tu étais certain que ton message serait bien accueilli, que dirais-tu à l'équipe ?" },
  { id: "elephant-dans-la-piece", family: "ose", level: 3, name: "Éléphant dans la pièce", subtitle: "Aborder un sujet évité", prompt: "Quel sujet important avons-nous tendance à éviter ?" },
  { id: "challenge", family: "ose", level: 3, name: "Challenge", subtitle: "Remettre en question une décision", prompt: "Quelle décision ou règle mériterait d'être réexaminée, et pourquoi ?" },
  { id: "alerte", family: "ose", level: 3, name: "Alerte", subtitle: "Signaler un risque", prompt: "Partage un risque ou un problème que nous pourrions avoir tendance à minimiser" },
  // soutiens
  { id: "accueil", family: "soutiens", level: 1, name: "Accueil", subtitle: "Encourager la prise de parole", prompt: "Remercie la personne d'avoir osé s'exprimer" },
  { id: "ecoute", family: "soutiens", level: 1, name: "Écoute", subtitle: "Écouter pleinement", prompt: "Écoute jusqu'au bout sans interrompre ni préparer ta réponse" },
  { id: "questionnement", family: "soutiens", level: 1, name: "Questionnement", subtitle: "Chercher à comprendre", prompt: "Pose une question ouverte, sans chercher à orienter la réponse" },
  { id: "reformulation", family: "soutiens", level: 1, name: "Reformulation", subtitle: "Vérifier ma compréhension", prompt: "Reformule ce que tu as compris et vérifie-le auprès de la personne" },
  { id: "main-tendue", family: "soutiens", level: 1, name: "Main tendue", subtitle: "Apporter mon aide", prompt: "Propose une aide concrète et vérifie qu'elle correspond au besoin" },
  { id: "bienvenue", family: "soutiens", level: 1, name: "Bienvenue", subtitle: "Faire une place à chacun", prompt: "Invite un collègue qui s'est peu exprimé à partager son point de vue, sans lui imposer de répondre" },
  { id: "patience", family: "soutiens", level: 1, name: "Patience", subtitle: "Respecter le rythme de chacun", prompt: "Accueille les silences sans chercher à les combler ni à précipiter la réponse" },
  { id: "a-ta-place", family: "soutiens", level: 2, name: "À ta place", subtitle: "Me mettre à la place de l'autre", prompt: "Demande à un collègue comment il vit une situation, sans présumer de ce qu'il ressent" },
  { id: "non-jugement", family: "soutiens", level: 2, name: "Non-jugement", subtitle: "Suspendre mes jugements", prompt: "Distingue les faits de tes interprétations avant de réagir" },
  { id: "droit-a-l-erreur", family: "soutiens", level: 2, name: "Droit à l'erreur", subtitle: "Accueillir les erreurs", prompt: "Accueille le signalement de l'erreur et cherche comment éviter qu'elle se reproduise, sans humilier son auteur" },
  { id: "ouverture", family: "soutiens", level: 2, name: "Ouverture", subtitle: "Accueillir les désaccords", prompt: "Explore les arguments de l'autre avant de défendre les tiens" },
  { id: "humilite", family: "soutiens", level: 2, name: "Humilité", subtitle: "Accepter d'être remis en question", prompt: "Reconnais ce sur quoi l'autre pourrait avoir raison et toi avoir tort" },
  { id: "filet-de-securite", family: "soutiens", level: 2, name: "Filet de sécurité", subtitle: "Sécuriser la prise de risque des autres", prompt: "Encourage un collègue à partager une idée, un doute ou une difficulté en lui proposant ton soutien" },
  { id: "protection", family: "soutiens", level: 3, name: "Protection", subtitle: "Intervenir face à un comportement nocif", prompt: "Interviens si une personne est ridiculisée, interrompue systématiquement ou dévalorisée" },
  { id: "reparation", family: "soutiens", level: 3, name: "Réparation", subtitle: "Restaurer la confiance", prompt: "Reconnais l'impact de ta réaction, présente tes excuses si nécessaire et propose de réparer" },
  // celebre
  { id: "capsule-temporelle", family: "celebre", level: 1, name: "Capsule temporelle", subtitle: "Valoriser nos souvenirs marquants", prompt: "Quel souvenir de cette équipe aimerais-tu conserver dans dix ans ?" },
  { id: "gratitude", family: "celebre", level: 1, name: "Gratitude", subtitle: "Exprimer ma reconnaissance", prompt: "Remercie un collègue pour une contribution précise" },
  { id: "attachement", family: "celebre", level: 1, name: "Attachement", subtitle: "Reconnaître ce qui nous est précieux", prompt: "Qu'est-ce qui te manquerait le plus si tu quittais l'équipe aujourd'hui ?" },
  { id: "heros-de-l-ombre", family: "celebre", level: 1, name: "Héros de l'ombre", subtitle: "Valoriser les contributions invisibles", prompt: "Mets en lumière une contribution utile passée inaperçue" },
  { id: "transmission", family: "celebre", level: 1, name: "Transmission", subtitle: "Valoriser le partage de connaissances", prompt: "Remercie quelqu'un qui t'a permis d'apprendre" },
  { id: "entraide", family: "celebre", level: 1, name: "Entraide", subtitle: "Valoriser le soutien mutuel", prompt: "Reconnais un moment où l'entraide a fait la différence" },
  { id: "place-a-chacun", family: "celebre", level: 1, name: "Place à chacun", subtitle: "Valoriser l'inclusion", prompt: "Identifie un moment où quelqu'un a permis à une autre personne de contribuer" },
  { id: "ambassadeur", family: "celebre", level: 1, name: "Ambassadeur", subtitle: "Reconnaître les forces de notre équipe", prompt: "Si tu devais convaincre quelqu'un de rejoindre notre équipe, que lui dirais-tu ?" },
  { id: "aide-sollicitee", family: "celebre", level: 1, name: "Aide sollicitée", subtitle: "Valoriser les demandes d'aide", prompt: "Valorise une situation où demander de l'aide a permis d'éviter un problème ou de mieux réussir ensemble" },
  { id: "fail-forward", family: "celebre", level: 2, name: "Fail Forward", subtitle: "Valoriser l'apprentissage par l'erreur", prompt: "Célèbre un apprentissage issu d'une expérimentation infructueuse" },
  { id: "courage", family: "celebre", level: 2, name: "Courage", subtitle: "Valoriser la prise de risque", prompt: "Reconnais la valeur d'une prise de parole courageuse, sans exposer de confidence" },
  { id: "changement-d-avis", family: "celebre", level: 1, name: "Changement d'avis", subtitle: "Valoriser la remise en question", prompt: "Célèbre un moment où quelqu'un a accepté de changer d'avis" },
  { id: "desaccord-utile", family: "celebre", level: 2, name: "Désaccord utile", subtitle: "Valoriser la diversité des opinions", prompt: "Identifie un désaccord constructif qui nous a permis de prendre une meilleure décision" },
  { id: "signal-d-alarme", family: "celebre", level: 1, name: "Signal d'alarme", subtitle: "Valoriser le signalement précoce", prompt: "Valorise un moment où quelqu'un a signalé un risque ou un problème suffisamment tôt pour nous permettre d'agir" },
  { id: "second-depart", family: "celebre", level: 3, name: "Second départ", subtitle: "Valoriser la confiance restaurée", prompt: "Célèbre, sans exposer de confidence, un moment où nous avons réussi à restaurer la confiance après une difficulté relationnelle" },
];
export const CARD = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const CARD_IDS = CARDS.map((c) => c.id);

/** Les six règles d'or, imprimées au dos du jeu. */
export const GOLDEN_RULES = [
  'Tu as toujours le droit de passer.',
  'Écoute sans juger.',
  'Questionne sans accuser.',
  'Respecte la confidentialité convenue.',
  'Accueille les désaccords.',
  'Ne retourne jamais une confidence contre quelqu\'un.',
];

export const AUTHOR = { name: 'Jean-Christophe Pagès', url: 'https://www.linkedin.com/in/jcpages/' };
