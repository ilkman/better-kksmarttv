import { useEffect, useRef, useState } from 'react'
import { ArrowClockwise, ArrowSquareOut, Circle, CircleNotch, CornersIn, CornersOut, Pause, Play, SpeakerHigh, SpeakerSlash, Waveform } from '@phosphor-icons/react'

export function Player({ station, request, onStart, muted, setMuted }) {
  const media = useRef(null)
  const frame = useRef(null)
  const [phase, setPhase] = useState(request ? 'loading' : 'idle')
  const [fullscreen, setFullscreen] = useState(false)
  const [backupFor, setBackupFor] = useState(null)
  const [volume, setVolume] = useState(0.8)
  const direct = Boolean(station.audio) && backupFor !== request
  const playing = phase === 'playing'
  const isAudio = station.isRadio
  const label = isAudio ? 'Dinle' : 'İzle'

  useEffect(() => {
    const changed = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])

  useEffect(() => {
    const el = media.current
    if (!request) return
    let player, stopped = false, timer
    function cleanup() {
      stopped = true
      clearTimeout(timer)
      player?.destroy()
      el.removeAttribute('src')
      el.load()
    }
    function fail() {
      if (stopped) return
      cleanup()
      if (direct) setBackupFor(request)
      else setPhase('error')
    }
    function loading() {
      if (stopped) return
      setPhase('loading')
      clearTimeout(timer)
      timer = setTimeout(fail, direct ? 6500 : 9500)
    }
    function started() {
      if (stopped) return
      clearTimeout(timer)
      setPhase('playing')
    }
    function paused() {
      if (stopped) return
      clearTimeout(timer)
      setPhase('paused')
    }
    async function play() {
      try { await el.play() }
      catch (error) {
        if (stopped || error.name === 'AbortError') return
        if (error.name === 'NotAllowedError') paused()
        else fail()
      }
    }
    async function connect() {
      loading()
      if (direct || el.canPlayType('application/vnd.apple.mpegurl')) {
        el.src = direct ? station.audio : station.stream
        play()
        return
      }
      const {default: Hls} = await import('hls.js/light')
      if (stopped) return
      if (!Hls.isSupported()) return fail()
      player = new Hls({ maxBufferLength: 18, backBufferLength: 12 })
      player.on(Hls.Events.ERROR, (_, info) => { if (info.fatal) fail() })
      player.on(Hls.Events.MANIFEST_PARSED, play)
      player.loadSource(station.stream)
      player.attachMedia(el)
    }
    const handlers = {playing: started, waiting: loading, pause: paused, ended: fail, error: fail}
    for (const [name, handler] of Object.entries(handlers)) el.addEventListener(name, handler)
    connect().catch(fail)
    return () => {
      for (const [name, handler] of Object.entries(handlers)) el.removeEventListener(name, handler)
      if (!stopped) cleanup()
    }
  }, [station, request, direct])

  useEffect(() => { media.current.volume = volume }, [volume, station, direct])
  function toggle() {
    if (playing) media.current.pause()
    else if (phase === 'paused') media.current.play().catch(onStart)
    else onStart()
  }
  async function expand() {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (frame.current.requestFullscreen) return frame.current.requestFullscreen()
    media.current.webkitEnterFullscreen?.()
  }
  const action = playing ? 'Duraklat' : phase === 'paused' ? 'Devam et' : 'Canlı ' + label
  const videoVisible = !isAudio && (playing || phase === 'paused')
  return <div ref={frame} className={'screen ' + phase + (isAudio ? ' audio' : '')}>
    <img className="poster" src={station.poster} alt="" fetchPriority="high"/>
    <video key={station.id + (direct ? '-audio' : '-hls')} ref={media} className={videoVisible ? 'visible' : ''} playsInline muted={muted}
      aria-label={station.name} onClick={toggle} />
    {!videoVisible && !isAudio && <img className="watermark" src={station.image} alt={station.name}/>}
    {phase === 'error' ?
      <div className="failure" role="alert">
        <h2>Yayına bağlanılamadı</h2>
        <p>{station.name} şu anda bu oynatıcıda açılamıyor.</p>
        <div><button onClick={onStart}><ArrowClockwise/>Tekrar dene</button>
          <a target="_blank" rel="noreferrer" href={station.url}>Yayıncıda aç <ArrowSquareOut/></a></div>
      </div> :
      <>
        {phase === 'loading' ? <div className="loading-label" role="status"><CircleNotch/>Bağlanıyor…</div> :
          <button className="center-play" aria-label={action} onClick={toggle}>
            {playing ? <Pause weight="fill"/> : <Play weight="fill"/>}
          </button>}
        {!videoVisible && <div className="caption">
          <div className="overline">{playing ? <><Waveform/>CANLI</> : phase === 'paused' ? 'DURAKLATILDI' : phase === 'loading' ? '' : 'ÖN İZLEME'}</div>
          <h1>{station.name}</h1>
          <p>{station.description}</p>
        </div>}
        <div className="player-controls">
          {videoVisible && <>
            <button aria-label={action} onClick={toggle}>{playing ? <Pause weight="fill"/> : <Play weight="fill"/>}</button>
            <span className="on-air"><Circle weight="fill"/>{playing ? 'CANLI' : 'DURAKLATILDI'}</span>
          </>}
          <div className="volume">
            <button aria-label={muted || !volume ? 'Sesi aç' : 'Sesi kapat'} onClick={()=>{
              if (!volume) setVolume(.8)
              setMuted(!muted && !!volume)
            }}>{muted || !volume ? <SpeakerSlash/> : <SpeakerHigh/>}</button>
            <input type="range" min="0" max="1" step=".05" aria-label="Ses düzeyi" value={muted ? 0 : volume}
              onChange={event => { setVolume(+event.target.value); setMuted(false) }}/>
          </div>
          {!isAudio && (document.fullscreenEnabled || videoVisible && media.current?.webkitEnterFullscreen) &&
            <button onClick={expand} aria-label={fullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}>
              {fullscreen ? <CornersIn/> : <CornersOut/>}
            </button>}
        </div>
      </>}
  </div>
}
