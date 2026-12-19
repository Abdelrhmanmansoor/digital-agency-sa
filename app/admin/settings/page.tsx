import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CLOSE_GUARD_ACTIVE, CLOSE_GUARD_NOTE_AR, readSiteSettingsFresh } from "@/lib/site-settings";
import { Desk } from "@/components/admin/Desk";
import { DeskSignOut } from "@/components/admin/DeskSignOut";
import MaintenanceControl from "@/components/admin/MaintenanceControl";

export default async function SettingsPage() {
  if (!(await getSession())) redirect("/admin");
  const settings = await readSiteSettingsFresh();

  return (
    <Desk active="/admin/settings" section="الإعدادات" title="الإعدادات" subtitle="حالة الموقع ورسالة الصيانة.">
      <MaintenanceControl initial={settings.maintenance} closeGuard={{ active: CLOSE_GUARD_ACTIVE, noteAr: CLOSE_GUARD_NOTE_AR }} />
      <DeskSignOut />
    </Desk>
  );
}
