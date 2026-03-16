import axios from 'axios'
import './SendEmail_popup.css'

function SendEmail_popup({ setShowSendForm , objet, setObjet, message, setMessage }) {
  console.log(setShowSendForm)
  
  const sendEmail = () => {
        axios.post(process.env.REACT_APP_SERVER_DOMAINE+'/api/send-email', { truck:setShowSendForm, objet, message })
          .then(res => {
            console.log('Email sent:', res.data)
          })
          .catch(err => {
            console.error('Error sending email:', err)
          })
        }
  return (
        <div className="SendEmail_popup">
      <h1>LES AVIS DE RETARD</h1>
      <span onClick={() => setShowSendForm(false)}>close</span>
      <article className="send-form">
        <form action="">
          <div className="input-box">
            <label htmlFor="objet">Objet</label>
            <input type="text" id="objet" placeholder="Objet" value={objet} onChange={(e) => setObjet(e.target.value)}/>
          </div>
          <div className="input-box">
            <label htmlFor="message">Message</label>
            <textarea id="message" placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)}></textarea>
          </div>
          <button onClick={sendEmail} type="button">Envoyer</button>
        </form>
      </article>
    </div>
  )
}

export default SendEmail_popup