/**
 * Firebase Auth (Google Sign-In) + Cloud Firestore real-time cross-device sync
 * for Ôn Tiếng Anh Tu Tiên (ToiecDauRa).
 *
 * Syncs all 3 localStorage keys:
 *  - tutien_eng_v1_state (STORAGE_KEY): answers, streaks, realms, error stats, settings
 *  - tanh_gongfa_progress_v1 (GONGFA_STORAGE_KEY): gongfa drill progress
 *  - tanh_personal_note_v1 (PERSONAL_NOTE_KEY): personal study notes
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAf_sTlaSsUHBoVmgpVEO1arJBBoXklpNc",
  authDomain: "toiec-daura-app.firebaseapp.com",
  projectId: "toiec-daura-app",
  storageBucket: "toiec-daura-app.firebasestorage.app",
  messagingSenderId: "436083242850",
  appId: "1:436083242850:web:afc8d01a784dee74541e3b"
};

const SYNC_META_KEY = "tanh_cloud_sync_updated_at";
const CLIENT_ID = `cli_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function safeParseJson(raw, fallback = null) {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function getLocalUpdatedAt() {
  const n = Number(localStorage.getItem(SYNC_META_KEY));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function setLocalUpdatedAt(ts) {
  try {
    localStorage.setItem(SYNC_META_KEY, String(Math.floor(ts)));
  } catch {
    // ignore
  }
}

function hasProgressData(stateObj, gongfaObj, noteStr) {
  if (stateObj && typeof stateObj === "object") {
    if (Array.isArray(stateObj.attempts) && stateObj.attempts.length > 0) return true;
    if (stateObj.originalStates && Object.keys(stateObj.originalStates).length > 0) return true;
    if (stateObj.variantStates && Object.keys(stateObj.variantStates).length > 0) return true;
  }
  if (gongfaObj && typeof gongfaObj === "object" && Object.keys(gongfaObj).length > 0) return true;
  if (typeof noteStr === "string" && noteStr.trim().length > 0) return true;
  return false;
}

/**
 * Merge local and remote app state so no right/wrong attempts are lost
 * when switching between devices or practicing offline.
 */
function mergeStates(localRaw, remoteRaw, localTs, remoteTs) {
  const local = safeParseJson(localRaw);
  const remote = safeParseJson(remoteRaw);
  if (!local && !remote) return null;
  if (!local) return remoteRaw;
  if (!remote) return localRaw;

  const localHas = hasProgressData(local, null, "");
  const remoteHas = hasProgressData(remote, null, "");
  if (!localHas && remoteHas) return remoteRaw;
  if (localHas && !remoteHas) return localRaw;

  const preferRemote = remoteTs >= localTs;
  const primary = preferRemote ? remote : local;
  const secondary = preferRemote ? local : remote;

  // Merge attempts idempotently by submissionKey
  const byKey = new Map();
  const addAttempt = (a) => {
    if (!a || typeof a !== "object") return;
    const key = a.submissionKey || a.attemptId;
    if (key && !byKey.has(key)) byKey.set(key, a);
  };
  for (const a of (Array.isArray(secondary.attempts) ? secondary.attempts : [])) addAttempt(a);
  for (const a of (Array.isArray(primary.attempts) ? primary.attempts : [])) addAttempt(a);

  const mergedAttempts = Array.from(byKey.values()).sort((a, b) =>
    String(a.timestamp || "").localeCompare(String(b.timestamp || ""))
  );

  const mergedProcessedKeys = {
    ...(secondary.processedSubmissionKeys || {}),
    ...(primary.processedSubmissionKeys || {})
  };
  for (const a of mergedAttempts) {
    if (a.submissionKey && a.attemptId && !mergedProcessedKeys[a.submissionKey]) {
      mergedProcessedKeys[a.submissionKey] = a.attemptId;
    }
  }

  // Merge originalStates: prefer the entry with more total attempts, tie-break with primary
  const mergedOriginal = { ...(secondary.originalStates || {}) };
  for (const [qId, pVal] of Object.entries(primary.originalStates || {})) {
    const sVal = mergedOriginal[qId];
    if (!sVal) {
      mergedOriginal[qId] = pVal;
    } else {
      const pTotal = (Number(pVal.totalCorrect) || 0) + (Number(pVal.totalWrong) || 0);
      const sTotal = (Number(sVal.totalCorrect) || 0) + (Number(sVal.totalWrong) || 0);
      mergedOriginal[qId] = pTotal >= sTotal ? pVal : sVal;
    }
  }

  // Merge variantStates similarly
  const mergedVariant = { ...(secondary.variantStates || {}) };
  for (const [vId, pVal] of Object.entries(primary.variantStates || {})) {
    const sVal = mergedVariant[vId];
    if (!sVal) {
      mergedVariant[vId] = pVal;
    } else {
      const pTotal = (Number(pVal.totalCorrect) || 0) + (Number(pVal.totalWrong) || 0);
      const sTotal = (Number(sVal.totalCorrect) || 0) + (Number(sVal.totalWrong) || 0);
      mergedVariant[vId] = pTotal >= sTotal ? pVal : sVal;
    }
  }

  const merged = {
    ...primary,
    cycleId: Math.max(Number(primary.cycleId) || 1, Number(secondary.cycleId) || 1),
    ascendedPopupShownCycles: Array.from(new Set([
      ...(Array.isArray(secondary.ascendedPopupShownCycles) ? secondary.ascendedPopupShownCycles : []),
      ...(Array.isArray(primary.ascendedPopupShownCycles) ? primary.ascendedPopupShownCycles : [])
    ])),
    originalStates: mergedOriginal,
    variantStates: mergedVariant,
    attempts: mergedAttempts,
    processedSubmissionKeys: mergedProcessedKeys,
    errorStats: {
      vocab: Math.max(Number(primary.errorStats?.vocab) || 0, Number(secondary.errorStats?.vocab) || 0),
      grammar: Math.max(Number(primary.errorStats?.grammar) || 0, Number(secondary.errorStats?.grammar) || 0),
      careless: Math.max(Number(primary.errorStats?.careless) || 0, Number(secondary.errorStats?.careless) || 0)
    }
  };

  return JSON.stringify(merged);
}

function mergeGongfa(localRaw, remoteRaw, localTs, remoteTs) {
  const local = safeParseJson(localRaw);
  const remote = safeParseJson(remoteRaw);
  if (!local && !remote) return "";
  if (!local) return remoteRaw || "";
  if (!remote) return localRaw || "";
  const primary = remoteTs >= localTs ? remote : local;
  const secondary = remoteTs >= localTs ? local : remote;
  const merged = { ...secondary };
  for (const [k, pVal] of Object.entries(primary)) {
    const sVal = merged[k];
    if (!sVal || (Number(pVal?.totalRuns) || 0) >= (Number(sVal?.totalRuns) || 0)) {
      merged[k] = pVal;
    }
  }
  return JSON.stringify(merged);
}

export function createCloudSync({
  storageKey,
  gongfaKey,
  noteKey,
  onRemoteApplied,
  onStatusChange
}) {
  const app = initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();

  let currentUser = null;
  let unsubSnapshot = null;
  let pushTimer = null;
  let isApplyingRemote = false;
  let lastSyncedHash = "";
  let status = { state: "signed-out", label: "Đăng nhập đồng bộ", user: null, error: null };

  function emitStatus(next) {
    status = { ...status, ...next };
    try {
      onStatusChange?.(status);
    } catch {
      // ignore UI callback errors
    }
  }

  function readLocalPayload() {
    const stateJson = localStorage.getItem(storageKey) || "";
    const gongfaJson = localStorage.getItem(gongfaKey) || "";
    const personalNote = localStorage.getItem(noteKey) || "";
    return { stateJson, gongfaJson, personalNote };
  }

  function payloadHash(p) {
    return `${p.stateJson.length}:${p.gongfaJson.length}:${p.personalNote.length}:${p.stateJson.slice(-120)}:${p.gongfaJson.slice(-60)}:${p.personalNote.slice(-60)}`;
  }

  function applyPayloadToLocal({ stateJson, gongfaJson, personalNote, updatedAt }) {
    isApplyingRemote = true;
    try {
      if (typeof stateJson === "string" && stateJson.length > 0) {
        localStorage.setItem(storageKey, stateJson);
      }
      if (typeof gongfaJson === "string" && gongfaJson.length > 0) {
        localStorage.setItem(gongfaKey, gongfaJson);
      }
      if (typeof personalNote === "string") {
        localStorage.setItem(noteKey, personalNote);
      }
      if (typeof updatedAt === "number" && updatedAt > 0) {
        setLocalUpdatedAt(updatedAt);
      }
      lastSyncedHash = payloadHash(readLocalPayload());
      onRemoteApplied?.();
    } finally {
      isApplyingRemote = false;
    }
  }

  async function pushToCloud({ force = false } = {}) {
    if (!currentUser || isApplyingRemote) return false;
    const local = readLocalPayload();
    const h = payloadHash(local);
    if (!force && h === lastSyncedHash) return true;

    const now = Date.now();
    setLocalUpdatedAt(now);
    emitStatus({ state: "syncing", label: "Đang đồng bộ...", error: null });

    try {
      const ref = doc(db, "users", currentUser.uid);
      await setDoc(ref, {
        stateJson: local.stateJson,
        gongfaJson: local.gongfaJson,
        personalNote: local.personalNote,
        updatedAt: now,
        clientId: CLIENT_ID,
        schemaVersion: 1
      });
      lastSyncedHash = h;
      emitStatus({ state: "synced", label: "Đã đồng bộ", error: null });
      return true;
    } catch (err) {
      console.error("[CloudSync] push failed:", err);
      emitStatus({
        state: "error",
        label: "Lỗi đồng bộ",
        error: err?.message || "Không thể lưu lên đám mây"
      });
      return false;
    }
  }

  function schedulePush(delayMs = 500) {
    if (isApplyingRemote) return;
    setLocalUpdatedAt(Date.now());
    if (!currentUser) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushToCloud();
    }, delayMs);
  }

  async function initialSyncAndListen(user) {
    if (unsubSnapshot) {
      unsubSnapshot();
      unsubSnapshot = null;
    }
    emitStatus({ state: "syncing", label: "Đang tải dữ liệu...", user, error: null });

    const ref = doc(db, "users", user.uid);
    try {
      const snap = await getDoc(ref);
      const local = readLocalPayload();
      const localTs = getLocalUpdatedAt();

      if (!snap.exists()) {
        // First time ever: push current local progress to cloud
        await pushToCloud({ force: true });
      } else {
        const remote = snap.data() || {};
        const remoteTs = Number(remote.updatedAt) || 0;
        const mergedState = mergeStates(local.stateJson, remote.stateJson, localTs, remoteTs) || "";
        const mergedGongfa = mergeGongfa(local.gongfaJson, remote.gongfaJson, localTs, remoteTs) || "";
        const mergedNote =
          remoteTs >= localTs
            ? (remote.personalNote || local.personalNote || "")
            : (local.personalNote || remote.personalNote || "");

        const mergedTs = Math.max(localTs, remoteTs, Date.now());
        applyPayloadToLocal({
          stateJson: mergedState,
          gongfaJson: mergedGongfa,
          personalNote: mergedNote,
          updatedAt: mergedTs
        });

        // If merged result differs from remote, push merged back to cloud
        if (
          mergedState !== (remote.stateJson || "") ||
          mergedGongfa !== (remote.gongfaJson || "") ||
          mergedNote !== (remote.personalNote || "")
        ) {
          await pushToCloud({ force: true });
        } else {
          emitStatus({ state: "synced", label: "Đã đồng bộ", user, error: null });
        }
      }

      // Real-time listener for changes made on other devices
      unsubSnapshot = onSnapshot(
        ref,
        (docSnap) => {
          if (!docSnap.exists()) return;
          const data = docSnap.data();
          if (!data || data.clientId === CLIENT_ID) return;
          const remoteTs = Number(data.updatedAt) || 0;
          const localNow = readLocalPayload();
          const h = payloadHash({
            stateJson: data.stateJson || "",
            gongfaJson: data.gongfaJson || "",
            personalNote: data.personalNote || ""
          });
          if (h === payloadHash(localNow)) return;

          applyPayloadToLocal({
            stateJson: data.stateJson || "",
            gongfaJson: data.gongfaJson || "",
            personalNote: data.personalNote || "",
            updatedAt: remoteTs
          });
          emitStatus({ state: "synced", label: "Đã cập nhật từ máy khác", user, error: null });
        },
        (err) => {
          console.error("[CloudSync] snapshot error:", err);
          emitStatus({ state: "error", label: "Mất kết nối sync", user, error: err?.message });
        }
      );
    } catch (err) {
      console.error("[CloudSync] initial sync failed:", err);
      emitStatus({
        state: "error",
        label: "Lỗi kết nối Cloud",
        user,
        error: err?.message || "Không thể kết nối Firestore"
      });
    }
  }

  async function signIn() {
    emitStatus({ state: "syncing", label: "Đang đăng nhập...", error: null });
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code = err?.code || "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        await signInWithRedirect(auth, provider);
        return;
      }
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        emitStatus({ state: "signed-out", label: "Đăng nhập đồng bộ", user: null, error: null });
        return;
      }
      console.error("[CloudSync] signIn error:", err);
      emitStatus({
        state: "error",
        label: "Lỗi đăng nhập",
        user: null,
        error: err?.message || code
      });
      alert(`Không thể đăng nhập Google: ${err?.message || code}`);
    }
  }

  async function logout() {
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
      await pushToCloud();
    }
    if (unsubSnapshot) {
      unsubSnapshot();
      unsubSnapshot = null;
    }
    await signOut(auth);
  }

  // Handle redirect result (for mobile browsers where popup was blocked)
  getRedirectResult(auth).catch((err) => {
    console.error("[CloudSync] redirect result error:", err);
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user || null;
    if (user) {
      initialSyncAndListen(user);
    } else {
      if (unsubSnapshot) {
        unsubSnapshot();
        unsubSnapshot = null;
      }
      emitStatus({ state: "signed-out", label: "Đăng nhập đồng bộ", user: null, error: null });
    }
  });

  // Flush pending sync when switching apps or closing tab on mobile/desktop
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && pushTimer && currentUser) {
        clearTimeout(pushTimer);
        pushTimer = null;
        pushToCloud();
      }
    });
  }

  return {
    signIn,
    logout,
    schedulePush,
    pushNow: () => pushToCloud({ force: true }),
    getStatus: () => status,
    getUser: () => currentUser
  };
}
