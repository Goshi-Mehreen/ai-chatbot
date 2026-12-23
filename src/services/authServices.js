
import {
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import { auth } from "../firebase";

let loginPromise = null;

// Anonymous Login
export const loginUser = async () => {
  if (auth.currentUser) {
    return auth.currentUser;
  }

  if (!loginPromise) {
    loginPromise = signInAnonymously(auth)
      .then((result) => {
        console.log("User Login:", result.user.uid);
        return result.user;
      })
      .catch((error) => {
        loginPromise = null;
        console.log("Login Error:", error.message);
        throw error;
      });
  }

  return loginPromise;
};

// Google Login
const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};
