import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { readInbox } from '@/lib/admin-inbox';
import { leadContacts } from '@/lib/admin-inbox-display';
import { Breadcrumb, Desk, formatLeadDate, Status } from '@/components/admin/Desk';
import LeadDeleteButton from '@/components/admin/LeadDeleteButton';
import styles from '@/components/admin/Desk.module.css';

export default async function LeadPage({params}:{params:Promise<{id:string}>}) {
  if (!await getSession()) redirect('/admin');
  const {id}=await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) notFound();
  const inbox=await readInbox();
  if (!inbox.ok) return <Desk active="/admin/messages" title="تعذّر تحميل الطلب"><p className={styles.notice} role="status">حدّث الصفحة بعد قليل. بيانات الطلب المحفوظة ما تغيرت.</p><Breadcrumb href="/admin/messages" label="رجوع للطلبات"/></Desk>;
  const lead=inbox.leads.find(l=>l.id===id);
  if (!lead) notFound();
  const contact=leadContacts(lead.phone,lead.email);
  return <Desk active="/admin/messages" section="بيانات الطلب" title={lead.name||'الاسم غير مذكور'} subtitle={lead.subject||'استفسار من الموقع'}>
    <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',justifyContent:'space-between'}}><Breadcrumb href="/admin/messages" label="رجوع للطلبات"/><LeadDeleteButton id={lead.id} name={lead.name||lead.subject||'طلب من الموقع'}/></div>
    <section data-own-spacing className={styles.panel} aria-labelledby="profile-heading"><h2 id="profile-heading">ملف الطلب</h2><Status status={lead.status}/>
      <dl className={styles.facts}>
        <div><dt>رقم الجوال</dt><dd><bdi>{lead.phone||'غير مذكور'}</bdi></dd></div>
        <div><dt>البريد</dt><dd><bdi>{lead.email||'غير مذكور'}</bdi></dd></div>
        <div><dt>المدينة</dt><dd><bdi>{lead.city||'غير مذكورة'}</bdi></dd></div>
        <div><dt>المصدر</dt><dd>نموذج التواصل{lead.sourcePath&&<> · <bdi>{lead.sourcePath}</bdi></>}</dd></div>
        <div><dt>تاريخ الوصول</dt><dd>{formatLeadDate(lead.createdAt)||'غير متاح'}</dd></div>
      </dl>
      {(contact.call||contact.whatsApp||contact.email)&&<div className={styles.actions}>{contact.call&&<a className={styles.action} href={contact.call}>اتصال</a>}{contact.whatsApp&&<a className={styles.action} href={contact.whatsApp} target="_blank" rel="noopener noreferrer">فتح واتساب</a>}{contact.email&&<a className={styles.action} href={contact.email}>فتح البريد</a>}</div>}
      {contact.call&&!contact.whatsApp&&<p className={styles.muted}>واتساب يحتاج رقمًا مع مفتاح الدولة.</p>}
    </section>
    <section data-own-spacing className={styles.panel} aria-labelledby="message-heading"><h2 id="message-heading">رسالة العميل</h2><p className={styles.userText} dir="auto">{lead.message || 'ما فيه نص مرفق.'}</p></section>
    <section data-own-spacing className={styles.panel} aria-labelledby="history-heading"><h2 id="history-heading">تاريخ العميل</h2><p className={styles.muted}>هذا الطلب ما ارتبط بحساب عميل موثّق. ما ندمج الطلبات اعتمادًا على اسم أو رقم مُدخل فقط.</p></section>
  </Desk>;
}
