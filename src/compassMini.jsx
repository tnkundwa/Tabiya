// import { Fab, Webchat } from '@botpress/webchat'
// import { useState } from 'react'

// function Ai() {
//   const [isWebchatOpen, setIsWebchatOpen] = useState(false)
//   const toggleWebchat = () => {
//     setIsWebchatOpen((prevState) => !prevState)
//   }
//   return (
//     <>
//       <Webchat
//         clientId="ae0eb382-9cf0-496c-83b6-ea617541665f" // Your client ID here
//         style={{
//           width: '400px',
//           height: '600px',
//           display: isWebchatOpen ? 'flex' : 'none',
//           position: 'fixed',
//           bottom: '90px',
//           right: '20px',
//         }}
//       />
//       <Fab
//         onClick={() => toggleWebchat()}
//         style={{
//           position: 'fixed',
//           bottom: '20px',
//           right: '20px',
//           width: '64px',
//           height: '64px'
//         }}
//       />
//     </>
//   )
// }

// export default Ai