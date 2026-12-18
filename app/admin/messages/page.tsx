import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { readInbox } from '@/lib/admin-inbox';
import { arabicNumber, Desk, LeadRows } from '@/components/admin/Desk';
import styles from '@/components/admin/Desk.module.css';

const pageSize=30;
export default async function MessagesPage({ searchParams }: {searchParams:Promise<{page?:string}>}) {
  if (!await getSession()) redirect('/admin');
  const inbox=await readInbox();
  const input=(await searchParams).page;
  const page=typeof input==='string'&&/^\d{1,5}$/.test(input)?Math.max(1,Number(input)):1;
  const last=Math.max(1,Math.ceil(inbox.leads.length/pageSize));
  if (page>last && inbox.ok) redirect(`/admin/messages?page=${last}`);
  const list=[...inbox.leads].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice((page-1)*pageSize,page*pageSize);
  return <Desk active="/admin/messages" title="صندوق الطلبات" subtitle={inbox.ok?`${arabicNumber.format(inbox.leads.length)} طلبات من نموذج التواصل`:'الطلبات الواردة من نموذج التواصل'}>
    <LeadRows {...inbox} leads={list}/>
    {inbox.ok&&last>1&&<nav className={styles.actions} aria-label="صفحات الطلبات">{page>1&&<Link className={styles.action} prefetch={false} href={`/admin/messages?page=${page-1}`}>السابق</Link>}{page<last&&<Link className={styles.action} prefetch={false} href={`/admin/messages?page=${page+1}`}>التالي</Link>}</nav>}
  </Desk>;
}
