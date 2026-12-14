/* The admin panel is light, but the client portal is dark. Every portal screen
   sits on this surface so headings and body text keep one readable palette
   instead of inheriting the light admin ink. */
export default function PortalSurface({ children }: { children: React.ReactNode }) {
  return (
    <div
      id="portal-surface"
      style={{ background: "#0A0A0A", color: "#FAFAF7", minHeight: "100vh", padding: "26px 18px 60px" }}
    >
      <style>{`#portal-surface :is(h1,h2,h3,h4,h5){color:#FAFAF7} #portal-surface a{color:#C8A962}`}</style>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>{children}</div>
    </div>
  );
}
