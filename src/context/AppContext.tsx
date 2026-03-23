/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, onSnapshot } from 'firebase/firestore';
import { UserProfile, Transaction, Product, StaffMember, PushNotification, Debt, Supplier, Customer } from '../types';

interface AppContextType {
  user: UserProfile | null;
  isAuth: boolean;
  isAuthReady: boolean;
  transactions: Transaction[];
  products: Product[];
  staff: StaffMember[];
  notifications: PushNotification[];
  debts: Debt[];
  suppliers: Supplier[];
  customers: Customer[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUser(userSnap.data() as UserProfile);
          setIsAuth(true);
        }
      } else {
        setUser(null);
        setIsAuth(false);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (isAuth && auth.currentUser) {
      const uid = auth.currentUser.uid;
      const unsubProducts = onSnapshot(collection(db, 'users', uid, 'products'), (snap) => setProducts(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Product)));
      // ... Add other listeners here ...
      return () => { unsubProducts(); };
    }
  }, [isAuth]);

  return (
    <AppContext.Provider value={{ user, isAuth, isAuthReady, transactions, products, staff, notifications, debts, suppliers, customers }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
