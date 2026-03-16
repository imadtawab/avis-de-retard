import "./NewClientPopup.css"
import NewClient from './NewClient'

export default function NewClientPopup({ clientName, setNewClientData, onClose }) {
  return (
    <div className='NewClientPopup' onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="popup-inner">
        <button className="popup-close-btn" onClick={onClose}>×</button>
        <NewClient clientName={clientName} setNewClientData={setNewClientData} />
      </div>
    </div>
  )
}