import PortalSurface from "@/components/portal/PortalSurface";

export const metadata = { robots: { index: false, follow: false } };

/* Every /admin/portal screen shares the portal's dark surface, even though the
   rest of the admin panel is light. */
export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return <PortalSurface>{children}</PortalSurface>;
}
