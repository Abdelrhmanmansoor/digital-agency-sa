import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { readInbox } from '@/lib/admin-inbox';
import { ActionTile, arabicNumber, Desk, DeskSection, LeadRows } from '@/components/admin/Desk';
import styles from '@/components/admin/Desk.module.css';

export default async function DashboardPage() {
  if (!await getSession()) redirect('/admin');
  const inbox = await readInbox();
  const latest = [...inbox.leads].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,4);
  return <Desk active="/admin/dashboard" title="لوحة الإدارة" subtitle="ابدأ بالطلبات اللي وصلت من موقعك.">
    <section data-own-spacing className={styles.hero}><p className={styles.eyebrow}>أولويات اليوم</p><h2>طلبات تحتاج متابعتك</h2>{inbox.ok?<Link prefetch={false} href="/admin/messages" className={styles.stat}><b>{arabicNumber.format(inbox.leads.filter(x=>x.status==='new').length)}</b> طلبات جديدة</Link>:<p>عدد الطلبات غير متاح الآن.</p>}</section>
    <div className={styles.split}><DeskSection title="صندوق الطلبات" all="/admin/messages"><LeadRows {...inbox} leads={latest}/></DeskSection>
    <DeskSection title="إدارة العمل"><div className={styles.cards}>
      <ActionTile icon="board" title="طلبات العملاء" subtitle="الطلبات الواردة من لوحة العميل" href="/admin/orders"/>
      <ActionTile icon="bill" title="الفواتير" subtitle="عرض وإدارة الفواتير" href="/admin/invoices"/>
      <ActionTile icon="file" title="العقود" subtitle="العقود الحالية" href="/admin/contracts"/>
      <ActionTile icon="person" title="العملاء" subtitle="قائمة العملاء الحالية" href="/admin/clients"/>
      <ActionTile icon="web" title="الخدمات" subtitle="أضف وعدّل خدمات الموقع" href="/admin/services"/>
      <ActionTile icon="grid" title="كل الأقسام" subtitle="الأدوات المتاحة الآن" href="/admin/operations"/>
    </div></DeskSection></div>
  </Desk>;
}
