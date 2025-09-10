import React, {useState, useEffect} from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function App(){
  const [token, setToken] = useState(localStorage.getItem('token')||'');
  const [view, setView] = useState(token ? 'dashboard' : 'login');

  useEffect(()=> {
    setView(token ? 'dashboard' : 'login');
    if(token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  return (
    <div className="container">
      <header><h1>Mini CRM</h1></header>
      {view==='login' && <Login onLogin={t=>setToken(t)} goRegister={()=>setView('register')} />}
      {view==='register' && <Register onRegistered={t=>setToken(t)} goLogin={()=>setView('login')} />}
      {view==='dashboard' && <Dashboard token={token} logout={()=>setToken('')} />}
    </div>
  );
}

export default App;
