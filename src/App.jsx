import { useState } from "react";
import Form from "./components/Form.jsx"
import Header from "./components/Header.jsx"



function App() {
  
  const [contacts,setContacts]=useState([]);
  return (
    <>
     <div className="min-h-screen bg-slate-100">
      <div className="max-w-250 min-h-screen mx-auto p-2.5">
      <Header/>
      <Form setContacts={setContacts}/>
     
      </div>

     </div>
    </>
  )
}

export default App
