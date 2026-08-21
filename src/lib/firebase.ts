import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  Timestamp, 
  doc, 
  getDoc,
  setDoc,
  updateDoc,
  where,
  getDocFromServer 
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  User
} from 'firebase/auth';

const firebaseConfig = {
  projectId: "handy-library-w6d0h",
  appId: "1:532138144685:web:467970f7aa4a6706f52724",
  apiKey: "AIzaSyCkaEC0_MLRl5TD23WuKTYwI5nvSUOZB6A",
  authDomain: "handy-library-w6d0h.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-breathingexercis-8b1f17ec-44a1-4c95-a496-2cc03aaf675c",
  storageBucket: "handy-library-w6d0h.firebasestorage.app",
  messagingSenderId: "532138144685",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore with custom databaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'digant73@gmail.com';

// Standardized error handling as required by Firebase Integration Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error (hardened diagnostic):', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Firestore database connection on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Successfully validated connection to Firestore');
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    } else {
      console.warn("Firestore connectivity warning:", error);
    }
  }
}
testConnection();

export interface SharedActivity {
  id?: string;
  userEmail: string;
  timestamp: Date;
  durationSec: number;
  totalBreathsTaken: number;
  intensity: string;
  hrBefore: number;
  hrAfter: number;
  hrvBefore: number;
  hrvAfter: number;
  breathingPace: number;
  breathingType: string; // e.g. "box", "relax", "deep", etc.
  notes?: string;
  mood?: string;
}

export interface CircleUser {
  email: string;
  status: 'approved' | 'pending';
  requestedAt: Date;
}

// Check or request access approval
export async function requestUserApproval(emailStr: string): Promise<'approved' | 'pending'> {
  const email = emailStr.trim().toLowerCase();
  if (!email) return 'pending';

  // Dr. Digant is always approved automatically
  if (email === ADMIN_EMAIL) {
    try {
      const userRef = doc(db, 'users', email);
      await setDoc(userRef, {
        email,
        status: 'approved',
        requestedAt: Timestamp.now()
      }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${email}`);
    }
    return 'approved';
  }

  try {
    const userRef = doc(db, 'users', email);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return data.status || 'pending';
    } else {
      // First time registering
      const status = 'pending';
      await setDoc(userRef, {
        email,
        status,
        requestedAt: Timestamp.now()
      });
      return status;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${email}`);
    return 'pending';
  }
}

// Retrieve user status
export async function getUserStatus(emailStr: string): Promise<'approved' | 'pending' | null> {
  const email = emailStr.trim().toLowerCase();
  if (!email) return null;
  if (email === ADMIN_EMAIL) return 'approved';

  try {
    const userRef = doc(db, 'users', email);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data().status || 'pending';
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${email}`);
    return null;
  }
}

// Fetch all users (Admin only)
export async function fetchAllUsers(): Promise<CircleUser[]> {
  try {
    const usersCol = collection(db, 'users');
    const q = query(usersCol, orderBy('requestedAt', 'desc'), limit(200));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(docSnap => {
      const data = docSnap.data();
      return {
        email: data.email || docSnap.id,
        status: data.status || 'pending',
        requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt.toDate() : new Date()
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
    return [];
  }
}

// Approve user (Admin only)
export async function approveUser(emailStr: string): Promise<boolean> {
  const email = emailStr.trim().toLowerCase();
  try {
    const userRef = doc(db, 'users', email);
    await updateDoc(userRef, {
      status: 'approved'
    });
    console.log(`User ${email} approved successfully`);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${email}`);
    return false;
  }
}

// Save a session to Firestore
export async function saveActivity(activity: Omit<SharedActivity, 'timestamp'>) {
  try {
    const activityCol = collection(db, 'activities');
    await addDoc(activityCol, {
      ...activity,
      userEmail: activity.userEmail.toLowerCase(),
      timestamp: Timestamp.now()
    });
    console.log('Activity saved to Firestore successfully');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'activities');
  }
}

// Fetch recent activities from Firestore
// If currentEmail is not the admin, only query their own activities
export async function fetchRecentActivities(limitCount = 50, currentEmail?: string): Promise<SharedActivity[]> {
  try {
    const activityCol = collection(db, 'activities');
    const email = currentEmail?.trim().toLowerCase();

    let q;
    if (email && email !== ADMIN_EMAIL) {
      // Filter by user's own email. To avoid compound index issues with orderBy, we filter first, then sort in-memory
      q = query(activityCol, where('userEmail', '==', email), limit(limitCount));
    } else {
      // Admin sees everything ordered by timestamp
      q = query(activityCol, orderBy('timestamp', 'desc'), limit(limitCount));
    }

    const snapshot = await getDocs(q);
    
    const results = snapshot.docs.map(docSnap => {
      const data = docSnap.data() as any;
      return {
        id: docSnap.id,
        userEmail: data.userEmail || 'Anonymous Friend',
        timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date(),
        durationSec: data.durationSec || 0,
        totalBreathsTaken: data.totalBreathsTaken || 0,
        intensity: data.intensity || 'medium',
        hrBefore: data.hrBefore || 72,
        hrAfter: data.hrAfter || 64,
        hrvBefore: data.hrvBefore || 45,
        hrvAfter: data.hrvAfter || 52,
        breathingPace: data.breathingPace || 5.5,
        breathingType: data.breathingType || 'box',
        notes: data.notes || '',
        mood: data.mood || ''
      };
    });

    // Always sort in-memory by timestamp descending to guarantee correct order
    return results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activities');
    return [];
  }
}

// Authentication Helpers
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
}

export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
  }
}
