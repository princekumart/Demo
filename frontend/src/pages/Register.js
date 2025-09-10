import React, {useState} from 'react';
export default function Register({onRegistered, goLogin}){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [err,setErr]=useState('');
  async function submit(e){
    e.preventDefault();
    setErr('');
    try{
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({name,email,password})
      });
      const data = await res.json();
      if(res.ok){ onRegistered(data.token); }
      else setErr(data.message || 'Register failed');
    }catch(e){ setErr('Network error'); }
  }
  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <label>Name</label><input value={name} onChange={e=>setName(e.target.value)} />
        <label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} />
        <label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div><button type="submit">Register</button><button type="button" onClick={goLogin}>Back to Login</button></div>
        {err && <p className="small" style={{color:'red'}}>{err}</p>}
      </form>
    </div>
  );
}
