import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readSiteSettingsFresh } from "@/lib/site-settings";
import { Desk } from "@/components/admin/Desk";
import { DeskSignOut } from "@/components/admin/DeskSignOut";
import MaintenanceControl from "@/components/admin/MaintenanceControl";

export default async function SettingsPage() {
  if (!(await getSession())) redirect("/admin");
  const settings = await readSiteSettingsFresh();

  return (
    <Desk active="/admin/settings" section="الإعدادات" title="الإعدادات" subtitle="حالة الموقع ورسالة الصيانة.">
      <MaintenanceControl initial={settings.maintenance} />
      <DeskSignOut />
    </Desk>
  );
}
