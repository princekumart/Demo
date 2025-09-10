import React, {useState} from 'react';

export default function Login({onLogin, goRegister}){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [err,setErr]=useState('');
  async function submit(e){
    e.preventDefault();
    setErr('');
    try{
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({email,password})
      });
      const data = await res.json();
      if(res.ok){ onLogin(data.token); }
      else setErr(data.message || 'Login failed');
    }catch(e){ setErr('Network error'); }
  }
  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div><button type="submit">Login</button><button type="button" onClick={goRegister}>Register</button></div>
        {err && <p className="small" style={{color:'red'}}>{err}</p>}
      </form>
    </div>
  );
}
