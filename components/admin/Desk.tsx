import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import type { InboxLead } from '@/lib/admin-inbox-display';
import styles from './Desk.module.css';

const paths = {
  home:'M3 10 12 3l9 7v10H15v-6H9v6H3z', mail:'M3 5h18v14H3zM3 7l9 6 9-6', grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z', bill:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6m-6 4h3', person:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0', board:'M3 5h18v14H3zM9 5v14m6-14v14', file:'M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h6', arrow:'M19 12H5m7-7-7 7 7 7', back:'M5 12h14m-7-7 7 7-7 7', help:'M20 11a8 8 0 1 0-4 7l4 2-1-4a8 8 0 0 0 1-5z', web:'M3 4h18v16H3zm0 5h18',
};
type IconName = keyof typeof paths;
export function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
const nav = [ ['home','الرئيسية','/admin/dashboard'],['mail','الطلبات','/admin/messages'],['bill','الفواتير','/admin/invoices'],['person','العملاء','/admin/clients'],['grid','الإدارة','/admin/operations'] ] as const;
export function Desk({active,title,subtitle,section='لوحة الإدارة',children}:{active:string;title:string;subtitle?:string;section?:string;children:ReactNode}) {
  return <div className={styles.desk} lang="ar-SA" dir="rtl">
    <div className={styles.top}><div className={styles.topInner}><span className={styles.logo}><Image src="/opt/logo-ink-208.webp" alt="سليمان" width={78} height={28} unoptimized priority/><span>لوحة الإدارة</span></span><Link href="/ar" className={styles.link}>عرض الموقع <Icon name="arrow"/></Link></div></div>
    <main className={styles.main} id="admin-content"><header className={styles.title}><p className={styles.eyebrow}>{section}</p><h1>{title}</h1>{subtitle && <p className={styles.subtitle}>{subtitle}</p>}</header>{children}</main>
    <nav className={styles.foot} aria-label="التنقل الرئيسي">{nav.map(([icon,label,href])=><Link key={href} href={href} prefetch={false} aria-current={href===active?'page':undefined}><Icon name={icon}/><span>{label}</span></Link>)}</nav>
  </div>;
}
export function Breadcrumb({href,label}:{href:string;label:string}) {return <Link className={styles.link} href={href} prefetch={false}><Icon name="back"/>{label}</Link>}
export function DeskSection({title,children,all}:{title:string;children:ReactNode;all?:string}){return <section data-own-spacing><div className={styles.header}><h2>{title}</h2>{all && <Link href={all} className={styles.link} prefetch={false}>عرض الكل <Icon name="arrow"/></Link>}</div>{children}</section>}
export function ActionTile({icon,title,subtitle,href}:{icon:IconName;title:string;subtitle:string;href:string}){return <Link href={href} prefetch={false} className={styles.tile}><span className={styles.icon}><Icon name={icon}/></span><span className={styles.arrow}><Icon name="arrow"/></span><strong>{title}</strong><small>{subtitle}</small></Link>}
export function Status({ status }: {status:InboxLead['status']}) { const labels = {new:'جديد',read:'مقروء',replied:'تم الرد',unknown:'غير محددة'}; return <span className={styles.badge} data-state={status}>{labels[status]}</span> }
export const arabicNumber = new Intl.NumberFormat('ar-SA');
export function formatLeadDate(value: string) {const d=new Date(value); return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Riyadh'}).format(d) : '';}
export function LeadRows({leads,ok,dropped=0}:{leads:InboxLead[];ok:boolean;dropped?:number}) {
  if (!ok) return <p className={styles.notice} role="status">ما قدرنا نحمّل الطلبات الآن. حدّث الصفحة بعد قليل، الطلبات المحفوظة ما تغيرت.</p>;
  return <>{dropped>0&&<p className={styles.notice} role="status">بعض الطلبات ما ظهرت بسبب نقص في بياناتها.</p>}{leads.length>0?<ul className={styles.list}>{leads.map((lead)=><li key={lead.id}><Link href={`/admin/messages/${encodeURIComponent(lead.id)}`} prefetch={false} className={styles.row}><span className={styles.icon}><Icon name="mail"/></span><span><strong dir="auto">{lead.subject || 'استفسار من الموقع'}</strong><small dir="auto">{lead.name || 'الاسم غير مذكور'}</small></span><span className={styles.end}><Status status={lead.status}/>{formatLeadDate(lead.createdAt)&&<small>{formatLeadDate(lead.createdAt)}</small>}</span></Link></li>)}</ul>:dropped===0&&<div className={styles.empty}><span className={styles.icon}><Icon name="mail"/></span><h3>ما فيه طلبات هنا</h3><p>أي طلب يوصلك من نموذج التواصل يظهر هنا.</p></div>}</>;
}
