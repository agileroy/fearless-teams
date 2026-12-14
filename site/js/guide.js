// Page « Les ateliers » : le guide de facilitation et les dix fiches, rendues depuis workshops.js.

import { WORKSHOPS, WORKSHOP, JOURNEY } from './workshops.js?v=__VERSION__';
import { stepDuration, workshopCards } from './core.js?v=__VERSION__';
import { $, esc, ICON, cardHtml, goldenRulesHtml, delegateCardClicks, setupTheme } from './shared.js?v=__VERSION__';
import { boardHtml, factsHtml, videoHtml } from './fiche.js?v=__VERSION__';

function ficheHtml(w, i) {
  const cards = workshopCards(w);
  const shown = cards.featured.length ? cards.featured : [];
  return `<article class="panel workshop" id="${w.id}" aria-labelledby="h-${w.id}">
    <header class="workshop-head">
      <img class="workshop-ill" src="img/cards/${w.illustration}.webp" alt="" width="96" height="96" loading="lazy">
      <div class="stack" style="gap:6px">
        <p class="workshop-num">Atelier ${String(i + 1).padStart(2, '0')}</p>
        <h3 id="h-${w.id}">${esc(w.name)}</h3>
        <p class="workshop-tagline">${esc(w.tagline)}</p>
        ${factsHtml(w)}
      </div>
    </header>
    <div class="btn-row">
      <a class="btn btn-primary" href="animer.html?atelier=${w.id}">${ICON.play} Animer cet atelier</a>
      ${w.team ? `<a class="btn btn-quiet" href="equipe.html">${ICON.map} Séance d'équipe en direct</a>` : ''}
    </div>
    ${videoHtml(w)}
    <div class="workshop-cols">
      <dl>
        <div><dt>Objectifs</dt><dd>${esc(w.objectives)}</dd></div>
        <div><dt>Matériel et préparation</dt><dd>${esc(w.material)}</dd></div>
        <div><dt>Script d'introduction</dt><dd class="script">« ${esc(w.script)} »</dd></div>
        <div><dt>Variantes</dt><dd>${esc(w.variants)}</dd></div>
      </dl>
      <div class="stack">
        ${boardHtml(w)}
        <h4>Déroulé et timeboxes</h4>
        <ol class="steps">${w.steps.map((s) => `<li><span><b>${esc(s.title)}</b> <span class="dur">· ${esc(stepDuration(s))}</span></span><p>${esc(s.text)}</p></li>`).join('')}</ol>
        <h4>Questions de facilitation</h4>
        <ul class="questions">${w.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="outcome">
      <div class="result"><b>Résultat attendu</b>${esc(w.result)}</div>
      <div class="caution"><b>Point de vigilance</b>${esc(w.caution)}</div>
    </div>
    ${shown.length ? `<div class="stack"><h4>Cartes recommandées</h4><ul class="mini-deck" data-deck>${shown.map((id) => `<li>${cardHtml(id, { as: 'button', prompt: false })}</li>`).join('')}</ul></div>` : ''}
  </article>`;
}

function init() {
  setupTheme();
  $('#golden').innerHTML = goldenRulesHtml();
  $('#chooser').innerHTML = WORKSHOPS.map((w) => `<tr>
    <td>${esc(w.goal)}</td>
    <td><a href="#${w.id}">${esc(w.name)}</a></td>
    <td>${esc(w.duration)}</td>
    <td><a href="animer.html?atelier=${w.id}">Animer</a></td>
  </tr>`).join('');
  $('#workshops').innerHTML = WORKSHOPS.map(ficheHtml).join('');
  $('#journey').innerHTML = JOURNEY.map(([week, id, why]) => `<tr><td>${week}</td><td><a href="#${id}">${esc(WORKSHOP[id].name)}</a></td><td>${esc(why)}</td></tr>`).join('');
  document.querySelectorAll('[data-deck]').forEach((deck) => {
    delegateCardClicks(deck, () => [...deck.querySelectorAll('[data-card]')].map((b) => b.dataset.card));
  });
  // Le contenu étant rendu par le script, on recale l'ancre demandée.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

init();
