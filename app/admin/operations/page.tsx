import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { ActionTile, Desk, DeskSection } from '@/components/admin/Desk';
import { DeskSignOut } from '@/components/admin/DeskSignOut';
import styles from '@/components/admin/Desk.module.css';

export default async function OperationsPage(){
  if (!await getSession()) redirect('/admin');
  return <Desk active="/admin/operations" title="مركز العمليات" subtitle="الأقسام المتاحة الآن من لوحة الإدارة.">
    <DeskSection title="الأدوات الحالية"><div className={styles.cards}>
      <ActionTile icon="mail" title="صندوق الطلبات" subtitle="الطلبات الواردة من الموقع" href="/admin/messages"/>
      <ActionTile icon="bill" title="الفواتير" subtitle="الفواتير الحالية" href="/admin/invoices"/>
      <ActionTile icon="person" title="العملاء" subtitle="قائمة العملاء الحالية" href="/admin/clients"/>
      <ActionTile icon="file" title="العقود" subtitle="مساحة العقود الحالية" href="/admin/contracts"/>
      <ActionTile icon="web" title="المقالات" subtitle="محتوى الموقع" href="/admin/articles"/>
      <ActionTile icon="board" title="نماذج الأعمال" subtitle="أعمال الموقع المعروضة" href="/admin/portfolio"/>
      <ActionTile icon="grid" title="الإعدادات" subtitle="إعدادات الإدارة الحالية" href="/admin/settings"/>
    </div></DeskSection>
    <DeskSignOut/>
  </Desk>;
}
