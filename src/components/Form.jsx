import { useState } from "react";
import { toast } from "sonner";

import { v4 as uuidv4 } from 'uuid';

function Form({setContacts}) {
    const [contact,setContact]=useState({
        name:"",
        lastName:"",
        email:"",
        phone:""
    });
    const [error,setError]=useState({});

    const validationContact=(data)=>{
        const error={};
        if(!data.name.trim()) error.name="Name is required";
        if(!data.lastName.trim()) error.lastName="Last Name is required";
       
         if(!data.email.trim()) {
            error.email="Email is required";
         } else if(!/\S+@\S+\.\S+/.test(data.email)){
            error.email="Email is invalid";
         }
        if(!data.phone.trim()) {
            error.phone="Phone is required";
        } else if(!/^\d{7,15}$/.test(data.phone)){
            error.phone="Phone is invalid";
        }
        return error;
    }
    const changeHandler=(e)=>{
        const name=e.target.name;
        const value=e.target.value;
        setContact((contact)=>({...contact,[name]:value}));
    }
    const addHandler=(e)=>{
        e.preventDefault();
        const errors=validationContact(contact);
        if(Object.keys(errors).length) {
            setError(errors);
            return;
        }
    const contactWithId={
        ...contact,
        id:uuidv4()
    };
    setContacts((contacts)=>[...contacts,contactWithId]);
    console.log(contactWithId);
    toast.success("Contact added");
    
    setContact({
        name:"",
        lastName:"",
        email:"",
        phone:""
    });
    setError({});

    }

  return <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
  <div className="mb-3 text-lg font-semibold text-slate-700">
    Add New Contact
  </div>
    <form onSubmit={addHandler} className="grid gap-4"> 
    <div className="grid gap-3">
        <input type="text"  value={contact.name}  onChange={changeHandler} placeholder="Name" name="name" className={`rounded border border-slate-200 px-3 py-2 outline-none transition focus:ring-1 ${
            error.name ? "border-red-400 focus:ring-red-300" : "border-slate-200 focus:ring-slate-300"
        }`} />
        {error.name && (
            <span className="text-sm text-red-600">{error.name}</span>
          )}
        <input type="text"   value={contact.lastName} onChange={changeHandler} placeholder="lastName" name="lastName" className={`rounded border border-slate-200 px-3 py-2 outline-none transition focus:ring-1 ${
            error.lastName ? "border-red-400 focus:ring-red-300" : "border-slate-200 focus:ring-slate-300"
        }`}/>
        {error.lastName && (
            <span className="text-sm text-red-600">{error.lastName}</span>
          )}
        <input type="email"   value={contact.email} onChange={changeHandler} placeholder="Email" name="email" className="rounded border border-slate-200 px-3 py-2 outline-none transition focus:ring-1"/>
        <input type="tel"    value={contact.phone} onChange={changeHandler} placeholder="Phone" name="phone" className="rounded border border-slate-200 px-3 py-2 outline-none transition focus:ring-1"/>
        <button type="submit" className="rounded bg-blue-500 text-white px-2 py-3 mt-3 hover:bg-blue-600 transition-all" >Add Contact</button>
    </div>
    </form>
 
  </div>;
}

export default Form;
