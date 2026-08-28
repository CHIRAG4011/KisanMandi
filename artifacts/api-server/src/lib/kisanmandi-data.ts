export type Role = "farmer" | "admin" | "buyer";
export type MarketStatus = "open" | "busy" | "closed";
export type QueueStatus =
  | "completed"
  | "processing"
  | "waiting"
  | "called"
  | "skipped"
  | "cancelled";

export interface DemoUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Farmer {
  id: number;
  name: string;
  farmerId: string;
  email: string;
  mobile: string;
  location: string;
  state: string;
  district: string;
  village: string;
  farmSize?: number;
  language?: string;
  verificationStatus: "verified" | "pending" | "suspended";
  cropListings: number;
  queueStatus: string;
  registrationDate: string;
}

export interface Crop {
  id: number;
  name: string;
  varieties: string[];
}

export interface Market {
  id: number;
  name: string;
  location: string;
  district: string;
  state: string;
  distance: number;
  capacity: number;
  queueCount: number;
  waitTime: string;
  demand: "high" | "medium" | "low";
  supportedCrops: string[];
  status: MarketStatus;
  openHours: string;
}

export interface Listing {
  id: number;
  farmerName: string;
  crop: string;
  variety: string;
  quantity: number;
  unit: string;
  expectedPrice: number;
  grade: string;
  market: string;
  status: "active" | "queued" | "sold" | "draft";
  harvestDate: string;
  notes?: string;
  createdAt: string;
}

export interface QueueEntry {
  id: number;
  token: number;
  farmerName: string;
  crop: string;
  quantity: number;
  unit: string;
  market: string;
  priority: number;
  priorityCategory: string;
  status: QueueStatus;
  position: number;
  estimatedWait: number;
  joinedAt: string;
}

export interface Transaction {
  id: number;
  crop: string;
  quantity: number;
  unit: string;
  market: string;
  date: string;
  price: number;
  total: number;
  status: string;
}

export interface Notification {
  id: number;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  type: string;
}

const daysAgo = (days: number) => {
  const date = new Date("2026-08-27T08:30:00+05:30");
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

export const users: DemoUser[] = [
  { id: 1, name: "Ramesh Patel", email: "farmer@kisanmandi.demo", role: "farmer" },
  { id: 2, name: "Mandi Operations", email: "admin@kisanmandi.demo", role: "admin" },
];

export const farmers: Farmer[] = [
  {
    id: 1,
    name: "Ramesh Patel",
    farmerId: "KM-F-1024",
    email: "farmer@kisanmandi.demo",
    mobile: "+91 98765 43210",
    location: "Ahmedabad, Gujarat",
    state: "Gujarat",
    district: "Ahmedabad",
    village: "Bavla",
    farmSize: 12.5,
    language: "English",
    verificationStatus: "verified",
    cropListings: 3,
    queueStatus: "Waiting at Ahmedabad Agricultural Market",
    registrationDate: "12 Aug 2026",
  },
  ...Array.from({ length: 9 }, (_, index): Farmer => ({
    id: index + 2,
    name: [
      "Meena Devi",
      "Arjun Singh",
      "Kavita Solanki",
      "Suresh Yadav",
      "Harish Parmar",
      "Nita Chauhan",
      "Vijay Rathod",
      "Bhavna Patel",
      "Mohan Thakor",
    ][index],
    farmerId: `KM-F-${1025 + index}`,
    email: `farmer${index + 2}@kisanmandi.demo`,
    mobile: `+91 98${String(76543211 + index).slice(0, 8)}`,
    location: ["Mehsana, Gujarat", "Rajkot, Gujarat", "Kheda, Gujarat"][index % 3],
    state: "Gujarat",
    district: ["Mehsana", "Rajkot", "Kheda"][index % 3],
    village: ["Unjha", "Gondal", "Nadiad"][index % 3],
    farmSize: 6 + index * 0.75,
    language: index % 2 ? "Hindi" : "Gujarati",
    verificationStatus: index === 4 ? "pending" : "verified",
    cropListings: 1 + (index % 3),
    queueStatus: index < 5 ? "In queue" : "No active token",
    registrationDate: `${String(10 + index).padStart(2, "0")} Aug 2026`,
  })),
];

export const crops: Crop[] = [
  { id: 1, name: "Wheat", varieties: ["Lokwan", "Sharbati", "Durum"] },
  { id: 2, name: "Cotton", varieties: ["Bunny Bt", "Shankar-6", "Desi"] },
  { id: 3, name: "Groundnut", varieties: ["Bold", "Java", "TG-37A"] },
  { id: 4, name: "Cumin", varieties: ["Gujarat Cumin-1", "GC-4", "Local"] },
  { id: 5, name: "Castor", varieties: ["GCH-7", "DCH-177", "Local"] },
];

export const markets: Market[] = [
  {
    id: 1,
    name: "Ahmedabad Agricultural Market",
    location: "Ahmedabad, Gujarat",
    district: "Ahmedabad",
    state: "Gujarat",
    distance: 18,
    capacity: 72,
    queueCount: 46,
    waitTime: "2 hours",
    demand: "high",
    supportedCrops: ["Wheat", "Cotton", "Groundnut", "Castor"],
    status: "open",
    openHours: "06:00 – 20:00",
  },
  {
    id: 2,
    name: "Unjha Spice Market",
    location: "Unjha, Gujarat",
    district: "Mehsana",
    state: "Gujarat",
    distance: 54,
    capacity: 88,
    queueCount: 18,
    waitTime: "45 min",
    demand: "high",
    supportedCrops: ["Cumin", "Wheat", "Castor"],
    status: "open",
    openHours: "07:00 – 19:00",
  },
  {
    id: 3,
    name: "Rajkot Main Mandi",
    location: "Rajkot, Gujarat",
    district: "Rajkot",
    state: "Gujarat",
    distance: 112,
    capacity: 61,
    queueCount: 72,
    waitTime: "3 hours",
    demand: "medium",
    supportedCrops: ["Groundnut", "Cotton", "Wheat"],
    status: "busy",
    openHours: "06:30 – 18:30",
  },
  {
    id: 4,
    name: "Kheda Farmers Market",
    location: "Nadiad, Gujarat",
    district: "Kheda",
    state: "Gujarat",
    distance: 76,
    capacity: 79,
    queueCount: 32,
    waitTime: "1 hour 20 min",
    demand: "medium",
    supportedCrops: ["Wheat", "Cotton", "Castor"],
    status: "open",
    openHours: "06:00 – 19:00",
  },
  {
    id: 5,
    name: "Mehsana APMC",
    location: "Mehsana, Gujarat",
    district: "Mehsana",
    state: "Gujarat",
    distance: 42,
    capacity: 93,
    queueCount: 11,
    waitTime: "30 min",
    demand: "low",
    supportedCrops: ["Wheat", "Cumin", "Groundnut"],
    status: "open",
    openHours: "06:00 – 18:00",
  },
];

export const listings: Listing[] = [
  { id: 1, farmerName: "Ramesh Patel", crop: "Wheat", variety: "Lokwan", quantity: 5000, unit: "KG", expectedPrice: 2450, grade: "A", market: "Ahmedabad Agricultural Market", status: "queued", harvestDate: "2026-08-22", notes: "Clean, sun-dried grain.", createdAt: daysAgo(2) },
  { id: 2, farmerName: "Ramesh Patel", crop: "Cotton", variety: "Shankar-6", quantity: 1200, unit: "KG", expectedPrice: 7100, grade: "A", market: "Rajkot Main Mandi", status: "active", harvestDate: "2026-08-20", createdAt: daysAgo(4) },
  { id: 3, farmerName: "Ramesh Patel", crop: "Groundnut", variety: "Bold", quantity: 2500, unit: "KG", expectedPrice: 5850, grade: "B", market: "Kheda Farmers Market", status: "active", harvestDate: "2026-08-19", createdAt: daysAgo(5) },
  { id: 4, farmerName: "Meena Devi", crop: "Cumin", variety: "GC-4", quantity: 800, unit: "KG", expectedPrice: 21500, grade: "A", market: "Unjha Spice Market", status: "queued", harvestDate: "2026-08-23", createdAt: daysAgo(1) },
  { id: 5, farmerName: "Arjun Singh", crop: "Wheat", variety: "Sharbati", quantity: 7200, unit: "KG", expectedPrice: 2680, grade: "A", market: "Mehsana APMC", status: "active", harvestDate: "2026-08-18", createdAt: daysAgo(6) },
  { id: 6, farmerName: "Kavita Solanki", crop: "Cotton", variety: "Bunny Bt", quantity: 1800, unit: "KG", expectedPrice: 6950, grade: "B", market: "Ahmedabad Agricultural Market", status: "active", harvestDate: "2026-08-21", createdAt: daysAgo(3) },
  { id: 7, farmerName: "Suresh Yadav", crop: "Groundnut", variety: "Java", quantity: 3400, unit: "KG", expectedPrice: 5650, grade: "A", market: "Rajkot Main Mandi", status: "queued", harvestDate: "2026-08-16", createdAt: daysAgo(8) },
  { id: 8, farmerName: "Harish Parmar", crop: "Castor", variety: "GCH-7", quantity: 2200, unit: "KG", expectedPrice: 6100, grade: "A", market: "Kheda Farmers Market", status: "active", harvestDate: "2026-08-17", createdAt: daysAgo(7) },
  { id: 9, farmerName: "Nita Chauhan", crop: "Wheat", variety: "Lokwan", quantity: 4500, unit: "KG", expectedPrice: 2420, grade: "B", market: "Ahmedabad Agricultural Market", status: "sold", harvestDate: "2026-08-12", createdAt: daysAgo(10) },
  { id: 10, farmerName: "Vijay Rathod", crop: "Cumin", variety: "Local", quantity: 650, unit: "KG", expectedPrice: 20500, grade: "A", market: "Unjha Spice Market", status: "active", harvestDate: "2026-08-15", createdAt: daysAgo(9) },
];

export const queue: QueueEntry[] = [
  { id: 1, token: 121, farmerName: "Mohan Thakor", crop: "Cotton", quantity: 1800, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 92, priorityCategory: "Scheduled arrival", status: "completed", position: 0, estimatedWait: 0, joinedAt: daysAgo(1) },
  { id: 2, token: 122, farmerName: "Bhavna Patel", crop: "Groundnut", quantity: 2500, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 88, priorityCategory: "Perishable crop", status: "completed", position: 0, estimatedWait: 0, joinedAt: daysAgo(1) },
  { id: 3, token: 123, farmerName: "Suresh Yadav", crop: "Groundnut", quantity: 3400, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 84, priorityCategory: "Standard", status: "completed", position: 0, estimatedWait: 0, joinedAt: daysAgo(1) },
  { id: 4, token: 124, farmerName: "Kavita Solanki", crop: "Cotton", quantity: 1800, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 82, priorityCategory: "Standard", status: "processing", position: 1, estimatedWait: 0, joinedAt: daysAgo(1) },
  { id: 5, token: 125, farmerName: "Harish Parmar", crop: "Castor", quantity: 2200, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 78, priorityCategory: "Standard", status: "waiting", position: 2, estimatedWait: 14, joinedAt: daysAgo(1) },
  { id: 6, token: 126, farmerName: "Vijay Rathod", crop: "Cumin", quantity: 650, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 75, priorityCategory: "Standard", status: "waiting", position: 3, estimatedWait: 28, joinedAt: daysAgo(1) },
  { id: 7, token: 127, farmerName: "Ramesh Patel", crop: "Wheat", quantity: 5000, unit: "KG", market: "Ahmedabad Agricultural Market", priority: 72, priorityCategory: "Standard", status: "waiting", position: 4, estimatedWait: 42, joinedAt: daysAgo(1) },
  { id: 8, token: 128, farmerName: "Meena Devi", crop: "Cumin", quantity: 800, unit: "KG", market: "Unjha Spice Market", priority: 90, priorityCategory: "Scheduled arrival", status: "waiting", position: 1, estimatedWait: 15, joinedAt: daysAgo(1) },
];

export const transactions: Transaction[] = [
  { id: 1, crop: "Wheat", quantity: 5000, unit: "KG", market: "Ahmedabad Agricultural Market", date: "18 Aug 2026", price: 2450, total: 122500, status: "Completed" },
  { id: 2, crop: "Cotton", quantity: 900, unit: "KG", market: "Mehsana APMC", date: "02 Aug 2026", price: 7050, total: 63450, status: "Completed" },
  { id: 3, crop: "Groundnut", quantity: 2100, unit: "KG", market: "Kheda Farmers Market", date: "26 Jul 2026", price: 5720, total: 120120, status: "Completed" },
];

export const notifications: Notification[] = [
  { id: 1, title: "Your token has been generated", body: "Token #127 is confirmed at Ahmedabad Agricultural Market.", time: "8 min ago", unread: true, type: "token" },
  { id: 2, title: "You are now 4th in the queue", body: "The market team is serving token #124.", time: "24 min ago", unread: true, type: "queue" },
  { id: 3, title: "Market demand is high", body: "Ahmedabad Agricultural Market currently has high demand for wheat.", time: "Yesterday", unread: false, type: "market" },
  { id: 4, title: "Transaction completed", body: "Your wheat sale from 18 Aug has been recorded.", time: "9 days ago", unread: false, type: "transaction" },
];

export let nextListingId = 11;
export let nextQueueId = 9;
export let nextToken = 129;
export let nextMarketId = 6;