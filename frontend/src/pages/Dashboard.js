import React, {useState, useEffect} from 'react';

function CustomerForm({onSave, customer}){
  const [name,setName]=useState(customer?.name||'');
  const [email,setEmail]=useState(customer?.email||'');
  const [phone,setPhone]=useState(customer?.phone||'');
  const [company,setCompany]=useState(customer?.company||'');
  return (
    <form onSubmit={e=>{e.preventDefault(); onSave({name,email,phone,company});}}>
      <label>Name</label><input value={name} onChange={e=>setName(e.target.value)} />
      <label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} />
      <label>Phone</label><input value={phone} onChange={e=>setPhone(e.target.value)} />
      <label>Company</label><input value={company} onChange={e=>setCompany(e.target.value)} />
      <div><button type="submit">Save</button></div>
    </form>
  );
}

export default function Dashboard({token, logout}){
  const [customers, setCustomers] = useState([]);
  const [q,setQ]=useState('');
  const [page,setPage]=useState(1);
  const [selected, setSelected]=useState(null);
  const [editing, setEditing]=useState(null);

  useEffect(()=>{ fetchCustomers(); }, [page]);

  async function fetchCustomers(){
    try{
      const res = await fetch(`http://localhost:5000/api/customers?page=${page}&q=${encodeURIComponent(q)}`, {
        headers: { Authorization: 'Bearer '+token }
      });
      if(res.status===401){ logout(); return; }
      const data = await res.json();
      setCustomers(data.data || []);
    }catch(e){ console.error(e); }
  }

  async function addCustomer(payload){
    const res = await fetch('http://localhost:5000/api/customers', {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify(payload)
    });
    if(res.ok){ fetchCustomers(); setEditing(null); }
    else alert('Error creating customer');
  }

  async function saveCustomer(payload){
    const res = await fetch('http://localhost:5000/api/customers/'+editing._id, {
      method:'PUT', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify(payload)
    });
    if(res.ok){ fetchCustomers(); setEditing(null); }
    else alert('Error updating');
  }

  async function deleteCustomer(c){
    if(!window.confirm('Delete?')) return;
    const res = await fetch('http://localhost:5000/api/customers/'+c._id, {
      method:'DELETE', headers:{Authorization:'Bearer '+token}
    });
    if(res.ok) fetchCustomers();
  }

  async function viewDetails(c){
    const res = await fetch('http://localhost:5000/api/customers/'+c._id, {
      headers:{Authorization:'Bearer '+token}
    });
    const data = await res.json();
    setSelected(data);
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h2>Dashboard</h2>
        <div>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={{display:'flex',gap:20}}>
        <div style={{flex:2}}>
          <div style={{marginBottom:10}}>
            <input placeholder="Search" value={q} onChange={e=>setQ(e.target.value)} />
            <button onClick={()=>{setPage(1); fetchCustomers();}}>Search</button>
          </div>
          <div>
            <button onClick={()=>setEditing({})}>Add Customer</button>
          </div>
          <div>
            {customers.map(c=>(
              <div key={c._id} className="list-item">
                <strong>{c.name}</strong> <span className="small">{c.company}</span>
                <div className="small">{c.email} - {c.phone}</div>
                <div>
                  <button onClick={()=>viewDetails(c)}>View</button>
                  <button onClick={()=>setEditing(c)}>Edit</button>
                  <button onClick={()=>deleteCustomer(c)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{flex:1}}>
          {editing && <div><h3>{editing._id?'Edit':'Add'} Customer</h3>
            <CustomerForm customer={editing._id?editing:null} onSave={editing._id?saveCustomer:addCustomer} />
            <button onClick={()=>setEditing(null)}>Close</button>
          </div>}
          {selected && <div>
            <h3>Customer Details</h3>
            <div><strong>{selected.customer.name}</strong></div>
            <div className="small">{selected.customer.email} | {selected.customer.phone}</div>
            <h4>Leads</h4>
            <ul>
              {selected.leads.map(lead=>(
                <li key={lead._id}><strong>{lead.title}</strong> - {lead.status} - ₹{lead.value}</li>
              ))}
            </ul>
            <AddLead token={token} customerId={selected.customer._id} onAdded={()=>viewDetails(selected.customer)} />
            <button onClick={()=>setSelected(null)}>Close</button>
          </div>}
        </div>
      </div>
    </div>
  );
}

function AddLead({token, customerId, onAdded}){
  const [title,setTitle]=React.useState('');
  const [value,setValue]=React.useState(0);
  async function add(){
    const res = await fetch(`http://localhost:5000/api/customers/${customerId}/leads`, {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify({title, value})
    });
    if(res.ok){ setTitle(''); setValue(0); onAdded && onAdded(); }
    else alert('Error adding lead');
  }
  return (
    <div>
      <h5>Add Lead</h5>
      <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <input placeholder="Value" value={value} onChange={e=>setValue(e.target.value)} />
      <button onClick={add}>Add Lead</button>
    </div>
  );
}
