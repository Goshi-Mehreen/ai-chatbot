
import { signInAnonymously } from "firebase/auth";
import { auth } from "../firebase";

let loginPromise = null;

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
