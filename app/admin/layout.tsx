import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;

  if (!session) {
    redirect("/admin/login");
  }

  // Double Check Role in DB
  const adminDoc = await adminDb.collection("users").doc(session).get();
  const adminData = adminDoc.data();

  if (!adminData || adminData.role !== "admin" || adminData.isBanned) {
    redirect("/admin/login");
  }

  return <>{children}</>;
}