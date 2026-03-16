import { useState, useRef, useEffect } from 'react'
import './SendEmail.css'
import axios from 'axios'

function SendEmail() {
  const [objet, setObjet]                           = useState('')
  const [message, setMessage]                       = useState('')
  const [files, setFiles]                           = useState([])
  const [trucks, setTrucks]                         = useState([])
  const [selectedTrucks, setSelectedTrucks]         = useState([])
  const [truckSearch, setTruckSearch]               = useState('')
  const [dropdownOpen, setDropdownOpen]             = useState(false)
  const [error, setError]                           = useState('')

  // Progress
  const [sending, setSending]     = useState(false)
  const [progress, setProgress]   = useState({
    doneTrucks: [], doneClients: [], skippedClients: [],
    currentTruck: null, currentClient: null, finished: false, errorMsg: ''
  })
  const logRef = useRef()
  const fileInputRef = useRef()

  useEffect(() => {
    axios.get(process.env.REACT_APP_SERVER_DOMAINE+'/api/trucks')
      .then(res => setTrucks(res.data))
      .catch(err => console.error(err))
  }, [])

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [progress.doneClients, progress.currentClient])

  const filteredTrucks = trucks.filter(t =>
    (t.matricule.toLowerCase().includes(truckSearch.toLowerCase()) ||
     t.refTruck.toLowerCase().includes(truckSearch.toLowerCase())) &&
    !selectedTrucks.some(s => s._id === t._id)
  )

  const addTruck    = (t) => { setSelectedTrucks(p => [...p, t]); setTruckSearch(''); setDropdownOpen(false) }
  const removeTruck = (id) => setSelectedTrucks(p => p.filter(t => t._id !== id))
  const handleFiles = (e)  => setFiles(p => [...p, ...Array.from(e.target.files)])
  const removeFile  = (n)  => setFiles(p => p.filter(f => f.name !== n))
  const handleDrop  = (e)  => { e.preventDefault(); setFiles(p => [...p, ...Array.from(e.dataTransfer.files)]) }

  const totalClients = [
    ...new Map(
      selectedTrucks.flatMap(t => t.selectedClients).map(c => [c._id ?? c.name, c])
    ).values()
  ]
  // Positions totales pour le log et le cercle
const totalPositions = selectedTrucks.flatMap(t => t.selectedClients)
const totalPositionsCount = totalPositions.length

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!objet.trim())               { setError("L'objet est requis.");              return }
    if (!message.trim())             { setError('Le message est requis.');           return }
    if (selectedTrucks.length === 0) { setError('Sélectionnez au moins un remorque.'); return }
    setError('')

    setSending(true)
    setProgress({ doneTrucks: [], doneClients: [], skippedClients: [], currentTruck: null, currentClient: null, finished: false, errorMsg: '' })

    // Build FormData for files + JSON
    const form = new FormData()
    form.append('trucks',  JSON.stringify(selectedTrucks))
    form.append('objet',   objet.trim())
    form.append('message', message.trim())
    files.forEach(f => form.append('attachments', f))

    try {
      const response = await fetch(process.env.REACT_APP_SERVER_DOMAINE+'/api/send-email', {
        method: 'POST',
        body: form
      })

      const reader  = response.body.getReader()
      const decoder = new TextDecoder()
      let   buffer  = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() // keep incomplete line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const event = JSON.parse(line.slice(6))
          handleEvent(event)
        }
      }
    } catch (err) {
      setProgress(p => ({ ...p, errorMsg: err.message, finished: true }))
    }
  }

  const handleEvent = (event) => {
    switch (event.type) {
      case 'truck_start':
        setProgress(p => ({ ...p, currentTruck: event.truck, currentClient: null }))
        break
      case 'client_sending':
        setProgress(p => ({ ...p, currentClient: event.client }))
        break
case 'client_done':
  setProgress(p => ({
    ...p,
    doneClients: [...p.doneClients, { name: event.client, emails: event.emails, matricule: event.matricule }],
    currentClient: null
  }))
  break
    case 'client_skip':
      setProgress(p => ({
        ...p,
        skippedClients: [...p.skippedClients, { name: event.client, matricule: event.matricule }],
        currentClient: null
      }))
      break
      case 'truck_done':
        setProgress(p => ({
          ...p,
          doneTrucks: [...p.doneTrucks, event.truck],
          currentTruck: null
        }))
        break
      case 'finished':
        setProgress(p => ({ ...p, finished: true, currentTruck: null, currentClient: null }))
        break
      case 'error':
        setProgress(p => ({ ...p, errorMsg: event.message, finished: true }))
        break
    }
  }

  const handleReset = () => {
    setSending(false)
    setProgress({ doneTrucks: [], doneClients: [], skippedClients: [], currentTruck: null, currentClient: null, finished: false, errorMsg: '' })
    setObjet(''); setMessage(''); setFiles([]); setSelectedTrucks([])
  }

  const totalTrucksCount  = selectedTrucks.length
  const totalClientsCount = totalClients.length
  const doneTrucksCount   = progress.doneTrucks.length
  const doneClientsCount  = progress.doneClients.length
  const R = 48, CIRC = 2 * Math.PI * R
  const truckPct  = totalTrucksCount  ? doneTrucksCount  / totalTrucksCount  : 0
  const clientPct = totalPositionsCount ? doneClientsCount / totalPositionsCount : 0

  return (
    <div className="SendEmail">
      <div className="page-header">
        <h1 className="page-title">Avis d'<em>arrivée</em></h1>
        <p className="page-meta">
          Notification système — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>

        {/* ── LEFT ── */}
        <div className="col-left">
          <div className="field">
            <label htmlFor="objet">Objet</label>
            <input type="text" id="objet" placeholder="Ex : Avis d'arrivée — Semaine 12"
              value={objet} onChange={e => setObjet(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="message">Message</label>
            <textarea id="message" placeholder="Rédigez votre message ici…"
              value={message} onChange={e => setMessage(e.target.value)} />
          </div>
          <div className="field">
            <label>Pièces jointes</label>
            <div className="drop-zone" onDragOver={e => e.preventDefault()} onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}>
              <span className="drop-icon">⊕</span>
              <span className="drop-text">Glisser des fichiers ou <u>parcourir</u></span>
              <input ref={fileInputRef} type="file" multiple onChange={handleFiles} style={{ display: 'none' }} />
            </div>
            {files.length > 0 && (
              <div className="files-list">
                {files.map(f => (
                  <div className="file-item" key={f.name}>
                    <span className="file-icon">▣</span>
                    <span className="file-name">{f.name}</span>
                    <span className="file-size">{(f.size / 1024).toFixed(1)} Ko</span>
                    <button type="button" className="file-remove" onClick={() => removeFile(f.name)}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="col-right">
          <div className="field dropdown-wrapper">
            <label>Remorques concernées</label>
            <div className="tag-input">
              {selectedTrucks.map(t => (
                <span key={t._id} className="tag" onClick={() => removeTruck(t._id)}>{t.matricule} ×</span>
              ))}
              <input type="text" placeholder="Rechercher…" value={truckSearch} autoComplete="off"
                onChange={e => { setTruckSearch(e.target.value); setDropdownOpen(true) }}
                onFocus={() => setDropdownOpen(true)}
                onBlur={() => setTimeout(() => setDropdownOpen(false), 150)} />
            </div>
            {dropdownOpen && filteredTrucks.length > 0 && (
              <div className="dropdown">
                {filteredTrucks.map(t => (
                  <div key={t._id} className="dropdown-item" onMouseDown={() => addTruck(t)}>
                    <span className="dot" />
                    <span className="truck-mat">{t.matricule}</span>
                    <span className="truck-ref">{t.refTruck}</span>
                    <span className="truck-count">{t.selectedClients.length} client{t.selectedClients.length !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="field">
            <label>Destinataires {totalClients.length > 0 && <span className="badge">{totalClients.length}</span>}</label>
            <div className="clients-recap">
              {totalClients.length === 0
                ? <div className="empty-state">Aucune remorque sélectionnée</div>
                : totalClients.map((c, i) => (
                  <div key={c._id ?? i} className="client-row">
                    <span className="client-dot" />{c.name}
                  </div>
                ))}
            </div>
          </div>

          {error && <span className="form-error">{error}</span>}

          <button type="submit" className="send-btn" disabled={sending}>
            Envoyer les avis
          </button>
        </div>
      </form>

      {/* ══════════════════ PROGRESS OVERLAY ══════════════════ */}
      {sending && (
        <div className="progress-overlay">
          <div className="progress-panel">

            <div className={`progress-title ${progress.finished ? (progress.errorMsg ? 'errored' : 'done') : ''}`}>
              {progress.finished
                ? (progress.errorMsg ? `✕ Erreur : ${progress.errorMsg}` : '✓ Envoi terminé')
                : 'Envoi en cours…'}
            </div>

            {/* Circles */}
            <div className="progress-circles">
              <div className="circle-wrap">
                <svg viewBox="0 0 112 112" className="circle-svg">
                  <circle cx="56" cy="56" r={R} className="circle-bg" />
                  <circle cx="56" cy="56" r={R}
                    className={`circle-fill trucks ${progress.finished && !progress.errorMsg ? 'finished' : ''}`}
                    strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - truckPct)} />
                </svg>
                <div className="circle-inner">
                  <span className="circle-num">{doneTrucksCount}<span className="circle-total">/{totalTrucksCount}</span></span>
                  <span className="circle-sub">remorques</span>
                </div>
              </div>

              <div className="circle-wrap">
                <svg viewBox="0 0 112 112" className="circle-svg">
                  <circle cx="56" cy="56" r={R} className="circle-bg" />
                  <circle cx="56" cy="56" r={R}
                    className={`circle-fill clients ${progress.finished && !progress.errorMsg ? 'finished' : ''}`}
                    strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - clientPct)} />
                </svg>
                <div className="circle-inner">
                  <span className="circle-num">{doneClientsCount}<span className="circle-total">/{totalPositionsCount}</span></span>
                  <span className="circle-sub">clients</span>
                </div>
              </div>
            </div>

            {/* Live log */}
            <div className="progress-log" ref={logRef}>
              {progress.doneTrucks.map((t, i) => (
  <div key={i} className="log-section">
    <div className="log-truck-header done">
      <span className="log-check">✓</span>
      <span className="log-mat">{t.matricule}</span>
      <span className="log-ref">{t.refTruck}</span>
    </div>
    <div className="log-clients">
      {/* filtre par matricule — plus de doublons */}
        {progress.doneClients
          .filter(c => c.matricule === t.matricule)
          .map((c, j) => (
            <div key={j} className="log-client done">
              <span className="log-client-dot" />
              <span className="log-client-name">{c.name}</span>
              <span className="log-client-email">{c.emails.join(', ')}</span>
            </div>
          ))}
        {progress.skippedClients
          .filter(c => c.matricule === t.matricule)
          .map((c, j) => (
            <div key={`skip-${j}`} className="log-client skipped">
              <span className="log-client-dot skip" />
              <span className="log-client-name">{c.name}</span>
              <span className="log-client-email">aucun email</span>
            </div>
          ))}
      </div>
    </div>
  ))}

              {/* Current truck in progress */}
              {progress.currentTruck && (
                <div className="log-section">
                  <div className="log-truck-header active">
                    <span className="log-spinner" />
                    <span className="log-mat">{progress.currentTruck.matricule}</span>
                    <span className="log-ref">{progress.currentTruck.refTruck}</span>
                  </div>
                  {progress.currentClient && (
                    <div className="log-clients">
                      <div className="log-client sending">
                        <span className="log-spinner-sm" />
                        <span className="log-client-name">{progress.currentClient}</span>
                        <span className="log-client-email">envoi…</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {progress.finished && (
              <button className="progress-close" onClick={handleReset}>
                Nouvel envoi
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SendEmail
