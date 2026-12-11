const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ESCAPES[c])

const { safeUrl } = require('./rnd.js')

const ICON_DATE = '<svg class="rnd-info-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>'
const ICON_PLACE = '<svg class="rnd-info-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>'
const CHEVRON = '<svg class="rnd-card__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>'

// ─── Poster ───

const POSTER_FRAMES = ['upload', 'default', 'window', 'polaroid']
const SAFE_VAR = /^[#a-z0-9(),.%\s-]+$/i

function posterOf(e) {
  const p = (e.metadata && e.metadata.poster) || null
  if (!p) return { frame: 'upload', photo: !!e.image }
  return { ...p, frame: POSTER_FRAMES.includes(p.frame) ? p.frame : 'upload', photo: !!(p.photo && e.image) }
}

function posterImg(e) {
  return `<img class="rnd-poster-img" src="${esc(e.image)}" alt="${esc(e.imageAlt)}" data-rnd-attr="src:image;alt:imageAlt" fetchpriority="high" decoding="async">`
}

function artVars(look) {
  return Object.keys(look || {})
    .filter(k => /^[a-z]+$/i.test(k) && SAFE_VAR.test(String(look[k])))
    .map(k => `--rnd-art-${k}:${look[k]}`)
    .join(';')
}

function artSize(title) {
  const n = String(title || '').length
  return n <= 14 ? 'lg' : n <= 32 ? 'md' : 'sm'
}

function artShell(e, p, variant, body) {
  const label = [e.title, p.time, p.date, p.place].filter(Boolean).join(', ')
  return `<div class="rnd-art rnd-art--${variant}" style="${esc(artVars(p.look))}" role="img" aria-label="${esc(label)}">${body}</div>`
}

function artTitle(e) {
  return `<p class="rnd-art__title rnd-art__title--${artSize(e.title)}" data-rnd="title">${esc(e.title)}</p>`
}

function polaroidFace(e) {
  return `<div class="rnd-polaroid">
          <div class="rnd-polaroid__inner">
            <div class="rnd-polaroid__photo">${posterImg(e)}</div>
            <p class="rnd-polaroid__caption" data-rnd="title">${esc(e.title)}</p>
          </div>
        </div>`
}

function blockFace(e, p) {
  return artShell(e, p, 'block', `
          ${p.weekday ? `<p class="rnd-art__giant" aria-hidden="true">${esc(p.weekday)}</p>` : ''}
          <div class="rnd-art__text" aria-hidden="true">
            ${p.place ? `<p class="rnd-art__place">${esc(p.place)}</p>` : ''}
            ${artTitle(e)}
            ${p.time ? `<p class="rnd-art__time">${esc(p.time)}</p>` : ''}
            ${p.date ? `<p class="rnd-art__date">${esc(p.date)}</p>` : ''}
          </div>`)
}

function windowFace(e, p) {
  const logo = safeUrl(p.logo)
  const paths = (Array.isArray(p.icon) ? p.icon : []).map(d => `<path d="${esc(d)}"></path>`).join('')
  const mark = logo
    ? `<img class="rnd-art__logo-img" src="${esc(logo)}" alt="">`
    : `<svg class="rnd-art__logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
  const box = p.photo
    ? `<div class="rnd-art__box-photo">${posterImg(e)}</div>`
    : `<div class="rnd-art__box-gen">${p.weekday ? `<span class="rnd-art__word">${esc(p.weekday)}</span>` : ''}</div>`
  return artShell(e, p, 'window', `
          <div class="rnd-art__frame" aria-hidden="true"></div>
          <div class="rnd-art__body" aria-hidden="true">
            <div class="rnd-art__logo">${mark}</div>
            ${artTitle(e)}
            ${p.time ? `<p class="rnd-art__time">${esc(p.time)}</p>` : ''}
            ${p.date ? `<p class="rnd-art__date">${esc(p.date)}</p>` : ''}
            <div class="rnd-art__box">${box}</div>
            ${p.place ? `<p class="rnd-art__place">${esc(p.place)}</p>` : ''}
          </div>`)
}

function posterCol(e) {
  const p = posterOf(e)
  const art = p.frame === 'default' || p.frame === 'window'
  if (!art && !p.photo) return ''
  const face = p.frame === 'polaroid' ? polaroidFace(e)
    : p.frame === 'window' ? windowFace(e, p)
    : p.frame === 'default' ? blockFace(e, p)
    : posterImg(e)
  const tapes = (p.frame === 'polaroid' ? ['tl', 'tr'] : ['tl', 'tr', 'bl', 'br'])
    .map(pos => `<div class="rnd-tape rnd-${pos}"></div>`)
    .join('')
  return `
    <div class="rnd-poster-col">
      <div class="rnd-poster${p.frame === 'upload' ? '' : ' rnd-poster-tall'}">
        <div class="rnd-poster-sheet">${face}</div>
        ${tapes}
      </div>
    </div>`
}

// ─── Hero ───

function hero(e) {
  const src = e.image
  const poster = posterCol(e)
  const cta = e.cta ? `
        <div class="rnd-actions">
          <a class="rnd-rsvp-btn" data-rnd-attr="href:ticketUrl" href="${esc(e.cta.url)}" target="_blank" rel="noopener noreferrer">${esc(e.cta.label)}</a>
        </div>` : ''

  return `<section class="rnd-event-hero" data-id="${esc(e.id)}" data-updated-at="${esc(e.updated_at)}">
  ${src ? `<div class="rnd-hero-bg" aria-hidden="true"><img class="rnd-hero-bg-img" src="${esc(src)}" alt="" data-rnd-attr="src:image" decoding="async"></div>` : ''}
  <div class="rnd-hero-overlay" aria-hidden="true"></div>
  <div class="rnd-inner${poster ? '' : ' rnd-solo'}">${poster}
    <div class="rnd-content">
      <div class="rnd-hero-content">
        ${e.purpose ? `<span class="rnd-category" data-rnd="purpose">${esc(e.purpose)}</span>` : ''}
        <h1 class="rnd-title" data-rnd="title">${esc(e.title)}</h1>
        ${e.summary ? `<p class="rnd-summary" data-rnd="summary">${esc(e.summary)}</p>` : ''}
      </div>
      <div class="rnd-info-card">
        <div class="rnd-info-row">
          <div class="rnd-info-icon">${ICON_DATE}</div>
          <div class="rnd-info-body">
            <p class="rnd-info-text"><time data-rnd="dateLabel" data-rnd-attr="datetime:starts_at" datetime="${esc(e.starts_at)}">${esc(e.dateLabel)}</time></p>
            <p class="rnd-info-meta" data-rnd="time">${esc(e.time)}</p>
          </div>
        </div>
        <hr class="rnd-divider">
        <div class="rnd-info-row">
          <div class="rnd-info-icon">${ICON_PLACE}</div>
          <div class="rnd-info-body">
            <p class="rnd-info-text" data-rnd="locationLabel">${esc(e.locationLabel)}</p>
            ${e.address ? `<p class="rnd-info-meta" data-rnd="address">${esc(e.address)}</p>` : ''}
          </div>
        </div>${cta}
      </div>
    </div>
  </div>
</section>`
}

function cardItem(item) {
  switch (item.type) {
    case 'text':
      return `<p class="rnd-card__text">${esc(item.value)}</p>`
    case 'detail':
      return `<div class="rnd-card__detail"><span class="rnd-card__detail-label">${esc(item.label)}</span><span class="rnd-card__detail-value">${esc(item.value)}</span></div>`
    case 'link': {
      const url = safeUrl(item.url)
      if (!url) return ''
      const external = url.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''
      const download = item.download ? ` download="${esc(item.download)}"` : ''
      return `<a class="rnd-card__link" href="${esc(url)}"${download}${external}>${esc(item.label)}</a>`
    }
    case 'image':
      return `<picture class="rnd-card__picture">${item.srcMobile ? `<source srcset="${esc(item.src)}" media="(min-width: 600px)">` : ''}<img class="rnd-card__img" src="${esc(item.srcMobile || item.src)}" alt="${esc(item.alt)}" loading="lazy" decoding="async"></picture>`
    case 'tier':
      return `<div class="rnd-card__tier">
        <div class="rnd-card__tier-head"><span class="rnd-card__tier-label">${esc(item.label)}</span>${item.price ? `<span class="rnd-card__tier-price">${esc(item.price)}</span>` : ''}</div>
        ${item.includes ? `<p class="rnd-card__tier-includes">Includes ${esc(item.includes)}, plus:</p>` : ''}
        ${item.perks ? `<ul class="rnd-card__tier-perks">${item.perks.map(p => `<li class="rnd-card__tier-perk">${esc(p)}</li>`).join('')}</ul>` : ''}
        ${item.note ? `<p class="rnd-card__tier-note">${esc(item.note)}</p>` : ''}
      </div>`
    default:
      return ''
  }
}

// <details> so the accordion works without JS; card.open comes from the openCards option.
function cards(list) {
  if (!list || !list.length) return ''
  return `<div class="rnd-cards">${list.map(card => `
  <details class="rnd-card" id="card-${esc(card.id)}"${card.open ? ' open' : ''}>
    <summary class="rnd-card__trigger">
      <span class="rnd-card__icon rnd-card__icon--${esc(card.icon)}" aria-hidden="true"></span>
      <span class="rnd-card__label">${esc(card.label)}</span>
      ${CHEVRON}
    </summary>
    <div class="rnd-card__body">${(card.items || []).map(cardItem).join('')}</div>
  </details>`).join('')}
</div>`
}

const ISLAND_BACK = '<svg class="rnd-island__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>'
const ISLAND_SHARE = '<svg class="rnd-island__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>'

// The site's layout renders this in place of its own header on event pages; content is the
// site's own extra buttons (a menu toggle), slotted after Share.
function islandNav(content, backHref) {
  return `<nav class="rnd-islands" aria-label="Page navigation">
<a class="rnd-island" href="${esc(backHref || '/')}" aria-label="Back">${ISLAND_BACK}</a>
<div class="rnd-islands__end">
<button type="button" class="rnd-island" data-rnd-share aria-label="Share">${ISLAND_SHARE}</button>
${content || ''}
</div>
</nav>`
}

// extras: the site's include, already rendered, placed inside the themed wrapper.
function eventPage(e, extras) {
  const style = e.themeStyle ? ` style="${esc(e.themeStyle)}"` : ''
  return `<div class="rnd-event-page" data-rnd-theme-root${style}>
<script type="application/ld+json">${e.jsonLd}</script>
${hero(e)}
${cards(e.cards)}
${extras || ''}
</div>`
}

function head(cfg) {
  return `<link rel="stylesheet" href="${esc(cfg.assetsPath)}/rnd.css">`
}

// pages are [id, url] pairs so live renders link to pages that exist.
function scripts(cfg, pages) {
  const config = JSON.stringify({
    api: cfg.api,
    timeZone: cfg.timeZone,
    workspaces: cfg.workspaces,
    events: cfg.events,
    pages: pages.map(p => [p.id, `/${p.path}/`]),
  }).replace(/</g, '\\u003c')
  return `<script type="application/json" id="rnd-config">${config}</script>
<script src="${esc(cfg.assetsPath)}/rnd.js" defer></script>`
}

module.exports = { eventPage, head, scripts, islandNav, cards }
