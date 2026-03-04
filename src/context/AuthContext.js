import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { createContext, useCallback, useEffect, useState } from "react";
import { auth, db } from "../../firebaseConfig";

export const AuthContext = createContext();

const USER_TYPES = { RESTAURANT: "restaurant", NGO: "ngo" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async (uid) => {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) setUserProfile({ id: snap.id, ...snap.data() });
    else setUserProfile(null);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) await fetchUserProfile(currentUser.uid);
      else setUserProfile(null);
      setLoading(false);
    });
    return unsubscribe;
  }, [fetchUserProfile]);

  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    await fetchUserProfile(userCredential.user.uid);
    return userCredential.user;
  };

  const signup = async (email, password, userType) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    await setDoc(doc(db, "users", uid), {
      email: userCredential.user.email,
      userType: userType === USER_TYPES.NGO ? "ngo" : "restaurant",
    });
    await fetchUserProfile(uid);
    return userCredential.user;
  };

  const logout = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const refreshUserProfile = useCallback(async () => {
    if (user?.uid) await fetchUserProfile(user.uid);
  }, [user?.uid, fetchUserProfile]);

  const value = {
    user,
    userProfile,
    loading,
    login,
    signup,
    logout,
    refreshUserProfile,
    isRestaurant: userProfile?.userType === "restaurant",
    isNgo: userProfile?.userType === "ngo",
    USER_TYPES,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
