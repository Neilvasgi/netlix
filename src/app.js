const app = document.getElementById('app')
const DATA_URL = './src/data/movies.json'
const searchForm = document.getElementById('searchForm')
const searchInput = document.getElementById('searchInput')

// Wire header search -> navigate to search route
if (searchForm && searchInput) {
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = (searchInput.value || '').trim()
    if (!v) return
    location.hash = `#/search/${encodeURIComponent(v)}`
  })
}

// Simple client-side router using hash paths: #/page/:n
function parseHash () {
  const hash = location.hash.replace(/^#/, '') || '/'
  const parts = hash.split('/').filter(Boolean)
  // routes: page/:n  movie/:id  search/:term
  if (parts[0] === 'page') {
    const p = parseInt(parts[1], 10) || 1
    return {route: 'page', page: Math.max(1, p)}
  }
  if (parts[0] === 'movie') {
    const id = parseInt(parts[1], 10)
    return {route: 'movie', id}
  }
  if (parts[0] === 'search') {
    const term = decodeURIComponent(parts.slice(1).join('/'))
    return {route: 'search', term}
  }
  return {route: 'home'}
}

async function fetchMovies () {
  const res = await fetch(DATA_URL)
  if (!res.ok) throw new Error('Could not load data')
  return res.json()
}

function renderPager (page, totalPages) {
  const pager = document.createElement('div')
  pager.className = 'pager'

  const prev = document.createElement('button')
  prev.textContent = 'Prev'
  prev.disabled = page <= 1
  prev.addEventListener('click', () => {
    location.hash = `#/page/${Math.max(1, page - 1)}`
  })

  const next = document.createElement('button')
  next.textContent = 'Next'
  next.disabled = page >= totalPages
  next.addEventListener('click', () => {
    location.hash = `#/page/${Math.min(totalPages, page + 1)}`
  })

  const info = document.createElement('div')
  info.className = 'page-num'
  info.textContent = `Page ${page} of ${totalPages}`

  pager.appendChild(prev)
  pager.appendChild(info)
  pager.appendChild(next)
  return pager
}

function renderGrid (items) {
  const grid = document.createElement('div')
  grid.className = 'grid'
  items.forEach(it => {
    const card = document.createElement('article')
    card.className = 'card'
    const img = document.createElement('img')
    img.src = it.poster
    img.alt = it.title
    img.loading = 'lazy'
  img.onerror = () => { img.src = 'https://picsum.photos/seed/fallback/800/1200' }
    const meta = document.createElement('div')
    meta.className = 'meta'
    const h3 = document.createElement('h3')
    h3.textContent = it.title
    const p = document.createElement('p')
    p.textContent = it.year
    meta.appendChild(h3)
    meta.appendChild(p)
    card.appendChild(img)
    card.appendChild(meta)
    card.addEventListener('click', () => {
      location.hash = `#/movie/${it.id}`
    })
    grid.appendChild(card)
  })
  return grid
}

function renderEmpty () {
  const el = document.createElement('div')
  el.className = 'empty'
  el.textContent = 'No movies found.'
  return el
}

let moviesCache = null

async function render () {
  const route = parseHash()
  app.innerHTML = ''

  if (!moviesCache) {
    try { moviesCache = await fetchMovies() } catch (e) { moviesCache = [] }
  }

  if (route.route === 'home') {
    const hero = renderHero(moviesCache[0])
    app.appendChild(hero)
    const rows = renderRows(moviesCache)
    app.appendChild(rows)
    return
  }

  if (route.route === 'page') {
    const {page} = route
    const container = document.createElement('div')
    container.className = 'container'
    const header = document.createElement('h2')
    header.textContent = 'All titles'
    container.appendChild(header)

    const perPage = 6
    const total = moviesCache.length
    const totalPages = Math.max(1, Math.ceil(total / perPage))
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * perPage
    const pageItems = moviesCache.slice(start, start + perPage)

    if (pageItems.length === 0) container.appendChild(renderEmpty())
    else {
      container.appendChild(renderGrid(pageItems))
      container.appendChild(renderPager(currentPage, totalPages))
    }
    app.appendChild(container)
    return
  }

  if (route.route === 'movie') {
    const id = route.id
    const movie = moviesCache.find(m => m.id === id)
    if (!movie) {
      app.appendChild(renderEmpty())
      return
    }
    app.appendChild(renderMovieModal(movie))
    return
  }

  if (route.route === 'search') {
    const term = (route.term || '').toLowerCase()
    // prefill header input when available
    if (searchInput) searchInput.value = route.term || ''
    const results = moviesCache.filter(m => m.title.toLowerCase().includes(term))
    const container = document.createElement('div')
    container.className = 'container'
    const header = document.createElement('h2')
    header.textContent = `Search: ${route.term}`
    container.appendChild(header)
    if (results.length === 0) container.appendChild(renderEmpty())
    else container.appendChild(renderGrid(results))
    app.appendChild(container)
    return
  }
}

function renderHero (movie) {
  const hero = document.createElement('section')
  hero.className = 'hero'
  hero.style.backgroundImage = `linear-gradient(180deg, rgba(20,20,20,0.0), rgba(20,20,20,0.9)), url(${movie.poster})`
  const inner = document.createElement('div')
  inner.className = 'container hero-inner'
  const title = document.createElement('h2')
  title.textContent = movie.title
  const meta = document.createElement('p')
  meta.textContent = `${movie.year} • ${movie.genre || 'Drama'}`
  inner.appendChild(title)
  inner.appendChild(meta)
  hero.appendChild(inner)
  hero.addEventListener('click', () => { location.hash = `#/movie/${movie.id}` })
  return hero
}

function renderRows (movies) {
  const wrap = document.createElement('div')
  wrap.className = 'rows container'
  // simple grouping: first 3 as "Trending", next 6 as "Top Picks", rest as "Recommended"
  const groups = [ {title:'Trending Now', items: movies.slice(0,6)}, {title:'Top Picks', items: movies.slice(6,12)}, {title:'Recommended', items: movies.slice(12)} ]
  groups.forEach(g => {
    const row = document.createElement('section')
    row.className = 'row'
    const h3 = document.createElement('h3')
    h3.textContent = g.title
    row.appendChild(h3)
    const scroller = document.createElement('div')
    scroller.className = 'row-scroller'
    g.items.forEach(it => {
      const c = document.createElement('div')
      c.className = 'row-card'
      const img = document.createElement('img')
      img.src = it.poster
      img.alt = it.title
      img.loading = 'lazy'
      c.appendChild(img)
      c.addEventListener('click', () => { location.hash = `#/movie/${it.id}` })
      scroller.appendChild(c)
    })
    row.appendChild(scroller)
    wrap.appendChild(row)
  })
  return wrap
}

function renderMovieModal (movie) {
  const modal = document.createElement('div')
  modal.className = 'modal'
  const inner = document.createElement('div')
  inner.className = 'modal-inner container'
  const left = document.createElement('div')
  left.className = 'modal-left'
  const img = document.createElement('img')
  img.src = movie.poster
  left.appendChild(img)
  const right = document.createElement('div')
  right.className = 'modal-right'
  const title = document.createElement('h2')
  title.textContent = movie.title
  const meta = document.createElement('p')
  meta.className = 'muted'
  meta.textContent = `${movie.year} • ${movie.genre || 'Drama'}`
  const desc = document.createElement('p')
  desc.textContent = movie.description || 'No description available.'
  const close = document.createElement('button')
  close.textContent = 'Close'
  close.addEventListener('click', () => { history.back() })
  right.appendChild(title)
  right.appendChild(meta)
  right.appendChild(desc)
  right.appendChild(close)
  inner.appendChild(left)
  inner.appendChild(right)
  modal.appendChild(inner)
  // clicking outside closes
  modal.addEventListener('click', (e) => { if (e.target === modal) history.back() })
  return modal
}

window.addEventListener('hashchange', render)
window.addEventListener('load', render)
