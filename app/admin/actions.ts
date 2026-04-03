"use server";

import { adminDb } from "@/lib/firebase-admin";

// Helper to clean up Firestore data for Next.js
function sanitizeData(data: any) {
  const sanitized = { ...data };
  for (const key in sanitized) {
    if (sanitized[key] && typeof sanitized[key].toDate === "function") {
      // Convert Firestore Timestamp to ISO string
      sanitized[key] = sanitized[key].toDate().toISOString();
    }
  }
  return sanitized;
}

export async function getUserData(uid: string) {
  const doc = await adminDb.collection("users").doc(uid).get();
  if (!doc.exists) return null;
  return sanitizeData({ id: doc.id, ...doc.data() });
}

export async function getUserChats(uid: string) {
  const snapshot = await adminDb.collection("users").doc(uid).collection("chats").orderBy("createdAt", "desc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}

export async function getChatMessages(uid: string, chatId: string) {
  const snapshot = await adminDb.collection("users").doc(uid).collection("chats").doc(chatId).collection("messages").orderBy("createdAt", "asc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}

// Update the Dashboard fetch as well if you're using a similar pattern there
export async function getAllUsers() {
  const snapshot = await adminDb.collection("users").orderBy("lastActive", "desc").get();
  return snapshot.docs.map(doc => sanitizeData({ id: doc.id, ...doc.data() }));
}