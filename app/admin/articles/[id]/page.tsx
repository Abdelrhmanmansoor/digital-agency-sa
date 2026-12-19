import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readPost } from "@/lib/blog-store";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import BlogEditor from "@/components/admin/BlogEditor";

export default async function BlogPostEditorPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { id } = await params;
  const post = await readPost(decodeURIComponent(id));
  if (!post) notFound();

  return (
    <Desk active="/admin/articles" section="المحتوى" title={post.titleAr} subtitle={post.id}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Link href="/admin/articles" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل المقالات
        </Link>
        {post.published === false && (
          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: "#f0eeea", color: "#6b675f" }}>مخفي</span>
        )}
      </div>
      <BlogEditor post={post} />
    </Desk>
  );
}
