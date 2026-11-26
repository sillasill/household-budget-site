// Seed data for the Hartley household budget.
// A fictional family: Maya Hartley (primary-school teacher), Daniel Hartley
// (electrician), and their children Sofia (9) and Noah (6). All figures are
// in US dollars and describe November 2026, the household's current month.
// Nothing here is copied from a real site: names, places and numbers are
// invented for this budget tracker.

export const HOUSEHOLD = {
  name: 'The Hartley Household',
  members: [
    { name: 'Maya Hartley', role: 'Primary-school teacher' },
    { name: 'Daniel Hartley', role: 'Electrician' },
    { name: 'Sofia Hartley', role: 'Age 9, Year 4 pupil' },
    { name: 'Noah Hartley', role: 'Age 6, Year 1 pupil' },
  ],
  monthLabel: 'November 2026',
  openingBalance: 5230.0,
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#0f766e' },
  { id: 'groceries', label: 'Groceries', color: '#65a30d' },
  { id: 'utilities', label: 'Utilities', color: '#0284c7' },
  { id: 'transport', label: 'Transport', color: '#7c3aed' },
  { id: 'dining', label: 'Dining Out', color: '#ea580c' },
  { id: 'entertainment', label: 'Entertainment', color: '#db2777' },
  { id: 'health', label: 'Health', color: '#dc2626' },
  { id: 'kids', label: 'Kids & School', color: '#0891b2' },
  { id: 'shopping', label: 'Shopping', color: '#ca8a04' },
  { id: 'income', label: 'Income', color: '#059669' },
];

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#64748b';
}

// Monthly budget targets per spending category, in dollars.
export const SEED_BUDGETS = {
  housing: 1850,
  groceries: 720,
  utilities: 310,
  transport: 380,
  dining: 240,
  entertainment: 180,
  health: 220,
  kids: 300,
  shopping: 260,
};

// One row per money movement. Positive amount = money in, negative = money out.
// Dates are ISO dates inside November 2026, in the order they happened.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Maya Hartley — salary, Riverside Elementary', category: 'income', amount: 3850.0 },
  { id: 't02', date: '2026-11-01', description: 'Daniel Hartley — salary, BrightSpark Electric', category: 'income', amount: 4200.0 },
  { id: 't03', date: '2026-11-01', description: 'Rent — Maple Court Apartments', category: 'housing', amount: -1650.0 },
  { id: 't04', date: '2026-11-02', description: 'GreenMart — weekly shop', category: 'groceries', amount: -148.62 },
  { id: 't05', date: '2026-11-03', description: 'Fuel — Shell on Route 9', category: 'transport', amount: -52.4 },
  { id: 't06', date: '2026-11-04', description: 'BrightBean — coffee and pastries', category: 'dining', amount: -18.75 },
  { id: 't07', date: '2026-11-05', description: 'City Power — electricity bill', category: 'utilities', amount: -132.1 },
  { id: 't08', date: '2026-11-06', description: 'School lunch top-up — Sofia and Noah', category: 'kids', amount: -45.0 },
  { id: 't09', date: '2026-11-07', description: 'GreenMart — weekly shop', category: 'groceries', amount: -132.85 },
  { id: 't10', date: '2026-11-08', description: 'Family pizza night — Tony’s Oven', category: 'dining', amount: -46.9 },
  { id: 't11', date: '2026-11-09', description: 'Pharmacy — Noah’s allergy medicine', category: 'health', amount: -28.4 },
  { id: 't12', date: '2026-11-10', description: 'Internet — NorthLink broadband', category: 'utilities', amount: -79.0 },
  { id: 't13', date: '2026-11-11', description: 'Bus passes — Maya and Sofia', category: 'transport', amount: -64.0 },
  { id: 't14', date: '2026-11-12', description: 'Cinema — family film afternoon', category: 'entertainment', amount: -38.5 },
  { id: 't15', date: '2026-11-13', description: 'GreenMart — weekly shop', category: 'groceries', amount: -141.2 },
  { id: 't16', date: '2026-11-14', description: 'Sofia’s ballet class — term fee', category: 'kids', amount: -60.0 },
  { id: 't17', date: '2026-11-14', description: 'Daniel — weekend wiring job', category: 'income', amount: 420.0 },
  { id: 't18', date: '2026-11-15', description: 'Takeaway Thai — Siam Garden', category: 'dining', amount: -34.6 },
  { id: 't19', date: '2026-11-16', description: 'Water bill — City Water', category: 'utilities', amount: -63.8 },
  { id: 't20', date: '2026-11-17', description: 'Winter coat — Noah', category: 'shopping', amount: -74.99 },
  { id: 't21', date: '2026-11-18', description: 'Fuel — Shell on Route 9', category: 'transport', amount: -48.75 },
  { id: 't22', date: '2026-11-19', description: 'Dentist check-up — Daniel', category: 'health', amount: -85.0 },
  { id: 't23', date: '2026-11-20', description: 'GreenMart — weekly shop', category: 'groceries', amount: -127.4 },
  { id: 't24', date: '2026-11-21', description: 'Bookshop — Sofia’s reading list', category: 'shopping', amount: -22.95 },
  { id: 't25', date: '2026-11-22', description: 'Streaming — StreamFlix monthly', category: 'entertainment', amount: -15.49 },
  { id: 't26', date: '2026-11-23', description: 'Farmers market — vegetables and eggs', category: 'groceries', amount: -41.3 },
  { id: 't27', date: '2026-11-24', description: 'Lunch with colleagues — Maya', category: 'dining', amount: -16.2 },
  { id: 't28', date: '2026-11-25', description: 'Pharmacy — vitamins', category: 'health', amount: -19.6 },
];

// Regular bills. `paid` tracks this month's payment; the site lets the
// household mark a bill paid or add a new one.
export const SEED_BILLS = [
  { id: 'b01', name: 'Rent — Maple Court Apartments', amount: 1650.0, dueDay: 1, paid: true },
  { id: 'b02', name: 'Electricity — City Power', amount: 132.1, dueDay: 5, paid: true },
  { id: 'b03', name: 'Internet — NorthLink broadband', amount: 79.0, dueDay: 10, paid: true },
  { id: 'b04', name: 'Water — City Water', amount: 63.8, dueDay: 16, paid: true },
  { id: 'b05', name: 'Mobile phones — Family plan', amount: 112.0, dueDay: 20, paid: false },
  { id: 'b06', name: 'Car insurance — SafeDrive', amount: 148.0, dueDay: 25, paid: false },
  { id: 'b07', name: 'Streaming — StreamFlix', amount: 15.49, dueDay: 28, paid: false },
  { id: 'b08', name: 'Gym — Riverside Fitness', amount: 45.0, dueDay: 30, paid: false },
];

// Savings goals the family is working toward.
export const SEED_GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 6000, saved: 4350, note: 'Three months of essential bills, for peace of mind.' },
  { id: 'g02', name: 'Family summer holiday', target: 2400, saved: 1150, note: 'A week by the coast — train tickets and a cottage.' },
  { id: 'g03', name: 'New car deposit', target: 5000, saved: 1800, note: 'Replace the old hatchback before next winter.' },
  { id: 'g04', name: 'Children’s education fund', target: 10000, saved: 2300, note: 'A little each month for Sofia and Noah.' },
];

// Six months of income vs spending, for the Reports trend chart.
export const SEED_MONTHLY = [
  { month: 'Jun 2026', income: 8120, spending: 3940 },
  { month: 'Jul 2026', income: 8470, spending: 4215 },
  { month: 'Aug 2026', income: 8470, spending: 4380 },
  { month: 'Sep 2026', income: 8470, spending: 4025 },
  { month: 'Oct 2026', income: 8560, spending: 4150 },
  { month: 'Nov 2026', income: 8470, spending: 0 }, // November spending is computed live
];

// A fresh, deep copy of the whole seed state, so the app can reset or seed
// localStorage without ever mutating these constants.
export function freshState() {
  return {
    household: JSON.parse(JSON.stringify(HOUSEHOLD)),
    budgets: { ...SEED_BUDGETS },
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    monthly: SEED_MONTHLY.map((m) => ({ ...m })),
  };
}
