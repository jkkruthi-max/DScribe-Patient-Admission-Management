import React, { useEffect, useMemo, useState } from "react";
import { Activity, Search, Plus, Users, BedDouble, CheckCircle2, Pencil, Trash2, LogOut, X, Stethoscope, CalendarDays } from "lucide-react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
const OPTIONS = {
  gender: ["Male", "Female", "Other"],
  ward: ["General Ward", "ICU", "Private Ward", "Emergency"],
  department: ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"],
  doctor: ["Dr. Ananya Rao", "Dr. Rahul Sharma", "Dr. Priya Nair", "Dr. Arjun Kumar"]
};
const emptyForm = () => ({ name:"", age:"", gender:"", ward:"", department:"", doctor:"", admission_date:new Date().toISOString().slice(0,10), status:"Admitted" });

async function request(path, options={}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type":"application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.detail;
    const message = Array.isArray(detail) ? detail.map(e => e.msg).join(" ") : (detail || "Something went wrong.");
    throw new Error(message);
  }
  return data;
}

export default function App() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ward:"", department:"", doctor:""});
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadPatients() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search, ...filters });
      setPatients(await request(`/api/patients?${params.toString()}`));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadPatients(); }, [search, filters.ward, filters.department, filters.doctor]);
  const stats = useMemo(() => ({
    total: patients.length,
    admitted: patients.filter(p => p.status === "Admitted").length,
    discharged: patients.filter(p => p.status === "Discharged").length
  }), [patients]);

  function openAdd() { setEditing(null); setForm(emptyForm()); setError(""); setModal(true); }
  function openEdit(p) { setEditing(p.id); setForm({...p, age:String(p.age)}); setError(""); setModal(true); }
  function updateField(key, value) { setForm(prev => ({...prev, [key]:value})); }

  function validate() {
    if (!form.name.trim()) return "Patient name is required.";
    if (!/^[A-Za-z ]+$/.test(form.name.trim())) return "Name must contain letters and spaces only.";
    if (form.age === "" || !Number.isInteger(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 120) return "Age must be a number between 0 and 120.";
    for (const key of ["gender","ward","department","doctor"]) if (!form[key]) return `Please select ${key}.`;
    if (!form.admission_date) return "Admission date is required.";
    if (form.admission_date > new Date().toISOString().slice(0,10)) return "Admission date cannot be in the future.";
    return "";
  }

  async function savePatient(e) {
    e.preventDefault();
    const validation = validate();
    if (validation) { setError(validation); return; }
    setError("");
    const payload = {...form, name:form.name.trim(), age:Number(form.age)};
    try {
      await request(editing ? `/api/patients/${editing}` : "/api/patients", {
        method: editing ? "PUT" : "POST", body:JSON.stringify(payload)
      });
      setModal(false); setToast(editing ? "Patient details updated." : "Patient added successfully.");
      await loadPatients();
    } catch (e) { setError(e.message); }
  }

  async function discharge(p) {
    if (p.status === "Discharged") return;
    try { await request(`/api/patients/${p.id}/discharge`, {method:"PATCH"}); setToast(`${p.name} marked as discharged.`); await loadPatients(); }
    catch(e) { setError(e.message); }
  }
  async function removePatient(p) {
    if (!window.confirm(`Delete ${p.name}'s record? This action cannot be undone.`)) return;
    try { await request(`/api/patients/${p.id}`, {method:"DELETE"}); setToast("Patient record deleted."); await loadPatients(); }
    catch(e) { setError(e.message); }
  }
  useEffect(() => { if (!toast) return; const t=setTimeout(()=>setToast(""), 2800); return ()=>clearTimeout(t); }, [toast]);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>CareDesk</strong><span>HOSPITAL ADMIN</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <div className="nav-item active"><Users size={18}/> Patient Admissions</div>
      <div className="sidebar-bottom"><div className="support-icon"><Stethoscope size={18}/></div><div><b>Care starts here.</b><span>Patient records made simple.</span></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="mobile-brand"><Activity size={20}/> CareDesk</div><div className="topbar-right"><span className="live-dot"></span><span>Management Portal</span><div className="avatar">A</div></div></header>
      <section className="content">
        <div className="page-heading"><div><div className="eyebrow">OVERVIEW / PATIENTS</div><h1>Patient admissions</h1><p>Manage patient records, ward assignments and admission status.</p></div><button className="primary-btn" onClick={openAdd}><Plus size={18}/> Add patient</button></div>

        <div className="stats-grid">
          <Stat icon={<Users/>} label="Total patients" value={stats.total} tone="blue"/>
          <Stat icon={<BedDouble/>} label="Currently admitted" value={stats.admitted} tone="green"/>
          <Stat icon={<CheckCircle2/>} label="Discharged" value={stats.discharged} tone="purple"/>
        </div>

        <section className="panel">
          <div className="panel-head"><div><h2>All patients</h2><p>Search and filter your patient directory.</p></div><span className="count-pill">{patients.length} records</span></div>
          <div className="toolbar">
            <div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by patient name..."/></div>
            <div className="filters">
              <select aria-label="Filter by ward" value={filters.ward} onChange={e=>setFilters(f=>({...f,ward:e.target.value}))}><option value="">All wards</option>{OPTIONS.ward.map(x=><option key={x}>{x}</option>)}</select>
              <select aria-label="Filter by department" value={filters.department} onChange={e=>setFilters(f=>({...f,department:e.target.value}))}><option value="">All departments</option>{OPTIONS.department.map(x=><option key={x}>{x}</option>)}</select>
              <select aria-label="Filter by doctor" value={filters.doctor} onChange={e=>setFilters(f=>({...f,doctor:e.target.value}))}><option value="">All doctors</option>{OPTIONS.doctor.map(x=><option key={x}>{x}</option>)}</select>
            </div>
          </div>

          <div className="table-wrap">
            <table><thead><tr><th>PATIENT</th><th>AGE / GENDER</th><th>WARD</th><th>DEPARTMENT</th><th>DOCTOR</th><th>ADMISSION DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="8" className="empty">Loading patient records...</td></tr> :
                patients.length === 0 ? <tr><td colSpan="8" className="empty"><div className="empty-icon"><Users/></div><b>No patients found</b><span>Try changing your search or add a new patient.</span></td></tr> :
                patients.map(p=><tr key={p.id}>
                  <td><div className="patient-cell"><div className="patient-avatar">{p.name.split(" ").map(n=>n[0]).slice(0,2).join("").toUpperCase()}</div><div><b>{p.name}</b><small>ID: PT-{String(p.id).padStart(4,"0")}</small></div></div></td>
                  <td>{p.age} yrs <span className="muted">/ {p.gender}</span></td><td>{p.ward}</td><td>{p.department}</td><td>{p.doctor}</td><td>{p.admission_date}</td>
                  <td><span className={`status ${p.status.toLowerCase()}`}><i></i>{p.status}</span></td>
                  <td><div className="actions"><button title="Edit patient" onClick={()=>openEdit(p)}><Pencil size={16}/></button><button title="Mark discharged" disabled={p.status==="Discharged"} onClick={()=>discharge(p)}><LogOut size={16}/></button><button title="Delete patient" className="danger" onClick={()=>removePatient(p)}><Trash2 size={16}/></button></div></td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>Showing {patients.length} patient record{patients.length===1?"":"s"}</span><span><span className="live-dot"></span> Data synced with database</span></div>
        </section>
        <footer>© 2026 CareDesk · Patient Admission Management</footer>
      </section>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false);}}>
      <section className="modal">
        <div className="modal-head"><div><div className="eyebrow">{editing ? "UPDATE RECORD" : "NEW RECORD"}</div><h2>{editing ? "Edit patient" : "Add new patient"}</h2><p>Enter the patient's details below.</p></div><button className="close-btn" onClick={()=>setModal(false)}><X/></button></div>
        <form onSubmit={savePatient}>
          <div className="form-grid">
            <Field label="Patient name" required><input value={form.name} onChange={e=>updateField("name",e.target.value)} placeholder="e.g. Asha Kumar" /></Field>
            <Field label="Age" required><input type="number" min="0" max="120" value={form.age} onChange={e=>updateField("age",e.target.value)} placeholder="Age" /></Field>
            <SelectField label="Gender" value={form.gender} onChange={v=>updateField("gender",v)} options={OPTIONS.gender}/>
            <SelectField label="Ward" value={form.ward} onChange={v=>updateField("ward",v)} options={OPTIONS.ward}/>
            <SelectField label="Department" value={form.department} onChange={v=>updateField("department",v)} options={OPTIONS.department}/>
            <SelectField label="Doctor" value={form.doctor} onChange={v=>updateField("doctor",v)} options={OPTIONS.doctor}/>
            <Field label="Admission date" required><input type="date" max={new Date().toISOString().slice(0,10)} value={form.admission_date} onChange={e=>updateField("admission_date",e.target.value)}/></Field>
            <SelectField label="Status" value={form.status} onChange={v=>updateField("status",v)} options={["Admitted","Discharged"]}/>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" type="submit">{editing ? "Save changes" : "Add patient"}</button></div>
        </form>
      </section>
    </div>}
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}

function Stat({icon,label,value,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>; }
function Field({label,required,children}) { return <label className="field"><span>{label}{required && <em> *</em>}</span>{children}</label>; }
function SelectField({label,value,onChange,options}) { return <Field label={label} required><select value={value} onChange={e=>onChange(e.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map(x=><option key={x}>{x}</option>)}</select></Field>; }
