import { useState } from 'react'
import './NewClient.css'
import axios from 'axios'

// Validation regex for email addresses
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function NewClient({ clientName, setNewClientData }) {
  const [name, setName]       = useState(clientName || '')
  const [emails, setEmails]   = useState([])
  const [inputVal, setInputVal] = useState('')
  const [success, setSuccess]  = useState(false)
  const [error, setError]      = useState('')

  /* Add an email tag on Enter or comma */
  const handleEmailKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && inputVal.trim()) {
      e.preventDefault()
      const val = inputVal.trim().replace(/,$/, '')
      if (!EMAIL_REGEX.test(val)) {
        setError('Adresse email invalide.')
        return
      }
      if (emails.includes(val)) {
        setError('Email déjà ajouté.')
        return
      }
      setEmails(prev => [...prev, val])
      setInputVal('')
      setError('')
    }
  }

  const removeEmail = (idx) => {
    setEmails(prev => prev.filter((_, i) => i !== idx))
  }

  const sendForm = () => {
    if (!name.trim()) { setError('Le nom du client est requis.'); return }
    if (emails.length === 0) { setError('Ajoutez au moins un email.'); return }
    setError('')

    axios.post(process.env.REACT_APP_SERVER_DOMAINE+'/api/clients/new', { name: name.trim(), emails })
      .then((res) => {
        setSuccess(true)
        setName('')
        setEmails([])
        setTimeout(() => {
          setSuccess(false)
          clientName && setNewClientData(res.data)
        }, 1500)
      })
      .catch(err => {
        console.error('Erreur lors de l\'ajout du client :', err)
        setError('Une erreur serveur est survenue.')
      })
  }

  return (
    <div className="NewClient">
      <h1 className="page-title">Ajouter un <em>nouveau client</em></h1>

      <div className="panel">
        {success && (
          <div className="toast">✓ Client ajouté avec succès</div>
        )}

        <form onSubmit={e => e.preventDefault()}>

          {/* Nom */}
          <div className="field">
            <label htmlFor="clientName">Nom du client</label>
            <input
              type="text"
              id="clientName"
              placeholder="Ex : Transport Martin"
              value={name}
              onChange={e => setName(e.target.value.toUpperCase())}
            />
          </div>

          {/* Emails */}
          <div className="field">
            <label>Emails du client</label>
            <div className="tag-input">
              {emails.map((email, i) => (
                <span key={i} className="email-tag">
                  {email}
                  <span className="remove" onClick={() => removeEmail(i)}>×</span>
                </span>
              ))}
              <input
                type="text"
                placeholder="email@exemple.com puis Entrée"
                value={inputVal}
                onChange={e => { setInputVal(e.target.value); setError('') }}
                onKeyDown={handleEmailKeyDown}
              />
            </div>
            <span className="hint">Appuyez sur Entrée ou virgule pour ajouter un email</span>
          </div>

          {/* Error */}
          {error && <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>{error}</span>}

          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={sendForm}>
              Ajouter le client
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default NewClient