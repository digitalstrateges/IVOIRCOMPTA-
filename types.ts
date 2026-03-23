
export type TransactionType = 'sale' | 'purchase' | 'expense' | 'credit_repayment' | 'supplier_payment' | 'loyalty_reward';
export type UserRole = 'owner' | 'manager' | 'cashier' | 'inventory_manager' | 'accountant';
export type BusinessType = 'boutique' | 'restaurant' | 'hotel' | 'pharmacy' | 'supermarket' | 'warehouse' | 'general';
export type AppMode = 'simple' | 'advanced';
export type AppLanguage = 'fr' | 'en' | 'ar' | 'dyu' | 'bci' | 'goa' | 'any' | 'sen' | 'fuc' | 'ha' | 'mo' | 'bam' | 'kou';
export type PaymentMethod = 'Espèces' | 'Wave' | 'Orange Money' | 'MTN Money' | 'Moov Money' | 'Carte Bancaire' | 'Chèque' | 'Virement';

export interface SocialLinks {
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
}

export interface ReceiptConfig {
  headerNote: string;
  footerNote: string;
  color: string;
  showLogo: boolean;
  logoSize: number;
  showQR: boolean;
  phone?: string;
  address?: string;
  socialLinks: SocialLinks;
}

export interface PaymentConfig {
  waveQr?: string;
  orangeMoneyQr?: string;
  mtnMoneyQr?: string;
  moovMoneyQr?: string;
  cinetPayApiKey?: string;
}

export interface UserLearningProfile {
  lastTopics: string[];
  preferredLanguage: AppLanguage;
  appMode: AppMode;
  commonActions: Record<string, number>;
  businessPatterns: string[];
  autoOptimizerEnabled: boolean;
}

export interface SecurityProfile {
  recoveryWords: string[];
  ownerPin: string;
  isSetup: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  purchasePrice: number;
  stock: number;
  minStock: number;
  unit: string;
  category: string;
  sku: string;
  supplierId?: string;
  image?: string;
  expiryDate?: string;
  lastUpdated: string;
  tags: string[];
  stockHistory: StockHistory[];
}

export interface StockHistory {
  id: string;
  productId: string;
  amount: number;
  previousStock: number;
  newStock: number;
  action: 'add' | 'remove' | 'sale' | 'purchase';
  date: string;
  userId: string;
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  businessName: string;
  businessType: BusinessType;
  location: string;
  logo?: string;
  receiptConfig: ReceiptConfig;
  paymentConfig: PaymentConfig;
  learningProfile: UserLearningProfile;
  securityProfile: SecurityProfile;
  onboardingCompleted: boolean;
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string;
  paymentMethod: PaymentMethod | string;
  items?: { productId: string; name: string; qty: number; price: number }[];
  staffName?: string;
  customerId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
  totalSpent: number;
  lastVisit: string;
  notes?: string;
}

export interface PushNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'sale' | 'security' | 'stock' | 'system';
  amount?: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: UserRole;
  allowedTabs: string[];
  accessCode: string;
  isActive: boolean;
}

export interface StaffTask {
  id: string;
  title: string;
  status: 'pending' | 'completed';
  assignedTo?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details?: string;
}

export interface Debt {
  id: string;
  customerName: string;
  amount: number;
  remainingAmount: number;
  status: 'pending' | 'paid';
  date: string;
  dueDate?: string;
  description: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  category: string;
  address: string;
  totalBusiness: number;
  balance: number;
  preferredPaymentMethod?: PaymentMethod | string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 image data
}
