import React, { useState, useEffect, useMemo } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  Cake,
  Calendar,
  Plus,
  Trash2,
  Edit3,
  Share2,
  LogOut,
  User,
  Sparkles,
  Check,
  X,
  Image as ImageIcon,
  Clock,
  ShieldCheck,
  Copy,
  Plane,
  GraduationCap,
  Heart,
  Briefcase,
  PartyPopper,
  Star,
  AlertCircle,
} from "lucide-react";

// ============================================================================
// 1. APNA FIREBASE CONFIG YAHAN DALEIN
// Firebase Console -> Settings -> General -> Your apps -> countdown web
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyBWTRzXYxnGs-CWNIPafMgPT-ieWtXg0s8",
  authDomain: "countdown-by-sattari.firebaseapp.com",
  projectId: "countdown-by-sattari",
  storageBucket: "countdown-by-sattari.firebasestorage.app",
  messagingSenderId: "931248326158",
  appId: "1:931248326158:web:61bf8ca25c989899f65e5f",
};

const appId =
  typeof __app_id !== "undefined" && __app_id
    ? __app_id
    : "countdown-by-sattari";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ============================================================================
// 2. THEME & CATEGORY CONFIG
// ============================================================================
const CATEGORIES = [
  {
    id: "Birthday",
    label: "Birthday",
    gradient: "from-pink-500/20 via-rose-500/10 to-amber-500/20",
    border: "border-pink-500/30",
    badge: "bg-pink-500/20 text-pink-300 border-pink-500/30",
    Icon: Cake,
  },
  {
    id: "Travel",
    label: "Travel",
    gradient: "from-cyan-500/20 via-sky-500/10 to-indigo-500/20",
    border: "border-cyan-500/30",
    badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    Icon: Plane,
  },
  {
    id: "Exam",
    label: "Exam",
    gradient: "from-violet-500/20 via-purple-500/10 to-fuchsia-500/20",
    border: "border-violet-500/30",
    badge: "bg-violet-500/20 text-violet-300 border-violet-500/30",
    Icon: GraduationCap,
  },
  {
    id: "Wedding",
    label: "Wedding",
    gradient: "from-rose-500/20 via-pink-500/10 to-red-500/20",
    border: "border-rose-500/30",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    Icon: Heart,
  },
  {
    id: "Job",
    label: "Job / Career",
    gradient: "from-emerald-500/20 via-teal-500/10 to-cyan-500/20",
    border: "border-emerald-500/30",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    Icon: Briefcase,
  },
  {
    id: "Festival",
    label: "Festival",
    gradient: "from-amber-500/20 via-orange-500/10 to-yellow-500/20",
    border: "border-amber-500/30",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    Icon: PartyPopper,
  },
  {
    id: "Custom",
    label: "Custom",
    gradient: "from-indigo-500/20 via-blue-500/10 to-purple-500/20",
    border: "border-indigo-500/30",
    badge: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    Icon: Star,
  },
];

function getCategoryConfig(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[6];
}

// ============================================================================
// 3. DATE, COUNTDOWN & IMAGE HELPERS
// ============================================================================
function getEighteenthBirthdayDate(dobString) {
  if (!dobString) return null;
  const parts = dobString.split("-");
  if (parts.length !== 3) return null;
  const birthYear = parseInt(parts[0], 10);
  const birthMonth = parseInt(parts[1], 10);
  const birthDay = parseInt(parts[2], 10);
  if (isNaN(birthYear) || isNaN(birthMonth) || isNaN(birthDay)) return null;

  const targetYear = birthYear + 18;
  const maxDaysInTargetMonth = new Date(targetYear, birthMonth, 0).getDate();
  const safeDay = Math.min(birthDay, maxDaysInTargetMonth);
  return new Date(targetYear, birthMonth - 1, safeDay, 0, 0, 0, 0);
}

function getCalendarBreakdown(now, target) {
  if (!target || isNaN(target.getTime())) {
    return {
      isPast: false,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      totalHours: 0,
    };
  }

  const diffMs = target.getTime() - now.getTime();
  const totalHours = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60));
  const totalDays = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24));

  if (diffMs <= 0) {
    return {
      isPast: true,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays,
      totalHours,
    };
  }

  let months =
    (target.getFullYear() - now.getFullYear()) * 12 +
    (target.getMonth() - now.getMonth());

  let anchor = new Date(
    now.getFullYear(),
    now.getMonth() + months,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds()
  );

  if (anchor > target) {
    months -= 1;
    anchor = new Date(
      now.getFullYear(),
      now.getMonth() + months,
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      now.getMilliseconds()
    );
  }

  const remAfterMonths = Math.max(0, target.getTime() - anchor.getTime());
  const days = Math.floor(remAfterMonths / (1000 * 60 * 60 * 24));
  const remAfterDays = remAfterMonths % (1000 * 60 * 60 * 24);
  const hours = Math.floor(remAfterDays / (1000 * 60 * 60));
  const remAfterHours = remAfterDays % (1000 * 60 * 60);
  const minutes = Math.floor(remAfterHours / (1000 * 60));
  const seconds = Math.floor((remAfterHours % (1000 * 60)) / 1000);

  return {
    isPast: false,
    months,
    days,
    hours,
    minutes,
    seconds,
    totalDays,
    totalHours,
  };
}

function getSimpleCountdown(now, targetDateStr) {
  if (!targetDateStr) {
    return { isPast: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const target = new Date(targetDateStr);
  if (isNaN(target.getTime())) {
    return { isPast: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    return { isPast: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { isPast: false, days, hours, minutes, seconds };
}

function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image file."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not load image."));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function pad2(n) {
  return String(Math.max(0, n || 0)).padStart(2, "0");
}

function formatFriendlyError(err, fallback) {
  const code = err?.code || "";
  if (code.includes("invalid-credential") || code.includes("wrong-password")) {
    return "Email ya password galat hai.";
  }
  if (code.includes("email-already-in-use")) {
    return "Yeh email pehle se registered hai. Sign In karein.";
  }
  if (code.includes("weak-password")) {
    return "Password kam se kam 6 characters ka rakhein.";
  }
  if (code.includes("popup-closed-by-user")) {
    return "Google login window band ho gayi thi. Dobara try karein.";
  }
  if (code.includes("permission-denied")) {
    return "Firestore rules ya login permission check karein.";
  }
  return err?.message || fallback;
}

// ============================================================================
// 4. SHARE WEBSITE MODAL
// ============================================================================
function ShareModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const shareUrl = window.location.href;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold">Share Countdown by Sattari</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-400 mb-4 leading-relaxed">
          Yeh link kisi ko bhi bhejein. Har user Email, Google, ya Guest mode
          se login karke apna private countdown save kar sakta hai.
        </p>

        <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 p-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="w-full bg-transparent px-2 text-sm text-slate-200 focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. AUTHENTICATION SCREEN
// ============================================================================
function AuthScreen({ onOpenShare }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(formatFriendlyError(err, "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(formatFriendlyError(err, "Google sign-in failed."));
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setError("");
    setLoading(true);
    try {
      await signInAnonymously(auth);
    } catch (err) {
      setError(formatFriendlyError(err, "Guest sign-in failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Countdown by Sattari
              </span>
              <p className="text-xs text-slate-400">
                Personal Cloud Countdowns
              </p>
            </div>
          </div>

          <button
            onClick={onOpenShare}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-200 hover:border-indigo-500/50 hover:bg-slate-800 transition"
          >
            <Share2 className="h-4 w-4 text-indigo-400" />
            <span>Share Website</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-4xl grid-cols-1 gap-8 md:grid-cols-2 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Multi-User Private Cloud</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Apne Personal Countdowns &amp;{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                18th Birthday Tracker
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Apna account banayein, 18th birthday tak ka exact time dekhein,
              aur unlimited custom events ke saath photos aur notes save
              karein.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                Har user ka data uske apne private cloud account mein safe
                rehta hai.
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-7 shadow-2xl">
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-950 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "signup"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Apna naam likhein"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-xs text-slate-500">OR</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 transition"
              >
                <User className="h-4 w-4 text-indigo-400" />
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleGuestLogin}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 py-2.5 text-sm font-medium text-slate-300 hover:border-indigo-500/50 hover:text-white disabled:opacity-50 transition"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Continue as Guest (Instant Demo)</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        Countdown by Sattari — Personal Countdowns for Everyone
      </footer>
    </div>
  );
}

// ============================================================================
// 6. MAIN DASHBOARD
// ============================================================================
function Dashboard({ user, onOpenShare }) {
  const [now, setNow] = useState(() => new Date());

  const [dobInput, setDobInput] = useState("");
  const [savedDob, setSavedDob] = useState("");
  const [savingDob, setSavingDob] = useState(false);
  const [dobStatus, setDobStatus] = useState("");

  const [countdowns, setCountdowns] = useState([]);
  const [loadingCountdowns, setLoadingCountdowns] = useState(true);
  const [syncError, setSyncError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Birthday");
  const [targetDate, setTargetDate] = useState("");
  const [note, setNote] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const profileDocRef = useMemo(
    () => doc(db, "artifacts", appId, "users", user.uid, "profile", "main"),
    [user.uid]
  );

  const countdownsColRef = useMemo(
    () => collection(db, "artifacts", appId, "users", user.uid, "countdowns"),
    [user.uid]
  );

  useEffect(() => {
    const unsub = onSnapshot(
      profileDocRef,
      (snap) => {
        if (snap.exists()) {
          const dob = snap.data().dob || "";
          setSavedDob(dob);
          setDobInput((prev) => prev || dob);
        }
      },
      (err) => {
        setSyncError(formatFriendlyError(err, "Profile sync error."));
      }
    );
    return () => unsub();
  }, [profileDocRef]);

  useEffect(() => {
    const q = query(countdownsColRef, orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setCountdowns(items);
        setLoadingCountdowns(false);
        setSyncError("");
      },
      (err) => {
        setSyncError(formatFriendlyError(err, "Countdowns sync error."));
        setLoadingCountdowns(false);
      }
    );
    return () => unsub();
  }, [countdownsColRef]);

  const handleSaveDob = async (e) => {
    e.preventDefault();
    if (!dobInput) return;
    setSavingDob(true);
    setDobStatus("");
    try {
      await setDoc(
        profileDocRef,
        {
          dob: dobInput,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setSavedDob(dobInput);
      setDobStatus("Saved!");
      setTimeout(() => setDobStatus(""), 2500);
    } catch (err) {
      setDobStatus(formatFriendlyError(err, "Could not save DOB."));
    } finally {
      setSavingDob(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Birthday");
    setTargetDate("");
    setNote("");
    setImageBase64("");
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setTitle(item.title || "");
    setCategory(item.category || "Custom");
    setTargetDate(item.targetDate || "");
    setNote(item.note || "");
    setImageBase64(item.image || "");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError("");
    try {
      const compressed = await compressImageFile(file);
      setImageBase64(compressed);
    } catch (err) {
      setFormError(err.message || "Image processing failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveCountdown = async (e) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) {
      setFormError("Please enter both a title and a target date/time.");
      return;
    }

    setSavingEvent(true);
    setFormError("");
    try {
      const payload = {
        title: title.trim(),
        category,
        targetDate,
        note: note.trim(),
        image: imageBase64 || "",
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        const itemRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "countdowns",
          editingId
        );
        await updateDoc(itemRef, payload);
      } else {
        await addDoc(countdownsColRef, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      setIsModalOpen(false);
    } catch (err) {
      setFormError(formatFriendlyError(err, "Failed to save countdown."));
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteCountdown = async (id) => {
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "users", user.uid, "countdowns", id)
      );
    } catch (err) {
      setSyncError(formatFriendlyError(err, "Delete failed."));
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      setSyncError(formatFriendlyError(err, "Sign out failed."));
    }
  };

  const eighteenthDate = useMemo(
    () => getEighteenthBirthdayDate(savedDob),
    [savedDob]
  );

  const eighteenthStats = useMemo(
    () => getCalendarBreakdown(now, eighteenthDate),
    [now, eighteenthDate]
  );

  const displayName = user.isAnonymous
    ? "Guest User"
    : user.displayName || user.email || "User";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-bold text-white">
                Countdown by Sattari
              </span>
              <p className="text-xs text-slate-400">Signed in as {displayName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenShare}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-indigo-500/50 hover:bg-slate-800 transition"
            >
              <Share2 className="h-4 w-4 text-indigo-400" />
              <span>Share</span>
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500 transition"
            >
              <Plus className="h-4 w-4" />
              <span>New Countdown</span>
            </button>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {syncError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{syncError}</span>
          </div>
        )}

        {/* 18TH BIRTHDAY COUNTDOWN CARD */}
        <section className="rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-300 mb-2">
                <Cake className="h-3.5 w-3.5" />
                <span>Milestone Tracker</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                18th Birthday Countdown
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Apni Date of Birth dalein aur 18 saal poore hone ka exact time
                dekhein.
              </p>
            </div>

            <form
              onSubmit={handleSaveDob}
              className="flex flex-wrap items-center gap-2.5"
            >
              <label className="text-xs font-medium text-slate-300">
                Date of Birth:
              </label>
              <input
                type="date"
                value={dobInput}
                onChange={(e) => setDobInput(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingDob}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
              >
                {savingDob ? "Saving..." : "Save DOB"}
              </button>
              {dobStatus && (
                <span className="text-xs font-medium text-emerald-400">
                  {dobStatus}
                </span>
              )}
            </form>
          </div>

          {!savedDob || !eighteenthDate ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center text-sm text-slate-400">
              Upar apni Date of Birth daalkar Save DOB dabayein.
            </div>
          ) : eighteenthStats.isPast ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-300">
                You are 18 years old!
              </p>
              <p className="text-sm text-emerald-100/80">
                18th Birthday:{" "}
                <span className="font-semibold">
                  {eighteenthDate.toLocaleDateString()}
                </span>{" "}
                • {eighteenthStats.totalDays.toLocaleString()} days (
                {eighteenthStats.totalHours.toLocaleString()} hours) since
                turning 18.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                {[
                  { label: "Months", value: eighteenthStats.months },
                  { label: "Days", value: eighteenthStats.days },
                  { label: "Hours", value: pad2(eighteenthStats.hours) },
                  { label: "Minutes", value: pad2(eighteenthStats.minutes) },
                  { label: "Seconds", value: pad2(eighteenthStats.seconds) },
                ].map((unit, idx) => (
                  <div
                    key={unit.label}
                    className={`rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-center ${
                      idx === 4 ? "col-span-2 sm:col-span-1" : ""
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                      {unit.value}
                    </div>
                    <div className="mt-1 text-xs uppercase tracking-wider text-slate-400">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
                <span>
                  Target 18th Birthday:{" "}
                  <strong className="text-slate-200">
                    {eighteenthDate.toLocaleDateString(undefined, {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </strong>
                </span>
                <span>
                  Total remaining:{" "}
                  <strong className="text-indigo-300">
                    {eighteenthStats.totalDays.toLocaleString()} days
                  </strong>{" "}
                  ({eighteenthStats.totalHours.toLocaleString()} hours)
                </span>
              </div>
            </div>
          )}
        </section>

        {/* CUSTOM COUNTDOWNS SECTION */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Your Custom Countdowns
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Exams, trips, festivals, ya kisi bhi khaas din ka countdown
              banayein.
            </p>
          </div>

          {loadingCountdowns ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-56 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
                />
              ))}
            </div>
          ) : countdowns.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-3">
              <Calendar className="mx-auto h-9 w-9 text-slate-500" />
              <h3 className="text-base font-semibold text-slate-200">
                Abhi koi custom countdown nahi hai
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                &ldquo;New Countdown&rdquo; par click karke apna pehla event
                aur photo add karein.
              </p>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
              >
                <Plus className="h-4 w-4" />
                <span>Create Countdown</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {countdowns.map((item) => {
                const cat = getCategoryConfig(item.category);
                const CatIcon = cat.Icon;
                const cd = getSimpleCountdown(now, item.targetDate);
                const parsedDate = item.targetDate
                  ? new Date(item.targetDate)
                  : null;

                return (
                  <article
                    key={item.id}
                    className={`group overflow-hidden rounded-2xl border ${cat.border} bg-gradient-to-b ${cat.gradient} bg-slate-900 flex flex-col justify-between shadow-lg`}
                  >
                    <div>
                      {item.image && (
                        <div className="h-36 w-full overflow-hidden border-b border-white/10">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                          />
                        </div>
                      )}

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badge}`}
                          >
                            <CatIcon className="h-3.5 w-3.5" />
                            {cat.label}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(item)}
                              title="Edit"
                              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCountdown(item.id)}
                              title="Delete"
                              className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-white line-clamp-1">
                          {item.title}
                        </h3>

                        {item.note && (
                          <p className="mt-1 text-xs text-slate-300/80 line-clamp-2">
                            {item.note}
                          </p>
                        )}

                        {cd.isPast ? (
                          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2.5 text-center text-sm font-semibold text-emerald-200">
                            Event reached!
                          </div>
                        ) : (
                          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                            {[
                              { label: "Days", val: cd.days },
                              { label: "Hrs", val: pad2(cd.hours) },
                              { label: "Min", val: pad2(cd.minutes) },
                              { label: "Sec", val: pad2(cd.seconds) },
                            ].map((box) => (
                              <div
                                key={box.label}
                                className="rounded-xl bg-slate-950/75 border border-white/10 py-2"
                              >
                                <div className="text-base sm:text-lg font-bold text-white tabular-nums">
                                  {box.val}
                                </div>
                                <div className="text-[10px] uppercase text-slate-400">
                                  {box.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-white/10 bg-slate-950/40 px-5 py-2.5 text-[11px] text-slate-400">
                      {parsedDate && !isNaN(parsedDate.getTime())
                        ? `Target: ${parsedDate.toLocaleString()}`
                        : "Target date set"}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ADD / EDIT COUNTDOWN MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                {editingId ? "Edit Countdown" : "Create New Countdown"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveCountdown} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Board Exams, Trip, Launch Day"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category Theme
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Koi chhota note ya reminder..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Cover Photo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition">
                    <ImageIcon className="h-4 w-4 text-indigo-400" />
                    <span>
                      {uploadingImage ? "Processing..." : "Choose Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  {imageBase64 && (
                    <button
                      type="button"
                      onClick={() => setImageBase64("")}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Remove image
                    </button>
                  )}
                </div>

                {imageBase64 && (
                  <img
                    src={imageBase64}
                    alt="Preview"
                    className="mt-3 h-28 w-full rounded-xl object-cover border border-slate-700"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEvent || uploadingImage}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
                >
                  {savingEvent ? "Saving..." : "Save Countdown"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. ROOT APP
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-sm">
        Loading Countdown by Sattari...
      </div>
    );
  }

  return (
    <>
      {user ? (
        <Dashboard user={user} onOpenShare={() => setShareOpen(true)} />
      ) : (
        <AuthScreen onOpenShare={() => setShareOpen(true)} />
      )}
      <ShareModal isOpen={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}