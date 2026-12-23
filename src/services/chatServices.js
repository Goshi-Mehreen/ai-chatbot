
import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// Save chats in Firestore
export const saveChat = async (uid, chat) => {
  const chatRef = doc(db, "users", uid, "chats", chat.id);

  await setDoc(chatRef, {
    ...chat,
    updatedAt: serverTimestamp(),
  });
};

// Load chats from Firestore
export const getUserChats = async (uid) => {
  const chatsRef = collection(db, "users", uid, "chats");

  const snapshot = await getDocs(chatsRef);

  return snapshot.docs.map((item) => {
    const data = item.data();

    return {
      ...data,
      updatedAt: data.updatedAt?.toMillis() || null,
    };
  });
};

// Delete one chat
export const deleteChat = async (uid, chatId) => {
  await deleteDoc(
    doc(db, "users", uid, "chats", chatId)
  );
};
export const deleteAllChats = async (uid) => {
  const chatsRef = collection(db, "users", uid, "chats");

  const snapshot = await getDocs(chatsRef);

  await Promise.all(
    snapshot.docs.map((item) => deleteDoc(item.ref))
  );
};