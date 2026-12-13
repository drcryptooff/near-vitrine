// The tablet screens of the demo, drawn like the application (apps/tablet, December 2026):
// home with three large buttons, then the assistant with its two large answers under each question.
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const homeIcon = name => `<svg aria-hidden="true"><use href="assets/tablet-icons.svg#${name}"/></svg>`;
const sunIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="12" cy="12" r="4.25"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const contacts = {
  alice: { name: 'Alice', from: 'd’Alice', portrait: 'assets/alice-typing.png' },
  thomas: { name: 'Thomas', from: 'de Thomas', portrait: 'assets/thomas-avatar.webp' },
};
const demoMessage = { sender: 'alice', time: '9 h 40', text: "Les fleurs du jardin sont enfin sorties ! Je t'embrasse." };
const face = (size = '', sender = 'alice') => `<span class="na-face ${size} na-face-${sender}" aria-hidden="true"><img src="${contacts[sender].portrait}" alt="" decoding="async"></span>`;
const escapeText = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** Today as the tablet shows it: « 9:41 » and « Mardi 4 novembre ». */
export function tabletNow(now = new Date()) {
  return { time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, date: `${DAYS[now.getDay()]} ${now.getDate() === 1 ? '1er' : now.getDate()} ${MONTHS[now.getMonth()]}` };
}

/** The same message tile receives the photo in the film and opens the demo in the hero. */
export function homeScreen({
  received = false, waking = false, now = new Date(), sunny = false,
  message = received ? demoMessage : null, showNotices = false, reminder = false,
} = {}) {
  const today = tabletNow(now);
  const night = now.getHours() >= 17 || now.getHours() < 8;
  const degrees = night && !sunny ? 5 : 8;
  const sender = message && contacts[message.sender];
  const badge = sender ? '<span class="na-badge">1</span>' : '';
  const preview = sender ? `<span class="na-preview">${face('na-face-small', message.sender)}
    <span><span class="na-sender">${sender.name}${message.time ? ` · ${escapeText(message.time)}` : ''}</span><span class="na-quote">${escapeText(message.text)}</span></span>
  </span>` : '';
  const label = (className, mark = '') => `<span class="na-word ${className}"><span class="na-picture">${homeIcon('messages')}${mark}</span>Messages</span>`;
  const notice = showNotices && !!sender;
  return `<div class="na na-home" role="img" aria-label="Accueil de la tablette, ${today.time}, ${today.date}, ${degrees} degrés. Demain à 16 h, visite de Léa. Messages${sender ? `, un nouveau message ${sender.from}` : ''}, Musique et Journal.">
    <div class="na-band">
      <div class="na-clock"><b>${today.time}</b><span class="na-sky">${sunny ? sunIcon : homeIcon(night ? 'moon' : 'day')}${degrees}°</span></div>
      <span class="na-date" style="--date-size:${Math.min(8, 174 / today.date.length)}cqw">${today.date}</span>
      <span class="na-appointment">${homeIcon('agenda')}Demain 16 h · Visite de Léa</span>
      ${reminder ? `<span class="na-agenda-alert" aria-hidden="true">${homeIcon('agenda')}<span><b>Visite de Léa</b><span>Demain · 16 h</span></span></span>` : ''}
    </div>
    <div class="na-tiles">
      <div class="na-tile na-messages${waking ? ' na-waking' : ''}${notice ? ' na-notice-tile' : ''}">
        ${notice
          ? `${label('na-idle-word')}<span class="na-message-layer">${label('', badge)}${preview}</span>`
          : label('', badge) + preview}
      </div>
      <div class="na-row">
        <div class="na-tile na-music"><span class="na-picture">${homeIcon('music')}</span>Musique</div>
        <div class="na-tile na-journal"><span class="na-picture">${homeIcon('journal')}</span>Journal</div>
      </div>
    </div>
  </div>`;
}


// The assistant screen of the tablet (AssistantScreen, November 2026): the white card
// with the portrait and the words, the round cue under it, the two answers, and Quitter across the bottom.
const quit = `<div class="na-quit"><span class="na-quit-disc">${icon('close')}</span>Quitter</div>`;
// The other answer (outlined) on the left, the proposed action (green) on the right, the icon above the word.
// Their place stays reserved at the bottom, even when there is no question. A single answer (« Suivante » under a photo)
// is the proposed action and takes the whole width.
const choicesBar = choices => `<div class="na-choices"${choices ? ' role="group" aria-label="Les grands boutons de la tablette, qu’elle peut aussi toucher"' : ' aria-hidden="true"'}>${choices ? [[choices[1], 'na-second'], [choices[0], 'na-first']].filter(([choice]) => choice).map(([[label, symbol], tone]) =>
  `<span class="na-choice ${tone}">${icon(symbol)}${label}</span>`).join('') : ''}</div>`;
const person = (inline = false) => `<div class="na-person${inline ? ' na-person-inline' : ''}">${face(inline ? 'na-face-small' : '')}<strong>Alice</strong></div>`;
const recording = state => `<div class="na-audio na-${state}" role="img" aria-label="${state === 'recording' ? 'Le message de Jeanne s’enregistre' : 'Le message vocal de Jeanne, prêt à envoyer'}"><span class="na-audio-dot">${state === 'recording' ? icon('mic') : icon('music')}</span><span class="na-audio-bars" aria-hidden="true">${[14, 26, 40, 24, 48, 32, 18, 30, 12].map((height, index) => `<i style="--h:${height};--bar:${index}"></i>`).join('')}</span>${state === 'recording' ? '<span class="na-audio-time">0:00</span>' : ''}</div>`;
/**
 * Under the card, a light round cue says what the assistant is doing while she speaks.
 * At a question, once she has finished, it becomes the microphone (ListeningCue): her turn to answer aloud.
 */
const cueBlock = (cue, listens) => `<div class="na-cue${listens ? ' na-listens' : ''}"><span class="na-cue-icon">${icon(cue)}${cue === 'send' ? `<i class="na-cue-done">${icon('check')}</i>` : ''}</span>${listens ? `<div class="na-mic" role="img" aria-label="Le micro de la tablette : Jeanne répond à la voix"><span class="na-mic-ring"></span><span class="na-mic-ring"></span><span class="na-mic-ring"></span><span class="na-mic-disc">${icon('mic')}</span></div>` : ''}</div>`;

/**
 * One screen of the assistant. `words` is what the assistant says (highlighted word by word),
 * `choices` its two large answers. Jeanne answers aloud; the answers stay there for those who prefer to touch.
 */
export function assistantScreen({ view, words = '', choices, withPerson = false, audio = 'none', cue = 'sound' }) {
  const recordingNow = audio === 'recording';
  const sent = view === 'sent';
  let main;
  // A photo opens full screen on black (PhotoViewer): Alice's words float at the top, only « Suivante » at the bottom.
  // The assistant's introduction is heard, not written; the microphone stays above the answer so her voice shows.
  // No « Message d'Alice » title above her words any more (Near 1.1.67, 16 November 2026): her portrait is enough.
  if (view === 'photo') return `<div class="na na-photo">
    <img class="na-photo-image" src="assets/garden.svg" alt="La photo du jardin envoyée par Alice">
    <div class="na-received"><strong class="na-from">${face('na-face-small')}Alice</strong><p class="caption">Les fleurs du jardin sont enfin sorties ! Je t’embrasse.</p></div>
    <div class="na-photo-bottom">${cueBlock('sound', !!choices)}${choices ? choicesBar(choices) : ''}</div>
  </div>`;
  if (recordingNow) main = `<div class="na-card">${person()}<p class="assistant-words na-listening-words">Je vous écoute.</p>${recording('recording')}</div>`;
  else main = `<div class="na-card">${withPerson && !sent ? person() : ''}<p class="assistant-words">${words}</p>${audio === 'ready' ? recording('ready') : ''}</div>
    ${cueBlock(sent ? 'send' : cue, !!choices)}`;
  // No status line above the card on the tablet any more (Near 1.1.51, 10 November 2026).
  return `<div class="na na-assistant">
    <div class="na-main">${main}</div>
    ${choicesBar(choices)}
    ${quit}
  </div>`;
}
