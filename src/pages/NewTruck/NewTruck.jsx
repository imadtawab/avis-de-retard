import { useEffect, useState } from 'react'
import './NewTruck.css'
import axios from 'axios'
import NewClientPopup from '../NewClient/NewClientPopup'

function NewTruck() {
  const [refTruck, setRefTruck]             = useState('')
  const [matricule, setMatricule]           = useState('')
  const [clients, setClients]               = useState([])
  const [selectedClients, setSelectedClients] = useState([])
  const [search, setSearch]                 = useState('')
  const [dropdownOpen, setDropdownOpen]     = useState(false)
  const [success, setSuccess]               = useState(false)
  const [createNewClient, setCreateNewClient] = useState(null)
  const [error, setError]                   = useState('')
  const [newClientData, setNewClientData] = useState(null)

  useEffect(() => {
    if (newClientData) {
      // On ajoute le nouveau client à la liste complète et à la sélection
      setClients(prev => [...prev, newClientData])
      setSelectedClients(prev => [...prev, newClientData])
      setNewClientData(null)
      setCreateNewClient(null)
      setSearch('') // Clear search to reset dropdown state
      
    }
  }, [newClientData])


  /* Clients already selected are excluded from the dropdown list */
  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    !selectedClients.some(s => s._id === c._id)
  )

  const addClient = (client) => {
    // client may be a full object from the DB or a free-text string
    // const entry = typeof client === 'string'
    //   ? { _id: `custom-${client}`, name: client.trim(), emails: [] }
    //   : client
        const entry = () => {
          if (typeof client === 'string') {
            // return { _id: `custom-${client}`, name: client.trim(), emails: [] }
            setCreateNewClient(true)
          } 
          return client
        }
      //     return typeof client === 'string'
      // ? { _id: `custom-${client}`, name: client.trim(), emails: [] }
      // : client
      //   }
      console.log(entry())
    if (!entry().name) return
    // console.log('Adding client:', entry)
    setSelectedClients(prev => [...prev, entry()])
    setSearch('')
  }

  const removeClient = (id) => {
    setSelectedClients(prev => prev.filter(c => c._id !== id))
  }

  const handleKeyDown = (e) => {
    if(search.trim() === '') return
    if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered.length > 0) addClient(filtered[0])
      else if (search.trim()) addClient(search)
  }
    // if (e.key === 'Escape') setDropdownOpen(false)
  }

  const sendForm = () => {
    if (!refTruck.trim()) { setError('La référence du remorque est requise.'); return }
    if (!matricule.trim()) { setError('Le matricule est requis.'); return }
    setError('')

    /*
      On envoie uniquement les IDs des clients (relation par référence).
      Le backend doit résoudre les données clients via leur _id.
    */
    const payload = {
      refTruck:        refTruck.trim(),
      matricule:       matricule.trim(),
      clientIds:       selectedClients.map(c => c._id),
      selectedClients  // inclus pour compatibilité avec le code existant
    }

    axios.post(process.env.REACT_APP_SERVER_DOMAINE+'/api/trucks/new', payload)
      .then(() => {
        setSuccess(true)
        setRefTruck('')
        setMatricule('')
        setSelectedClients([])
        setTimeout(() => setSuccess(false), 3500)
      })
      .catch(err => {
        console.error('Erreur lors de l\'ajout du remorque :', err)
        setError('Une erreur serveur est survenue.')
      })
  }

  useEffect(() => {
    axios.get(process.env.REACT_APP_SERVER_DOMAINE+'/api/clients')
      .then(res => setClients(res.data))
      .catch(err => console.error('Erreur lors du chargement des clients :', err))
  }, [])

  return (
    <>
    {createNewClient && <NewClientPopup clientName={search} setNewClientData={setNewClientData} onClose={() => setCreateNewClient(false)}/>}
    <div className="NewTruck">
      <h1 className="page-title">Ajouter un <em>nouveau remorque</em></h1>

      <div className="panel">
        {success && <div className="toast">✓ Remorque ajouté avec succès</div>}

        <form onSubmit={e => e.preventDefault()}>

          {/* Référence */}
          <div className="field">
            <label htmlFor="refTruck">Référence du remorque</label>
            <input
              type="text"
              id="refTruck"
              placeholder="Ex : CCAS005247"
              value={refTruck}
              onChange={e => setRefTruck(e.target.value.toUpperCase())}
            />
          </div>

          {/* Matricule */}
          <div className="field">
            <label htmlFor="matricule">Matricule du remorque</label>
            <input
              type="text"
              id="matricule"
              placeholder="Ex : R2064BCW"
              value={matricule}
              onChange={e => setMatricule(e.target.value.toUpperCase())}
            />
          </div>

          {/* Clients */}
          <div className="field dropdown-wrapper">
            <label>Clients associés</label>
            <div className="tag-input">
              {selectedClients.map(client => (
                <span key={client._id} className="client-tag">
                  {client.name}
                  <span className="remove" onClick={() => removeClient(client._id)}>×</span>
                </span>
              ))}
              <input
                type="text"
                placeholder="Rechercher ou ajouter..."
                value={search}
                onChange={e => { setSearch(e.target.value.toUpperCase()); setDropdownOpen(true) }}
                onFocus={() => setDropdownOpen(true)}
                onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
              />
            </div>

            {dropdownOpen && (filtered.length > 0 || search.trim()) && (
              <div className="dropdown">
                {filtered.map(client => (
                  <div
                    key={client._id}
                    className="dropdown-item"
                    onMouseDown={() => addClient(client)}
                  >
                    <span className="checkbox-dot" />
                    {client.name}
                  </div>
                ))}
                {search.trim() && !clients.some(c => c.name.toLowerCase() === search.trim().toLowerCase()) && (
                  <div
                    className="dropdown-item dropdown-item--new"
                    onMouseDown={() => addClient(search)}
                  >
                    <span className="checkbox-dot new" />
                    Ajouter &nbsp;<strong>"{search}"</strong>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && <span className="error-msg">{error}</span>}

          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={sendForm}>
              Ajouter le remorque
            </button>
          </div>

        </form>
      </div>
    </div>
    </>
  )
}

export default NewTruck
