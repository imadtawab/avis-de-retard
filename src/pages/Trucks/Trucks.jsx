import { useEffect, useState } from 'react'
import './Trucks.css'
import axios from 'axios'

function Trucks() {
  const [trucks, setTrucks]         = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    axios.get(process.env.REACT_APP_SERVER_DOMAINE+'/api/trucks')
      .then(res => { setTrucks(res.data); setLoading(false) })
      .catch(err => { console.error('Erreur lors du chargement des remorques :', err); setLoading(false) })
  }, [])

  const handleSend = (truck) => {
    /*
      TODO: ouvrir le popup SendEmail pré-rempli avec ce remorque.
      Pour l'instant on redirige vers la page SendEmail via router ou state lifting.
    */
    console.log('Envoi pour le remorque :', truck)
  }

  return (
    <div className="Trucks">
      <h1 className="page-title">Liste des <em>remorques</em></h1>

      {loading ? (
        <p style={{ color: '#a0a0a0', fontSize: '0.88rem' }}>Chargement…</p>
      ) : trucks.length === 0 ? (
        <p style={{ color: '#a0a0a0', fontSize: '0.88rem' }}>Aucun remorque enregistré.</p>
      ) : (
        <div className="grid">
          {trucks.map((truck) => (
            <div key={truck._id} className="truck-card">

              {/* Header */}
              <div className="card-header">
                <div className="card-meta">
                  <span className="card-matricule">{truck.matricule.toUpperCase()}</span>
                  <span className="card-ref">{truck.refTruck.toUpperCase()}</span>
                </div>
                <button
                  type="button"
                  className="send-badge"
                  onClick={() => handleSend(truck)}
                >
                  ✉ Envoyer avis
                </button>
              </div>

              {/* Clients */}
              <p className="clients-label">
                {truck.selectedClients.length} client{truck.selectedClients.length !== 1 ? 's' : ''}
              </p>

              {truck.selectedClients.length === 0 ? (
                <p className="empty-card">Aucun client associé</p>
              ) : (
                <div className="clients-list">
                  {truck.selectedClients.map((client, i) => (
                    <div key={client._id ?? i} className="client-row">
                      <span className="client-dot" />
                      {client.name.toUpperCase()}
                    </div>
                  ))}
                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Trucks

// import { useEffect, useState } from 'react'
// import './Trucks.css'
// import SendEmail_popup from '../SendEmail/SendEmail_popup'
// import axios from 'axios'

// function Trucks() {
//     const [showSendForm, setShowSendForm] = useState(false)
//     const [trucks, setTrucks] = useState([])
//     const [objet, setObjet] = useState('')
//     const [message, setMessage] = useState('')
//   useEffect(() => {
//     axios.get(process.env.REACT_APP_SERVER_DOMAINE+'/api/trucks')
//       .then(res => setTrucks(res.data))
//       .catch(err => console.error('Error fetching trucks:', err))
//   }, [])
//   const sendHandler = (truck) => {
//     console.log(truck)
//     setShowSendForm(truck)

//   }
//   return (
//     <>
//     {/* {showSendForm && <SendEmail_popup objet={objet} setObjet={setObjet} message={message} setMessage={setMessage} setShowSendForm={setShowSendForm}/>} */}
//     <div className='Trucks'>
//         <h1>La liste des remorque</h1>
//         <div className="main-content">
//             {trucks.map((truck, index) => (
//             <div key={index} className="box">
//                 <h3>{truck.matricule} | {truck.refTruck} <span onClick={() => sendHandler(truck)}>send</span></h3>
//                 <p>Les clients</p>
//                 <div className="clients-list">
//                     {truck.selectedClients.map((client, clientIndex) => (
//                         <span key={clientIndex}>{client.name}</span>
//                     ))}
//                 </div>
//             </div>
//             ))}
//         </div>
//     </div>
//     </>
//   )
// }

// export default Trucks