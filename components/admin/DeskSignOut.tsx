'use client';
import {useState} from 'react';
import styles from './Desk.module.css';
export function DeskSignOut(){
  const [status,setStatus]=useState<'idle'|'busy'|'error'>('idle');
  return <div className={styles.actions}><button type="button" className={styles.action} disabled={status==='busy'} onClick={async()=>{setStatus('busy');try{const res=await fetch('/api/auth/login',{method:'DELETE',credentials:'same-origin'});if(!res.ok)throw new Error();location.replace('/admin');}catch{setStatus('error');}}}>{status==='busy'?'جاري الخروج…':'تسجيل الخروج'}</button>{status==='error'&&<p role="alert">ما تم تسجيل الخروج. جرّب مرة ثانية.</p>}</div>;
}
