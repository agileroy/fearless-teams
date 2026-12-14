// Descriptif des vidéos d'ateliers : une scène par réplique de voix off (même ordre que <atelier>.vo.json).
window.SPECS = {
  'fearless-map': {
    scenes: [
      { kind: 'title', n: 3, title: 'FEARLESS MAP', tagline: "Explorer ce que nous faisons facilement… et ce qui l'est moins.", illustration: 'mode-d-emploi' },
      { kind: 'principle', goal: 'EXPLORER NOS COMPORTEMENTS COLLECTIFS', goalSize: 116, chips: ['45 à 60 min', '3 à 12 personnes', 'Tous niveaux'], families: ['devoile', 'ose', 'soutiens', 'celebre'], line: 'Toutes les cartes du jeu, et quatre zones pour les situer.' },
      { kind: 'step', n: 1, title: 'PRÉSENTER LA CARTE', text: 'Quatre zones, et une règle : ce n’est pas une évaluation individuelle.', visual: { type: 'tiles', layout: 'grid', tiles: [
        { t: 'Facilement', s: 'Ce comportement est naturel pour nous.', c: '#1FB09D' }, { t: 'Parfois', s: 'Cela dépend des personnes ou des situations.', c: '#FF9136' },
        { t: 'Difficilement', s: 'Ce comportement nous demande un effort.', c: '#D74760' }, { t: 'À explorer', s: 'Nous manquons de recul pour nous prononcer.', c: '#8B7F85' }] } },
      { kind: 'step', n: 2, title: 'RÉFLÉCHIR SEUL', text: 'Chacun choisit quelques comportements représentatifs de son expérience.', visual: { type: 'fan', ids: ['ecoute', 'desaccord', 'erreur', 'gratitude'], pick: 2 } },
      { kind: 'step', n: 3, title: 'LA CARTE COLLECTIVE', titleSize: 110, text: 'On positionne les comportements ensemble.', sub: 'Un même comportement peut être à plusieurs endroits.', subGap: 150, textW: 720,
        visual: { type: 'zonesFill', tags: [['ecoute', 'f', 0], ['gratitude', 'f', 1], ['erreur', 'f', 2], ['desaccord', 'd', 0], ['erreur', 'd', 1], ['alerte', 'e', 0], ['feedback', 'p', 0]] } },
      { kind: 'step', n: 4, title: 'EXPLORER LES ÉCARTS', titleSize: 110, text: 'Discuter des différences de perception, sans imposer de consensus.', visual: { type: 'spread', id: 'erreur', counts: { f: 3, p: 1, d: 2 } } },
      { kind: 'step', n: 5, title: 'EXPÉRIMENTER', text: 'Choisir un ou deux comportements à renforcer, et comment les expérimenter.', visual: { type: 'questions', qs: ['Quand ce comportement est-il plus facile ?', 'Que pouvons-nous changer ensemble ?', 'Quel petit pas dès demain ?'], qTop: 600, note: 'Partager une erreur par semaine au daily. Réinspection dans 3 semaines.', noteAt: 2.6 } },
      { kind: 'vigilance', h1: 'UN SUPPORT DE CONVERSATION', h2: 'PAS DE SCORE, PAS DE COMPARAISON ENTRE ÉQUIPES', size2: 76 },
      { kind: 'end', variants: ['Carte anonyme', 'Une seule famille', 'Nouvelle carte dans quelques semaines'] },
    ],
  },
  'dare-and-support': {
    scenes: [
      { kind: 'title', n: 4, title: 'DARE & SUPPORT', tagline: "Prendre un risque est une chose. Savoir l'accueillir en est une autre.", illustration: 'feedback' },
      { kind: 'principle', goal: 'APPRENDRE À ACCUEILLIR LA PAROLE', chips: ['30 à 45 min', '4 à 12 personnes', 'Intensité 1 à 3'], families: ['ose', 'soutiens'], line: 'Le courage de s’exprimer, et la capacité à accueillir.' },
      { kind: 'step', n: 1, title: 'TROIS RÔLES', text: 'Des groupes de trois : une personne ose, une soutient, une observe.', visual: { type: 'triangle', rotAt: 99, roles: [{ t: "J'OSE", c: '#FF9136' }, { t: 'JE SOUTIENS', c: '#1FB09D' }, { t: "J'OBSERVE", c: '#2F7D9B' }] } },
      { kind: 'step', n: 2, title: 'CHOISIR LES CARTES', text: 'Une carte Ose pour s’exprimer, une carte Soutiens pour accueillir.', visual: { type: 'cards', ids: ['desaccord', 'reformulation'] } },
      { kind: 'step', n: 3, title: 'EXPÉRIMENTER', text: "L'un parle, l'autre pratique son comportement, l'observateur note. Puis on tourne.", visual: { type: 'triangle', rotAt: 2.4, roles: [{ t: "J'OSE", c: '#FF9136' }, { t: 'JE SOUTIENS', c: '#1FB09D' }, { t: "J'OBSERVE", c: '#2F7D9B' }] }, timer: { label: '10 À 20 MIN', max: 20, x: 180, y: 640 } },
      { kind: 'step', n: 4, title: 'DÉBRIEFER', text: 'Les réactions qui ont facilité, ou freiné, la conversation.', visual: { type: 'columns', cols: [
        { t: 'FACILITE', c: '#1FB09D', items: ['On m’a laissé finir', 'Une question ouverte', 'Une reformulation'] },
        { t: 'FREINE', c: '#D74760', items: ['Une réponse trop rapide', 'Un « oui, mais »', 'Un regard vers l’écran'] }] } },
      { kind: 'step', n: 5, title: 'CONCLURE', text: 'Un comportement à reproduire dans nos prochaines réunions.', visual: { type: 'questions', qs: ["Qu'est-ce qui t'a donné envie de continuer ?", 'Écouter pour comprendre, ou pour répondre ?', 'Que reproduire en réunion ?'], note: 'Je reformule avant de répondre à un désaccord.' } },
      { kind: 'vigilance', h1: 'UN SUJET FICTIF OU PEU SENSIBLE', h2: 'PAS DE VRAIE CONFRONTATION' },
      { kind: 'end', variants: ['Binômes sans observateur', 'Situations fictives', 'Démonstration volontaire'] },
    ],
  },
  'fail-forward': {
    scenes: [
      { kind: 'title', n: 5, title: 'FAIL FORWARD', tagline: "Faire d'une erreur une opportunité d'apprentissage.", illustration: 'fail-forward' },
      { kind: 'principle', goal: 'TIRER DES ENSEIGNEMENTS DES ERREURS', goalSize: 116, chips: ['30 à 45 min', '3 à 12 personnes', 'Intensité 1 et 2'], families: ['devoile', 'soutiens', 'celebre'], line: 'Célébrer non pas l’erreur, mais ce qu’elle permet d’apprendre.' },
      { kind: 'step', n: 1, title: 'OUVRIR LA VOIE', text: 'Le facilitateur partage un exemple personnel, sans se mettre en scène.', visual: { type: 'speaker', id: 'erreur' } },
      { kind: 'step', n: 2, title: 'PARTAGER', text: 'Une erreur, ou une expérimentation infructueuse : on la décrit.', visual: { type: 'tiles', chain: true, at: 1.2, step: .6, tiles: [
        { t: 'Ce qu’on pensait', s: 'Les hypothèses de départ', c: '#2F7D9B' }, { t: 'Ce qui s’est passé', s: 'Les faits, les circonstances', c: '#D74760' }, { t: 'Le résultat', s: 'Ce qu’on a obtenu', c: '#FF9136' }] } },
      { kind: 'step', n: 3, title: 'APPRENDRE', text: "Qu'avons-nous appris ? Que pourrions-nous changer ?", visual: { type: 'tiles', chain: true, at: 1.0, step: .6, tiles: [
        { t: 'Erreur', s: 'Signalée et comprise', c: '#D74760' }, { t: 'Apprentissage', s: 'Rendu explicite', c: '#1FB09D' }, { t: 'Amélioration', s: 'Du système de travail', c: '#B15391' }] } },
      { kind: 'step', n: 4, title: 'CÉLÉBRER', text: 'Reconnaître la transparence, et choisir une action d’amélioration.', visual: { type: 'confetti', id: 'fail-forward' } },
      { kind: 'vigilance', h1: "DROIT À L'ERREUR", h2: "≠ ABSENCE DE RESPONSABILITÉ", size1: 150, size2: 100 },
      { kind: 'end', variants: ["L'échec de la semaine", "Partage d'expérimentations", "Complément d'une rétro"] },
    ],
  },
  'elephant-in-the-room': {
    scenes: [
      { kind: 'title', n: 6, title: 'THE ELEPHANT IN THE ROOM', titleSize: 170, tagline: 'Parler de ce dont nous ne parlons pas.', illustration: 'elephant-dans-la-piece' },
      { kind: 'principle', goal: 'ABORDER LES SUJETS ÉVITÉS', chips: ['45 à 60 min', '3 à 12 personnes', 'Intensité 2 et 3'], families: ['devoile', 'ose', 'soutiens'], line: 'Sans chercher de coupable.' },
      { kind: 'step', n: 1, title: 'SÉCURISER LE CADRE', titleSize: 110, text: 'Règles d’or, limites de la confidentialité, droit de ne pas participer.', visual: { type: 'rules', title: 'LE CADRE', hl: 0, items: ['Le droit de ne pas participer', 'Les limites de la confidentialité', 'Questionne sans accuser', 'Ne retourne jamais une confidence'] } },
      { kind: 'step', n: 2, title: 'ÉCRIRE LES SUJETS', text: 'Anonymement si possible, sans nommer ni accuser personne.', visual: { type: 'postits', notes: [
        { t: 'On ne dit pas quand un délai est intenable' }, { t: 'Les décisions arrivent déjà prises', c: '#BFE9E2' }, { t: 'On évite les désaccords en réunion', c: '#FFD3DB' },
        { t: 'Personne n’ose dire non au client', c: '#BFE9E2' }, { t: 'Les urgences passent toujours avant', c: '#FFD3DB' }, { t: 'On ne parle pas de la charge' }] } },
      { kind: 'step', n: 3, title: 'REGROUPER, EXPLORER', titleSize: 110, text: 'On regroupe les thèmes, et on explore un sujet accepté par le groupe.', visual: { type: 'postits', cluster: { at: 1.6, pos: [[1060, 190], [1470, 190], [1470, 390], [1470, 590], [1060, 390], [1060, 590]], dim: [1, 2, 3] }, notes: [
        { t: 'On ne dit pas quand un délai est intenable' }, { t: 'Les décisions arrivent déjà prises', c: '#BFE9E2' }, { t: 'On évite les désaccords en réunion', c: '#FFD3DB' },
        { t: 'Personne n’ose dire non au client', c: '#BFE9E2' }, { t: 'Les urgences passent toujours avant', c: '#FFD3DB' }, { t: 'On ne parle pas de la charge' }] } },
      { kind: 'step', n: 4, title: 'DÉCIDER', text: 'Sur quoi avons-nous une capacité d’action ? Quel premier pas ?', visual: { type: 'questions', qs: ["Qu'est-ce qui rend ce sujet difficile ?", 'Que savons-nous réellement ?', 'Quel serait un premier pas utile ?'], note: 'Dire « charge trop haute » au planning, sans se justifier.' } },
      { kind: 'vigilance', h1: 'PAS UN PREMIER ATELIER', h2: 'ON NE CHERCHE JAMAIS QUI A ÉCRIT QUOI' },
      { kind: 'end', variants: ['Contributions anonymes en amont', 'Facilitation externe', 'Sujets fictifs pour commencer'] },
    ],
  },
  'safety-simulator': {
    scenes: [
      { kind: 'title', n: 7, title: 'THE SAFETY SIMULATOR', titleSize: 200, tagline: "S'entraîner aujourd'hui pour mieux réagir demain.", illustration: 'sans-regret' },
      { kind: 'principle', goal: "S'ENTRAÎNER À MIEUX RÉAGIR", chips: ['45 à 60 min', '4 à 12 personnes', 'Intensité 1 à 3'], families: ['devoile', 'ose', 'soutiens'], line: 'Comme un entraînement sportif : essayer, et apprendre des effets.', lineAt: 5.0 },
      { kind: 'step', n: 1, title: 'UN SCÉNARIO', text: 'Une situation fictive, proche du quotidien professionnel.', visual: { type: 'scenario', items: ['Reconnaître une erreur', 'Contester une décision', 'Proposer une idée inhabituelle', 'Alerter sur un risque minimisé'], pick: 3 } },
      { kind: 'step', n: 2, title: 'JOUER, OBSERVER', text: 'Une première version, avec la réaction habituelle.', sub: 'Les autres observent paroles et attitudes.', visual: { type: 'stagePeople' } },
      { kind: 'step', n: 3, title: 'CHOISIR SES SOUTIENS', titleSize: 110, text: 'Des cartes Soutiens pour améliorer l’échange.', visual: { type: 'cards', ids: ['ecoute', 'reformulation', 'non-jugement'] } },
      { kind: 'step', n: 4, title: 'REJOUER', text: 'Expérimenter une autre réaction, et observer ce qui change.', visual: { type: 'tiles', chain: true, at: .9, step: .45, tiles: [
        { t: 'Jouer', s: 'Première interaction', c: '#2F7D9B' }, { t: 'Inspecter', s: 'L’effet des réactions', c: '#D74760' }, { t: 'Adapter', s: 'Un nouveau comportement', c: '#FF9136' }, { t: 'Rejouer', s: 'Et comparer', c: '#1FB09D' }] } },
      { kind: 'step', n: 5, title: 'DÉBRIEFER', text: 'Comparer les deux versions, garder les formulations utiles.', visual: { type: 'questions', qs: ["Qu'est-ce qui a changé ?", 'Quelles réactions ont aidé ?', 'Quelles formulations réutiliser ?'], note: '« Merci de le signaler. Qu’est-ce qui t’inquiète le plus ? »' } },
      { kind: 'vigilance', h1: 'PAS DE CARICATURE HUMILIANTE', h2: 'CHACUN PEUT RESTER OBSERVATEUR' },
      { kind: 'end', variants: ['Théâtre-forum', 'Démonstration à deux', 'Changement de rôle en cours de scène'] },
    ],
  },
  'safe-and-bold': {
    scenes: [
      { kind: 'title', n: 8, title: 'SAFE & BOLD', tagline: "Une rétrospective pour renforcer notre manière d'être ensemble.", illustration: 'attachement' },
      { kind: 'principle', goal: 'AMÉLIORER NOTRE FONCTIONNEMENT', chips: ['60 min', '3 à 12 personnes', 'Tous niveaux'], families: ['devoile', 'ose', 'soutiens', 'celebre'], line: 'Plus libres de nous exprimer, et plus efficaces ensemble.', famAt: 2.6, lineAt: 3.8 },
      { kind: 'step', n: 1, title: 'CHECK-IN', text: 'Une carte accessible, Dévoile ou Célèbre.', visual: { type: 'cards', ids: ['meteo-interieure', 'gratitude'] } },
      { kind: 'step', n: 2, title: 'QUATRE ESPACES', text: 'Chacun partage ses observations sur la période écoulée.', visual: { type: 'tiles', layout: 'grid', at: 1.2, step: .45, tiles: [
        { t: 'Dévoile', s: 'Que partager sur mon vécu récent ?', c: '#D74760' }, { t: 'Ose', s: 'Que devrions-nous avoir le courage d’aborder ?', c: '#FF9136' },
        { t: 'Soutiens', s: 'Comment mieux nous soutenir ?', c: '#1FB09D' }, { t: 'Célèbre', s: 'Quels comportements renforcer ?', c: '#B15391' }] } },
      { kind: 'step', n: 3, title: 'COMPRENDRE', text: 'Regrouper, explorer les situations, prioriser un ou deux sujets.', visual: { type: 'postits', cluster: { at: 1.6, pos: [[1060, 190], [1470, 190], [1060, 390], [1470, 390], [1060, 590], [1470, 590]], dim: [1, 3, 5] }, notes: [
        { t: 'On s’est coupé la parole', c: '#FFD3DB' }, { t: 'Super entraide sur la mise en prod', c: '#F1D3E6' }, { t: 'Personne n’a dit qu’il bloquait', c: '#FFE0C2' },
        { t: 'Débat utile sur l’architecture', c: '#BFE9E2' }, { t: 'Moins de questions en démo', c: '#FFE0C2' }, { t: 'Merci à Lou pour la doc', c: '#F1D3E6' }] } },
      { kind: 'step', n: 4, title: 'DÉCIDER', text: 'Une ou deux expérimentations observables, et une date de réinspection.', visual: { type: 'calendar', hl: 3, label: 'RÉTRO', note: 'Un tour de météo en début de daily.' } },
      { kind: 'step', n: 5, title: 'CLÔTURER', text: 'Une carte Célèbre, pour une reconnaissance sincère.', visual: { type: 'confetti', id: 'gratitude' } },
      { kind: 'vigilance', h1: 'PAS SEULEMENT UN ÉCHANGE AGRÉABLE', size1: 120, h2: 'FAIRE ÉVOLUER NOTRE FONCTIONNEMENT' },
      { kind: 'end', variants: ['Rétro thématique', 'Quatre cartes au hasard', 'Rétro trimestrielle'] },
    ],
  },
  'fearless-challenge': {
    scenes: [
      { kind: 'title', n: 9, title: 'FEARLESS CHALLENGE', titleSize: 210, tagline: "Passer de la prise de conscience à l'habitude.", illustration: 'ecoute' },
      { kind: 'principle', goal: 'TRANSFORMER NOS COMPORTEMENTS', chips: ['1 jour à 2 semaines', 'Seul ou en équipe', 'Tous niveaux'], families: ['devoile', 'ose', 'soutiens', 'celebre'], line: 'Pratiquer un comportement, consciemment, au quotidien.', famAt: 2.8, lineAt: 4.0 },
      { kind: 'step', n: 1, title: 'CHOISIR', text: 'Chacun choisit volontairement un comportement à expérimenter.', visual: { type: 'fan', ids: ['curiosite', 'reformulation', 'ecoute', 'gratitude'], pick: 2 } },
      { kind: 'step', n: 2, title: 'PRÉPARER', text: 'Repérer une situation probable pour le mettre en pratique.', visual: { type: 'calendar', hl: 1, label: 'RÉUNION' } },
      { kind: 'step', n: 3, title: 'EXPÉRIMENTER', text: 'Pratiquer quand l’occasion se présente, et noter ce qu’on observe.', visual: { type: 'calendar', hl: 1, label: 'RÉUNION', ticks: [1, 3, 4], note: 'Les autres ont fini leurs phrases. Débat plus calme.' } },
      { kind: 'step', n: 4, title: 'INSPECTER', text: 'Partager ses apprentissages, puis décider.', visual: { type: 'bigchips', items: [{ t: 'POURSUIVRE', c: '#1FB09D' }, { t: 'ADAPTER', c: '#FF9136' }, { t: 'CHANGER DE COMPORTEMENT', c: '#B15391' }] } },
      { kind: 'vigilance', h1: 'NI CLASSEMENT, NI CONTRÔLE', h2: "PAS D'OCCASION ? CE N'EST PAS UN ÉCHEC" },
      { kind: 'end', variants: ['Challenge collectif', 'Binôme de soutien', 'Carte du jour'] },
    ],
  },
  'team-agreement': {
    scenes: [
      { kind: 'title', n: 10, title: 'FEARLESS TEAM AGREEMENT', titleSize: 180, tagline: 'Construire ensemble les règles du jeu de notre équipe.', illustration: 'second-depart' },
      { kind: 'principle', goal: 'CONSTRUIRE DES ENGAGEMENTS COLLECTIFS', goalSize: 110, chips: ['60 à 90 min', '3 à 12 personnes', 'Tous niveaux'], families: ['devoile', 'ose', 'soutiens', 'celebre'], line: 'Rendre visibles nos attentes, souvent implicites.', famAt: 2.8, lineAt: 4.0 },
      { kind: 'step', n: 1, title: 'NOS DROITS', text: 'Avec Dévoile et Ose : ce que chacun devrait pouvoir faire librement.', visual: { type: 'columns', focus: 0, cols: [
        { t: 'NOS DROITS', c: '#FF9136', items: ['Dire que je ne sais pas', 'Ne pas être d’accord', 'Demander de l’aide'] },
        { t: 'NOS RESPONSABILITÉS', c: '#1FB09D', items: [] }] } },
      { kind: 'step', n: 2, title: 'NOS RESPONSABILITÉS', titleSize: 110, text: 'Avec Soutiens et Célèbre : les comportements qui préservent ces droits.', visual: { type: 'columns', cols: [
        { t: 'NOS DROITS', c: '#FF9136', items: ['Dire que je ne sais pas', 'Ne pas être d’accord', 'Demander de l’aide'] },
        { t: 'NOS RESPONSABILITÉS', c: '#1FB09D', items: ['Accueillir les questions', 'Explorer les avis différents', 'Répondre aux demandes d’aide'] }] } },
      { kind: 'step', n: 3, title: 'NOS ENGAGEMENTS', text: 'Simples, concrets, observables. Cinq à huit, pas plus.', visual: { type: 'checklist', items: ['On laisse finir les phrases', 'On dit « je ne sais pas » sans s’excuser', 'Un désaccord se pose en réunion', 'On remercie précisément', 'On signale un risque tout de suite'] } },
      { kind: 'step', n: 4, title: 'ANCRER', text: 'Les rendre visibles, savoir se les rappeler, et fixer une date de réinspection.', visual: { type: 'calendar', hl: 4, label: 'REVUE', note: 'Notre accord, affiché et relu dans 6 semaines.' } },
      { kind: 'vigilance', h1: 'UNE CHARTE AU MUR NE SUFFIT PAS', size1: 124, h2: 'CE SONT LES COMPORTEMENTS QUI COMPTENT' },
      { kind: 'end', variants: ["Charte d'équipe", "Enrichir un accord existant", 'Lancer une nouvelle équipe'] },
    ],
  },
};
