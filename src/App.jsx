import { useEffect, useRef, useState } from 'react'
import { Broadcast, CaretLeft, CaretRight, Check, Copy, Heart, MagnifyingGlass, MapPin, MonitorPlay, Play, Radio, ShareNetwork, SkipBack, SkipForward, TelevisionSimple, Waveform, X } from '@phosphor-icons/react'
import { Player } from './Player'
import { allStations, linkedStation, radio, searchKey, site, television } from './stations'

const favoriteKey = 'kksmarttv.favorites'
const tabs = [
  ['tv', TelevisionSimple, 'Canlı TV'],
  ['radio', Radio, 'Radyo'],
  ['favorites', Heart, 'Favoriler'],
]

function readFavorites() {
  try {
    const ids = JSON.parse(localStorage.getItem(favoriteKey))
    if (Array.isArray(ids)) return ids
  } catch { /* Storage may be disabled. */ }
  return []
}

const formatter = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Asia/Nicosia', hour: '2-digit', minute: '2-digit',
})
function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <div className="clock"><MapPin/>Lefkoşa <time>{formatter.format(now)}</time></div>
}

function Share({ station, close }) {
  const dialog = useRef(null)
  const field = useRef(null)
  const [copied, setCopied] = useState(false)
  const link = new URL(location.pathname, location.origin)
  link.searchParams.set('kanal', station.id)
  useEffect(() => { dialog.current.showModal() }, [])
  return <dialog ref={dialog} onClose={close} onClick={e => { if (e.target === dialog.current) close() }}>
    <article>
      <button className="icon close" onClick={close} aria-label="Kapat"><X/></button>
      <h2>{station.name}</h2><p>Yayını paylaş</p>
      <input ref={field} aria-label="Yayın bağlantısı" readOnly value={link.href} onClick={e => e.target.select()}/>
      <button className="primary" onClick={async () => {
        try {
          await navigator.clipboard.writeText(link.href)
          setCopied(true)
        } catch { field.current.select() }
      }}>{copied ? <><Check/>Kopyalandı</> : <><Copy/>Bağlantıyı kopyala</>}</button>
    </article>
  </dialog>
}

function Favorite({ station, favorites, toggle, long = false }) {
  const saved = favorites.includes(station.id)
  return <button className="favorite" aria-label={station.name + (saved ? ' favorilerden çıkar' : ' favorilere ekle')}
    aria-pressed={saved} onClick={() => toggle(station.id)}>
    <Heart weight={saved ? 'fill' : 'regular'}/>
    {long && <span>{saved ? 'Favorilerde' : 'Favorilere ekle'}</span>}
  </button>
}

function RadioShelf({ choose, station }) {
  const list = useRef(null)
  function shift(step) {
    const el = list.current
    const max = el.scrollWidth - el.clientWidth
    let left = el.scrollLeft + step * el.clientWidth
    if (step > 0 && el.scrollLeft >= max - 1) left = 0
    if (step < 0 && el.scrollLeft <= 1) left = max
    el.scrollTo({ left })
  }
  return <section className="shelf">
    <div className="section-title">
      <h2>Radyo İstasyonları</h2>
      <div>
        <button aria-label="Önceki radyolar" onClick={() => shift(-1)}><CaretLeft weight="bold"/></button>
        <button aria-label="Sonraki radyolar" onClick={() => shift(1)}><CaretRight weight="bold"/></button>
      </div>
    </div>
    <div ref={list} className="covers">
      {radio.map(s => <button key={s.id} aria-label={s.name + ' dinle'} aria-current={s === station || undefined} onClick={() => choose(s)}>
        <img src={s.poster} alt="" draggable="false" loading="lazy"/>
        <span>{s.description}</span>
        <strong>{s.name}</strong>
        <i><Play weight="fill"/></i>
      </button>)}
    </div>
  </section>
}

export function App() {
  const [station, setStation] = useState(linkedStation)
  const [tab, setTab] = useState(station.isRadio ? 'radio' : 'tv')
  const [favorites, setFavorites] = useState(readFavorites)
  const [query, setQuery] = useState('')
  const [request, setRequest] = useState(0)
  const [muted, setMuted] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const track = useRef(null)
  const search = useRef(null)
  const frame = useRef(null)

  const stations = tab === 'favorites' ? allStations.filter(s => favorites.includes(s.id)) : tab === 'radio' ? radio : television
  const filtered = stations.filter(s => searchKey(s.name + ' ' + s.description).includes(searchKey(query)))
  const group = tab === 'favorites' ? 'Favoriler' : tab === 'radio' ? 'Radyolar' : 'TV Kanalları'

  function toggle(id) {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id]
    setFavorites(next)
    try { localStorage.setItem(favoriteKey, JSON.stringify(next)) } catch { /* Session only. */ }
  }
  function browse(key) {
    setTab(key)
    setQuery('')
    setFocusMode(false)
    track.current.scrollTop = 0
  }
  function choose(s) {
    setStation(s)
    setRequest(n => n + 1)
    if (!stations.includes(s)) browse(s.isRadio ? 'radio' : 'tv')
    const url = new URL(location.href)
    url.searchParams.set('kanal', s.id)
    history.replaceState(null, '', url)
    if (frame.current.getBoundingClientRect().top < 0) window.scrollTo(0, 0)
  }
  function step(direction) {
    const options = filtered.length ? filtered : station.isRadio ? radio : television
    const start = options.indexOf(station)
    choose(options[start < 0 ? (direction > 0 ? 0 : options.length - 1) : (start + direction + options.length) % options.length])
  }
  useEffect(() => {
    const list = track.current
    const item = list.querySelector('[aria-current=true]')
    if (!item) return
    const box = item.getBoundingClientRect(), bounds = list.getBoundingClientRect()
    if (box.top < bounds.top || box.bottom > bounds.bottom) list.scrollTop += box.top - bounds.top
  }, [station, tab, query])
  useEffect(() => {
    function shortcuts(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || sharing || event.target.tagName === 'INPUT') return
      if (event.key === 'Escape') setFocusMode(false)
      if (event.key === '/' && !focusMode) {
        event.preventDefault()
        search.current.focus()
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        step(event.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  })

  return <>
    <header>
      <div className="wrap">
        <a className="brand" href="./" aria-label="Kuzey Kıbrıs Smart TV ana sayfa">
          <Broadcast weight="bold"/><span>Kuzey Kıbrıs <b>Smart TV</b></span>
        </a>
        <nav aria-label="Yayınlar">
          {tabs.map(([key, Icon, text]) => <button key={key} aria-current={key === tab ? 'page' : undefined}
            onClick={() => browse(key)}><Icon weight={tab === key ? 'fill' : 'regular'}/>{text}</button>)}
        </nav>
        <Clock/>
      </div>
    </header>
    <main className="wrap">
      <div className={'studio' + (focusMode ? ' cinema' : '')}>
        <section className="stage" aria-label="Yayın oynatıcısı" ref={frame}>
          <Player station={station} request={request} onStart={() => setRequest(n=>n+1)} muted={muted} setMuted={setMuted}/>
          <div className="toolbar">
            <button onClick={() => step(-1)} aria-label="Önceki kanal"><SkipBack weight="fill"/><span>Önceki</span></button>
            <button onClick={() => step(1)} aria-label="Sonraki kanal"><span>Sonraki</span><SkipForward weight="fill"/></button>
            <div className="spacer"/>
            <Favorite station={station} favorites={favorites} toggle={toggle} long/>
            <button onClick={() => setSharing(true)} aria-label="Paylaş"><ShareNetwork/><span>Paylaş</span></button>
            <button className="mode" title="Sinema modu" aria-label="Sinema modu" aria-pressed={focusMode} onClick={() => setFocusMode(!focusMode)}><MonitorPlay/></button>
          </div>
        </section>
        <aside aria-label={group}>
          <div className="tuner">
            <div className="tuner-heading"><h2>{group}</h2><span>{filtered.length}</span></div>
            <label>
              <MagnifyingGlass/>
              <input ref={search} type="text" value={query} aria-label="Kanal ara" placeholder="Kanal ara" onChange={e => setQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Escape') { setQuery(''); search.current.blur() }
                  if (e.key === 'Enter' && filtered.length) { choose(filtered[0]); search.current.blur() }
                }}/>
              {query ? <button aria-label="Aramayı temizle" onClick={() => setQuery('')}><X/></button> : <kbd>/</kbd>}
            </label>
            <div className="listing" ref={track}>
              {filtered.map(s => <div key={s.id} className={'row' + (station === s ? ' active' : '')}>
                <button aria-current={s === station || undefined} aria-label={s.name} onClick={() => choose(s)}>
                  <span className="index">{s === station ? <Waveform weight="bold"/> : String(stations.indexOf(s) + 1).padStart(2,'0')}</span>
                  <img className={s.id} alt="" src={s.image}/>
                  <span className="name">{s.name}</span>
                </button>
                <Favorite station={s} favorites={favorites} toggle={toggle}/>
              </div>)}
              {!filtered.length && <div className="empty" role="status">
                {query ? <><MagnifyingGlass/><p>Eşleşen kanal bulunamadı.</p><button onClick={()=>setQuery('')}>Aramayı temizle</button></> :
                  <><Heart/><p>Henüz favori kanalınız yok.</p><button onClick={() => browse('tv')}>Kanallara göz at</button></>}
              </div>}
            </div>
          </div>
        </aside>
      </div>
      <RadioShelf choose={choose} station={station}/>
    </main>
    <footer className="wrap">
      <span>© {new Date().getFullYear()} Kuzey Kıbrıs Smart TV</span>
      <a href={site+'/hakkimizda'}>Hakkımızda</a><a href={site+'/iletisim'}>İletişim</a>
      <a href={site+'/termsofuse'}>Kullanım Koşulları</a><a href={site+'/privacy-policy'}>Gizlilik</a>
    </footer>
    {sharing && <Share station={station} close={() => setSharing(false)}/>}
  </>
}
