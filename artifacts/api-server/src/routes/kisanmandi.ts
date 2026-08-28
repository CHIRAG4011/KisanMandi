import { Router, type IRouter } from "express";
import {
  AskAssistantBody,
  CreateAdminMarketBody,
  CreateListingBody,
  GetMarketParams,
  GetMarketsQueryParams,
  GetQueueParams,
  JoinQueueBody,
  LoginBody,
  PerformQueueActionBody,
  PerformQueueActionParams,
  RegisterBody,
  UpdateAdminMarketBody,
  UpdateAdminMarketParams,
  UpdateFarmerProfileBody,
  UpdateQueueStatusBody,
  UpdateQueueStatusParams,
} from "@workspace/api-zod";
import {
  crops,
  farmers,
  listings,
  markets,
  notifications,
  queue,
  transactions,
  users,
  type Farmer,
  type Listing,
  type Market,
  type QueueEntry,
} from "../lib/kisanmandi-data";

const router: IRouter = Router();
let activeUserId = 1;

const currentFarmer = () =>
  farmers.find((farmer) => farmer.id === activeUserId) ?? farmers[0];
const marketById = (id: number) => markets.find((market) => market.id === id);
const marketIdByName = (name: string) =>
  markets.find((market) => market.name === name)?.id;

const farmerView = (farmer: Farmer) => ({
  ...farmer,
  cropListings: listings.filter((listing) => listing.farmerName === farmer.name)
    .length,
  queueStatus:
    queue.find(
      (entry) => entry.farmerName === farmer.name && !["completed", "cancelled"].includes(entry.status),
    )?.status === "waiting"
      ? "Waiting in queue"
      : farmer.queueStatus,
});

const recalculateQueue = () => {
  const activeByMarket = new Map<number, QueueEntry[]>();
  for (const entry of queue) {
    const marketId = marketIdByName(entry.market);
    if (!marketId || ["completed", "cancelled", "skipped"].includes(entry.status)) {
      continue;
    }
    const entries = activeByMarket.get(marketId) ?? [];
    entries.push(entry);
    activeByMarket.set(marketId, entries);
  }

  for (const entries of activeByMarket.values()) {
    entries.sort((a, b) => {
      if (a.status === "processing") return -1;
      if (b.status === "processing") return 1;
      return b.priority - a.priority || a.joinedAt.localeCompare(b.joinedAt);
    });
    entries.forEach((entry, index) => {
      entry.position = entry.status === "processing" ? 0 : index;
      entry.estimatedWait = entry.status === "processing" ? 0 : index * 14;
    });
  }
};

router.post("/auth/login", (req, res) => {
  const input = LoginBody.parse(req.body);
  const email = input.email.trim().toLowerCase();
  const canonicalEmail =
    email === "ravi.kumar@demo.kisanmandi.in"
      ? "farmer@kisanmandi.demo"
      : email === "operator@demo.kisanmandi.in"
        ? "admin@kisanmandi.demo"
        : email;
  const passwordMatches =
    (canonicalEmail === "farmer@kisanmandi.demo" &&
      (input.password === "Demo@123" || input.password === "demo123")) ||
    (canonicalEmail === "admin@kisanmandi.demo" &&
      (input.password === "Admin@123" || input.password === "demo123"));
  const user = users.find((candidate) => candidate.email === canonicalEmail);
  if (!user || !passwordMatches) {
    res.status(401).json({ error: "Use one of the demo credentials to continue." });
    return;
  }
  activeUserId = user.id;
  res.json({ user, demo: true });
});

router.post("/auth/register", (req, res) => {
  const input = RegisterBody.parse(req.body);
  const id = Math.max(...users.map((user) => user.id), 0) + 1;
  const farmerId = `KM-F-${1000 + id}`;
  const user = { id, name: input.name, email: input.email, role: "farmer" as const };
  users.push(user);
  activeUserId = id;
  farmers.push({
    id,
    name: input.name,
    farmerId,
    email: input.email,
    mobile: input.mobile,
    location: `${input.district}, ${input.state}`,
    state: input.state,
    district: input.district,
    village: input.village,
    farmSize: input.farmSize,
    language: input.language,
    verificationStatus: "verified",
    cropListings: 0,
    queueStatus: "No active token",
    registrationDate: "27 Aug 2026",
  });
  res.status(201).json({ user, demo: true });
});

router.get("/farmer/dashboard", (_req, res) => {
  const farmer = currentFarmer();
  const currentEntry = queue.find((entry) => entry.farmerName === farmer.name && entry.status !== "completed");
  res.json({
    farmer: farmerView(farmer),
    activeListings: listings.filter(
      (listing) => listing.farmerName === farmer.name && listing.status !== "sold",
    ).length,
    currentToken: currentEntry?.token ?? 0,
    queuePosition: currentEntry?.position ?? 0,
    selectedMarket: currentEntry?.market ?? "Choose a market",
    estimatedWait: currentEntry?.estimatedWait ?? 0,
    recentNotifications: notifications.slice(0, 3),
  });
});

router.get("/farmer/profile", (_req, res) => {
  res.json(farmerView(currentFarmer()));
});

router.put("/farmer/profile", (req, res) => {
  const input = UpdateFarmerProfileBody.parse(req.body);
  const farmer = currentFarmer();
  if (input.name) farmer.name = input.name;
  if (input.mobile) farmer.mobile = input.mobile;
  if (input.language) farmer.language = input.language;
  res.json(farmerView(farmer));
});

router.get("/crops", (_req, res) => res.json(crops));

router.get("/listings", (_req, res) => {
  res.json(listings.filter((listing) => listing.farmerName === currentFarmer().name));
});

router.post("/listings", (req, res) => {
  const input = CreateListingBody.parse(req.body);
  const listing: Listing = {
    id: Math.max(...listings.map((item) => item.id), 0) + 1,
    farmerName: currentFarmer().name,
    crop: input.crop,
    variety: input.variety,
    quantity: input.quantity,
    unit: input.unit,
    expectedPrice: input.expectedPrice,
    grade: input.grade,
    market: input.market,
    status: "active",
    harvestDate: input.harvestDate,
    notes: input.notes,
    createdAt: new Date().toISOString(),
  };
  listings.unshift(listing);
  res.status(201).json(listing);
});

router.get("/markets", (req, res) => {
  const input = GetMarketsQueryParams.parse(req.query);
  const search = input.search?.toLowerCase();
  const crop = input.crop?.toLowerCase();
  const result = markets.filter((market) => {
    const matchesSearch =
      !search ||
      `${market.name} ${market.location} ${market.district}`
        .toLowerCase()
        .includes(search);
    const matchesCrop =
      !crop || market.supportedCrops.some((supported) => supported.toLowerCase() === crop);
    return matchesSearch && matchesCrop;
  });
  res.json(result);
});

router.get("/markets/:id", (req, res) => {
  const { id } = GetMarketParams.parse(req.params);
  const market = marketById(id);
  if (!market) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  res.json(market);
});

router.post("/queue/join", (req, res) => {
  const input = JoinQueueBody.parse(req.body);
  const listing = listings.find((item) => item.id === input.listingId);
  const market = marketById(input.marketId);
  if (!listing || !market) {
    res.status(404).json({ error: "Listing or market not found" });
    return;
  }
  const priority = input.priorityCategory === "Scheduled arrival" ? 90 : input.priorityCategory === "Perishable crop" ? 84 : 72;
  const entry: QueueEntry = {
    id: Math.max(...queue.map((item) => item.id), 0) + 1,
    token: Math.max(...queue.map((item) => item.token), 120) + 1,
    farmerName: currentFarmer().name,
    crop: listing.crop,
    quantity: listing.quantity,
    unit: listing.unit,
    market: market.name,
    priority,
    priorityCategory: input.priorityCategory,
    status: "waiting",
    position: 0,
    estimatedWait: 0,
    joinedAt: new Date().toISOString(),
  };
  listing.status = "queued";
  queue.push(entry);
  recalculateQueue();
  notifications.unshift({
    id: Math.max(...notifications.map((item) => item.id), 0) + 1,
    title: `Token #${entry.token} has been generated`,
    body: `${market.name} has confirmed your selling request.`,
    time: "Just now",
    unread: true,
    type: "token",
  });
  res.status(201).json(entry);
});

router.get("/queue/my-position", (_req, res) => {
  recalculateQueue();
  const farmer = currentFarmer();
  const entry = queue.find((item) => item.farmerName === farmer.name && !["completed", "cancelled"].includes(item.status));
  const activeMarket = entry ? marketById(marketIdByName(entry.market) ?? 0) : undefined;
  res.json({
    token: entry?.token ?? 0,
    position: entry?.position ?? 0,
    farmersAhead: Math.max((entry?.position ?? 1) - 1, 0),
    estimatedWait: entry?.estimatedWait ?? 0,
    currentlyServing: queue.find((item) => item.market === entry?.market && item.status === "processing")?.token ?? 0,
    market: entry?.market ?? "No market selected",
    status: entry?.status ?? "none",
    ...(activeMarket ? { marketStatus: activeMarket.status } : {}),
  });
});

router.get("/queue/:marketId", (req, res) => {
  const { marketId } = GetQueueParams.parse(req.params);
  const market = marketById(marketId);
  if (!market) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  res.json(queue.filter((entry) => entry.market === market.name));
});

router.put("/queue/:id/status", (req, res) => {
  const { id } = UpdateQueueStatusParams.parse(req.params);
  const input = UpdateQueueStatusBody.parse(req.body);
  const entry = queue.find((item) => item.id === id);
  if (!entry) {
    res.status(404).json({ error: "Queue entry not found" });
    return;
  }
  entry.status = input.status;
  recalculateQueue();
  res.json(entry);
});

router.get("/transactions", (_req, res) => res.json(transactions));
router.get("/notifications", (_req, res) => res.json(notifications));

router.get("/admin/dashboard", (_req, res) => {
  const activeQueue = queue.filter((entry) => !["completed", "cancelled", "skipped"].includes(entry.status));
  res.json({
    totalFarmers: 12540,
    activeListings: 3240 + listings.filter((listing) => listing.status === "active").length,
    activeMarkets: markets.filter((market) => market.status !== "closed").length,
    farmersInQueue: 426 + activeQueue.length,
    todaysTransactions: 1840000,
    totalVolume: 1840000,
    weeklyQueue: [
      { day: "Mon", farmers: 382, completed: 344 },
      { day: "Tue", farmers: 418, completed: 390 },
      { day: "Wed", farmers: 401, completed: 369 },
      { day: "Thu", farmers: 426, completed: 388 },
      { day: "Fri", farmers: 452, completed: 410 },
      { day: "Sat", farmers: 468, completed: 434 },
      { day: "Sun", farmers: 426, completed: 397 },
    ],
  });
});

router.get("/admin/farmers", (_req, res) => res.json(farmers.map(farmerView)));
router.get("/admin/listings", (_req, res) => res.json(listings));
router.get("/admin/markets", (_req, res) => res.json(markets));

router.post("/admin/markets", (req, res) => {
  const input = CreateAdminMarketBody.parse(req.body);
  const market: Market = {
    id: Math.max(...markets.map((item) => item.id), 0) + 1,
    name: input.name,
    location: input.location,
    district: input.district,
    state: input.state,
    distance: 0,
    capacity: input.capacity,
    queueCount: 0,
    waitTime: "No wait",
    demand: "medium",
    supportedCrops: input.supportedCrops,
    status: "open",
    openHours: input.openHours,
  };
  markets.push(market);
  res.status(201).json(market);
});

router.put("/admin/markets/:id", (req, res) => {
  const { id } = UpdateAdminMarketParams.parse(req.params);
  const input = UpdateAdminMarketBody.parse(req.body);
  const market = marketById(id);
  if (!market) {
    res.status(404).json({ error: "Market not found" });
    return;
  }
  if (input.capacity !== undefined) market.capacity = input.capacity;
  if (input.status !== undefined) market.status = input.status;
  if (input.openHours !== undefined) market.openHours = input.openHours;
  res.json(market);
});

router.get("/admin/queue", (_req, res) => {
  recalculateQueue();
  res.json(queue);
});

router.post("/admin/queue/:id/action", (req, res) => {
  const { id } = PerformQueueActionParams.parse(req.params);
  const { action } = PerformQueueActionBody.parse(req.body);
  const entry = queue.find((item) => item.id === id);
  if (!entry) {
    res.status(404).json({ error: "Queue entry not found" });
    return;
  }
  const statusByAction = {
    call: "called",
    processing: "processing",
    complete: "completed",
    skip: "skipped",
    cancel: "cancelled",
  } as const;
  entry.status = statusByAction[action];
  if (action === "call") {
    notifications.unshift({
      id: Math.max(...notifications.map((item) => item.id), 0) + 1,
      title: `Token #${entry.token} — Please proceed`,
      body: `${entry.market} is ready to receive your crop.`,
      time: "Just now",
      unread: true,
      type: "queue",
    });
  }
  if (action === "complete") {
    transactions.unshift({
      id: Math.max(...transactions.map((item) => item.id), 0) + 1,
      crop: entry.crop,
      quantity: entry.quantity,
      unit: entry.unit,
      market: entry.market,
      date: "27 Aug 2026",
      price: entry.crop === "Wheat" ? 2450 : 5800,
      total: entry.quantity * (entry.crop === "Wheat" ? 2450 : 5800) / 100,
      status: "Completed",
    });
  }
  recalculateQueue();
  res.json(entry);
});

router.post("/assistant", (req, res) => {
  const { message } = AskAssistantBody.parse(req.body);
  const crop = message.toLowerCase().includes("cumin")
    ? "Cumin"
    : message.toLowerCase().includes("cotton")
      ? "Cotton"
      : "Wheat";
  const matches = markets.filter((market) => market.supportedCrops.includes(crop));
  const recommended = [...matches].sort((a, b) => b.capacity - a.capacity)[0] ?? markets[0];
  res.json({
    reply: `Based on current demo data, ${recommended.name} has ${recommended.demand} demand and approximately ${recommended.capacity}% available capacity for ${crop}. This is demo market data, not a live quote.`,
    suggestedMarket: recommended.name,
  });
});

export default router;