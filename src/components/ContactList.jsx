import { useState } from "react";
import { toast } from "sonner";

function ContactList({ contacts, setContacts }) {
  // Search input state (filters by name/last name/email)
  const [searchTerm, setSearchTerm] = useState("");
  // Which contact is currently being edited
  const [editingId, setEditingId] = useState(null);
  // Draft values for the edit form
  const [editDraft, setEditDraft] = useState({
    name: "",
    lastName: "",
    email: "",
    phone: ""
  });
  // Validation errors for edit form
  const [editErrors, setEditErrors] = useState({});
  // Selected contacts for bulk delete
  const [selectedIds, setSelectedIds] = useState([]);
  // Reusable confirm modal state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null
  });

  // ---------------- Confirm Modal ----------------
  const openConfirm = ({ title, message, onConfirm }) => {
    setConfirmState({ open: true, title, message, onConfirm });
  };

  const closeConfirm = () => {
    setConfirmState({ open: false, title: "", message: "", onConfirm: null });
  };

  // ---------------- Edit ----------------
  const startEdit = (contact) => {
    setEditingId(contact.id);
    setEditDraft({ ...contact });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft({ name: "", lastName: "", email: "", phone: "" });
    setEditErrors({});
  };

  const validateContact = (data) => {
    const errors = {};
    if (!data.name.trim()) errors.name = "Name is required";
    if (!data.lastName.trim()) errors.lastName = "Last name is required";
    if (!data.email.trim()) errors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = "Email is invalid";
    if (!data.phone.trim()) errors.phone = "Phone is required";
    else if (!/^\d{7,15}$/.test(data.phone)) errors.phone = "Phone must be 7 to 15 digits";
    return errors;
  };

  const saveEdit = (id) => {
    const errors = validateContact(editDraft);
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      toast.error("Please fix the form errors");
      return;
    }
    setEditErrors({});
    openConfirm({
      title: "Confirm Edit",
      message: "Do you want to save changes for this contact?",
      onConfirm: () => {
        setContacts((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...editDraft } : c))
        );
        toast.success("Contact updated successfully");
        cancelEdit();
      }
    });
  };

  // ---------------- Delete ----------------
  const deleteOne = (id) => {
    openConfirm({
      title: "Confirm Delete",
      message: "Are you sure you want to delete this contact?",
      onConfirm: () => {
        setContacts((prev) => prev.filter((c) => c.id !== id));
        setSelectedIds((prev) => prev.filter((x) => x !== id));
        if (editingId === id) cancelEdit();
        toast.success("Contact deleted");
      }
    });
  };

  // ---------------- Select ----------------
  const toggleSelected = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (filteredContacts.length === 0) {
      toast.info("No contacts available");
      return;
    }
    const filteredIds = filteredContacts.map((c) => c.id);
    const allSelected = filteredIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }
    setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  };

  // ---------------- Bulk Delete ----------------
  const deleteSelected = () => {
    if (selectedIds.length === 0) {
      toast.info("No contacts selected");
      return;
    }
    openConfirm({
      title: "Confirm Group Delete",
      message: `Delete ${selectedIds.length} selected contacts?`,
      onConfirm: () => {
        setContacts((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
        if (editingId && selectedIds.includes(editingId)) cancelEdit();
        setSelectedIds([]);
        toast.success(`${selectedIds.length} contacts deleted`);
      }
    });
  };

  // ---------------- Search ----------------
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredContacts = contacts.filter((contact) => {
    if (normalizedSearch.length === 0) return true;
    const fullName = `${contact.name} ${contact.lastName}`.toLowerCase();
    return fullName.includes(normalizedSearch) || contact.email.toLowerCase().includes(normalizedSearch);
  });

  if (contacts.length === 0) return <div className="mt-4 text-slate-500">No contacts yet.</div>;

  return (
    <div className="mt-4">
      {/* Confirm modal */}
      {confirmState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeConfirm} />
          <div className="relative z-10 w-full max-w-sm rounded bg-white p-4 shadow-lg">
            <div className="mb-2 text-lg font-semibold">{confirmState.title}</div>
            <div className="mb-4 text-slate-600">{confirmState.message}</div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={closeConfirm} className="rounded bg-slate-200 px-3 py-1">Cancel</button>
              <button type="button" onClick={() => { const action = confirmState.onConfirm; closeConfirm(); if (action) action(); }} className="rounded bg-emerald-600 px-3 py-1 text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Search input */}
      <div className="mb-3">
        <input
          type="text"
          placeholder="Search by name, last name, or email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>

      {/* Bulk actions */}
      <div className="mb-3 flex items-center gap-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={filteredContacts.length > 0 && filteredContacts.every(c => selectedIds.includes(c.id))}
            onChange={toggleSelectAll}
          />
          Select All
        </label>
        <button
          type="button"
          onClick={deleteSelected}
          disabled={selectedIds.length === 0}
          className="rounded bg-red-500 px-3 py-1 text-white disabled:opacity-50"
        >
          Delete Selected
        </button>
      </div>

      {/* Contact list */}
      {filteredContacts.length === 0 ? (
        <div className="text-slate-500">No results found.</div>
      ) : (
        <div className="space-y-3">
          {filteredContacts.map((contact) => {
            const isEditing = editingId === contact.id;
            return (
              <div key={contact.id} className={`rounded border p-3 transition ${isEditing ? "border-amber-300 bg-amber-50/60 shadow-sm" : "border-slate-200 bg-white"}`}>
                <div className="mb-2 flex items-center gap-2">
                  <input type="checkbox" checked={selectedIds.includes(contact.id)} onChange={() => toggleSelected(contact.id)} />
                  {isEditing && <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-900">Editing</span>}
                  <strong>{contact.name} {contact.lastName}</strong>
                </div>

                {isEditing ? (
                  <div className="grid gap-2">
                    <div className="text-sm font-medium text-amber-900">You are editing this contact</div>
                    <input type="text" placeholder="Name" value={editDraft.name} onChange={(e) => setEditDraft(d => ({ ...d, name: e.target.value }))} />
                    {editErrors.name && <span className="text-sm text-red-600">{editErrors.name}</span>}
                    <input type="text" placeholder="Last Name" value={editDraft.lastName} onChange={(e) => setEditDraft(d => ({ ...d, lastName: e.target.value }))} />
                    {editErrors.lastName && <span className="text-sm text-red-600">{editErrors.lastName}</span>}
                    <input type="email" placeholder="Email" value={editDraft.email} onChange={(e) => setEditDraft(d => ({ ...d, email: e.target.value }))} />
                    {editErrors.email && <span className="text-sm text-red-600">{editErrors.email}</span>}
                    <input type="text" placeholder="Phone" value={editDraft.phone} onChange={(e) => setEditDraft(d => ({ ...d, phone: e.target.value }))} />
                    {editErrors.phone && <span className="text-sm text-red-600">{editErrors.phone}</span>}
                    <div className="flex gap-2">
                      <button type="button" onClick={() => saveEdit(contact.id)} className="rounded bg-emerald-500 px-3 py-1 text-white">Save</button>
                      <button type="button" onClick={cancelEdit} className="rounded bg-slate-200 px-3 py-1">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-2 text-slate-700 sm:grid-cols-2 sm:gap-4">
                    <div>
                      <div className="mb-0.5 text-xs uppercase tracking-wide text-slate-400">Email</div>
                      <div className="text-sm">{contact.email}</div>
                    </div>
                    <div>
                      <div className="mb-0.5 text-xs uppercase tracking-wide text-slate-400">Mobile</div>
                      <div className="text-sm">{contact.phone}</div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => startEdit(contact)} className="rounded bg-blue-500 px-3 py-1 text-white">Edit</button>
                      <button type="button" onClick={() => deleteOne(contact.id)} className="rounded bg-red-500 px-3 py-1 text-white">Delete</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ContactList;
