import { useState } from "react";
import { Toaster } from "sonner";
import Form from "./components/Form.jsx"
import Header from "./components/Header.jsx"
import ContactList from "./components/ContactList.jsx";



function App() {
  
  const [contacts,setContacts]=useState([]);
  return (
    <>
    <div className="min-h-screen bg-slate-100">
     <Toaster />
      <div className="max-w-250 min-h-screen mx-auto p-2.5">
      <Header/>
      <Form setContacts={setContacts}/>
      <ContactList contacts={contacts} setContacts={setContacts}/>
      </div>

     </div>
    </>
  )
}

export default App
