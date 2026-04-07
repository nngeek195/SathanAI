"use server";

import { adminDb } from "@/lib/firebase-admin";
import { cookies } from "next/headers";

// Helper to clean up Firestore data for Next.js
function sanitizeData(data: any) {
  const sanitized = { ...data };
  for (const key in sanitized) {
    if (sanitized[key] && typeof sanitized[key].toDate === "function") {
      sanitized[key] = sanitized[key].toDate().toISOString();
    }
  }
  return sanitized;
}

export async function createAdminSession(uid: string) {
  const userDoc = await adminDb.collection("users").doc(uid).get();
  const userData = userDoc.data();

  if (!userData || userData.role !== "admin") {
    return { success: false, error: "Access Denied: Insufficient Clearances." };
  }

  const cookieStore = await cookies();
  cookieStore.set("admin_session", uid, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24, // 1 Day
    path: "/",
  });

  return { success: true };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
}

// Added back for the Dashboard
export async function getAllUsers() {
  const snapshot = await adminDb.collection("users").orderBy("lastActive", "desc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}

export async function getUserData(uid: string) {
  const doc = await adminDb.collection("users").doc(uid).get();
  return doc.exists ? sanitizeData({ id: doc.id, ...doc.data() }) : null;
}

export async function getUserChats(uid: string) {
  const snapshot = await adminDb.collection("users").doc(uid).collection("chats").orderBy("createdAt", "desc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}

export async function getChatMessages(uid: string, chatId: string) {
  const snapshot = await adminDb.collection("users").doc(uid).collection("chats").doc(chatId).collection("messages").orderBy("createdAt", "asc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}