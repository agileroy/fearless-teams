// Éléments de fiche d'atelier partagés par la page des ateliers et le mode « Animer » : schémas et repères.

import { ZONES } from './workshops.js?v=__VERSION__';
import { esc, ICON, famChip } from './shared.js?v=__VERSION__';

/** Schéma propre à certains ateliers (zones, rôles, boucle…), comme dans le guide. */
export function boardHtml(w) {
  switch (w.board) {
    case 'zones':
      return `<div class="board board-2x2" aria-label="Notre Fearless Map">${ZONES.map((z) => `<div class="zone-${z.id}" data-fam><b>${esc(z.name)}</b>${esc(z.text)}</div>`).join('')}</div>`;
    case 'roles':
      return `<div class="board board-row" aria-label="Les trois rôles">
        <div data-fam="ose"><b>J'ose</b>Je m'exprime</div>
        <div data-fam="soutiens"><b>Je soutiens</b>J'accueille</div>
        <div><b>J'observe</b>Je donne du feedback</div></div>`;
    case 'learning':
      return `<div class="board board-row board-chain" aria-label="La dynamique d'apprentissage">
        <div data-fam="devoile"><b>Erreur</b></div><div data-fam="soutiens"><b>Apprentissage</b></div><div data-fam="celebre"><b>Amélioration</b></div></div>`;
    case 'loop':
      return `<div class="board board-row board-chain" aria-label="Boucle de simulation">
        <div><b>Jouer</b>Première interaction</div><div><b>Inspecter</b>Impact des réactions</div>
        <div><b>Adapter</b>Nouveau comportement</div><div><b>Rejouer</b>Expérimenter et comparer</div></div>`;
    case 'spaces':
      return `<div class="board board-2x2" aria-label="Les quatre espaces">
        <div data-fam="devoile"><b>Dévoile</b>Qu'aimerais-je partager sur mon vécu récent ?</div>
        <div data-fam="ose"><b>Ose</b>Que devrions-nous avoir le courage d'aborder ?</div>
        <div data-fam="soutiens"><b>Soutiens</b>Comment mieux nous soutenir ?</div>
        <div data-fam="celebre"><b>Célèbre</b>Quels comportements renforcer ?</div></div>`;
    case 'challenge':
      return `<div class="board" aria-label="Mon Fearless Challenge">
        <div><b>Mon Fearless Challenge</b>Le comportement que je souhaite expérimenter · Dans quelle situation ? · Comment vais-je m'y prendre ? · Qu'est-ce que je souhaite observer ? · Qu'ai-je appris ?</div>
        <div class="hint">Exemple : choisir Écoute, laisser les interlocuteurs terminer leurs phrases lors des prochaines réunions et observer si la qualité des échanges change.</div></div>`;
    case 'agreement':
      return `<div class="board board-2x2" aria-label="Our Fearless Team Agreement">
        <div data-fam="ose"><b>Nos droits</b>J'ai le droit de dire que je ne sais pas.<br>J'ai le droit de ne pas être d'accord.<br>J'ai le droit de demander de l'aide.</div>
        <div data-fam="soutiens"><b>Nos responsabilités</b>J'accueille les questions sans juger.<br>J'explore les opinions différentes.<br>J'accueille les demandes d'aide.</div></div>
        <p class="hint">Exemples à construire avec l'équipe, et non à lui imposer.</p>`;
    default:
      return '';
  }
}

export function factsHtml(w) {
  return `<div class="workshop-facts">
    <span class="fact">${ICON.clock} ${esc(w.duration)}</span>
    <span class="fact">${ICON.people} ${esc(w.people)}</span>
    <span class="fact">${ICON.flame} Intensité ${esc(w.intensity)}</span>
    ${w.families.map(famChip).join(' ')}
  </div>`;
}

/** Vidéo de présentation de l'atelier, s'il en a une (sous-titres activables, chargée seulement au lancement). */
export function videoHtml(w) {
  if (!w.video) return '';
  const v = w.video.id;
  return `<figure class="workshop-video">
    <video controls preload="none" playsinline poster="video/${v}.jpg" width="1280" height="720">
      <source src="video/${v}.mp4" type="video/mp4">
      <track kind="captions" src="video/${v}.vtt" srclang="fr" label="Français">
      <a href="video/${v}.mp4">Télécharger la vidéo de présentation</a>
    </video>
    <figcaption>${esc(w.name)} en ${esc(w.video.duration)} · voix de synthèse · sous-titres disponibles</figcaption>
  </figure>`;
}
