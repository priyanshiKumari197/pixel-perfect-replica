import {
  DEMO_YEAR,
  DEPOSITS_2026,
  LOAN_TYPES,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
  WITHDRAWALS_2026,
} from "./constants";

// Seeded generator: the same fictional bank is produced on every load.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES =
  "Aarav Aditi Amit Ananya Arjun Bhavna Chetan Deepa Dev Divya Farhan Gaurav Harpreet Isha Ishaan Jaya Kabir Kavya Kiran Lakshmi Manish Meera Mohit Nandini Neha Nikhil Pooja Pranav Priya Rahul Rajesh Ritika Rohan Sameer Sana Sanjay Shreya Siddharth Sneha Suresh Tanvi Tara Varun Vikram Vivek Yash Zara Zoya".split(
    " ",
  );
const LAST_NAMES =
  "Agarwal Ahuja Bansal Bhatt Bose Chandra Chauhan Das Desai Dutta Fernandes George Ghosh Gupta Iyer Jain Joshi Kapoor Khan Kulkarni Kumar Malhotra Mehta Menon Mishra Nair Naidu Pandey Patel Pillai Rao Reddy Saxena Sethi Shah Sharma Shetty Singh Sinha Thakur Varma Verma".split(
    " ",
  );
const BRANCHES = [
  "Mumbai",
  "Bengaluru",
  "Delhi",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
];
const LOAN_TERMS = {
  "Personal Loan": { min: 50000, max: 900000, rate: 11.5, months: [12, 24, 36, 48] },
  "Home Loan": { min: 1500000, max: 9000000, rate: 8.6, months: [120, 180, 240] },
  "Business Loan": { min: 500000, max: 5000000, rate: 10.8, months: [36, 48, 60, 84] },
  "Education Loan": { min: 200000, max: 2500000, rate: 9.4, months: [60, 84, 120] },
};

const DAY = 86400000;
const toDate = (time) => new Date(time).toISOString().slice(0, 10);
const pad = (value) => String(value).padStart(2, "0");
const pick = (random, items) => items[Math.floor(random() * items.length)];
// Marks exactly `count` of `total` positions, evenly spread.
const isMarked = (index, count, total) =>
  Math.floor(((index + 1) * count) / total) > Math.floor((index * count) / total);

function shuffle(random, items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createCustomers() {
  const random = createRandom(1201);
  const groups = [
    { count: 2478, inactive: 218, from: Date.UTC(2021, 0, 4), to: Date.UTC(2025, 11, 31) },
    { count: 202, inactive: 12, from: Date.UTC(2026, 0, 2), to: Date.UTC(2026, 11, 29) },
  ];
  const mix = [
    "Savings",
    "Savings",
    "Savings",
    "Savings",
    "Savings",
    "Current",
    "Current",
    "Current",
    "Business",
    "Business",
  ];
  const customers = [];
  let types = [];
  for (const group of groups) {
    for (let i = 0; i < group.count; i += 1) {
      const index = customers.length;
      if (index % 10 === 0) types = shuffle(random, mix);
      const first = pick(random, FIRST_NAMES);
      const last = pick(random, LAST_NAMES);
      const days = Math.floor(
        ((group.to - group.from) / DAY) * Math.pow(i / (group.count - 1), 0.8),
      );
      customers.push({
        id: `CUS-${10001 + index}`,
        name: `${first} ${last}`,
        email: `${first}.${last}${index + 1}@example.com`.toLowerCase(),
        phone: `+91 00000 ${10000 + index}`,
        accountType: types[index % 10],
        registered: toDate(group.from + days * DAY),
        status: isMarked(i, group.inactive, group.count) ? "Inactive" : "Active",
        branch: pick(random, BRANCHES),
      });
    }
  }
  return customers;
}

function createAccounts(customers) {
  const random = createRandom(77);
  const ranges = {
    Savings: [8000, 420000],
    Current: [40000, 1200000],
    Business: [150000, 4800000],
  };
  return customers.map((customer, index) => {
    const [min, max] = ranges[customer.accountType];
    let status = customer.status === "Inactive" ? "Dormant" : "Active";
    if (status === "Active" && index % 97 === 40) status = "Frozen";
    return {
      id: `ACC-${30001 + index}`,
      number: `•••• ${1000 + ((index * 7919) % 9000)}`,
      customerId: customer.id,
      customerName: customer.name,
      type: customer.accountType,
      branch: customer.branch,
      opened: customer.registered,
      balance: Math.round((min + (max - min) * Math.pow(random(), 2)) / 10) * 10,
      status,
    };
  });
}

// Picks somebody who was already a customer on that date, favouring recent sign-ups.
function pickCustomer(random, customers, date) {
  let low = 0;
  let high = customers.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (customers[middle].registered <= date) low = middle + 1;
    else high = middle;
  }
  const window = random() < 0.4 ? Math.min(30, low) : low;
  return customers[low - 1 - Math.floor(random() * window)];
}

function splitTotal(random, total, rows) {
  const weights = rows.map(() => 0.25 + Math.pow(random(), 2) * 2.4);
  const sum = weights.reduce((a, b) => a + b, 0);
  let used = 0;
  rows.forEach((row, index) => {
    row.amount =
      index === rows.length - 1
        ? total - used
        : Math.round((total * weights[index]) / sum / 50) * 50;
    used += row.amount;
  });
}

function createTransactions(customers) {
  const random = createRandom(4096);
  const perMonth = { Deposit: 44, Withdrawal: 28, Transfer: 24, Payment: 24 };
  const transactions = [];
  for (let month = 0; month < 12; month += 1) {
    const lastDay = month === 11 ? 29 : new Date(Date.UTC(DEMO_YEAR, month + 1, 0)).getUTCDate();
    const rows = [];
    for (const [type, count] of Object.entries(perMonth)) {
      for (let i = 0; i < count; i += 1) {
        const day = 1 + Math.floor(random() * lastDay);
        const date = `${DEMO_YEAR}-${pad(month + 1)}-${pad(day)}`;
        const customer = pickCustomer(random, customers, date);
        const chance = random();
        const isRecent = month === 11 && day >= 26;
        let status = chance < 0.055 ? "Failed" : "Success";
        if (isRecent && chance > 0.6) status = "Pending";
        rows.push({
          type,
          date: `${date}T${pad(9 + Math.floor(random() * (day === 29 && month === 11 ? 3 : 10)))}:${pad(Math.floor(random() * 60))}`,
          customerId: customer.id,
          customerName: customer.name,
          method: pick(random, PAYMENT_METHODS[type]),
          paymentType: type === "Payment" ? pick(random, PAYMENT_TYPES) : null,
          amount: Math.round((400 + Math.pow(random(), 2.2) * 48000) / 10) * 10,
          status,
        });
      }
    }
    const settled = (type) => rows.filter((row) => row.type === type && row.status === "Success");
    splitTotal(random, DEPOSITS_2026[month], settled("Deposit"));
    splitTotal(random, WITHDRAWALS_2026[month], settled("Withdrawal"));
    rows.sort((a, b) => a.date.localeCompare(b.date));
    transactions.push(...rows);
  }
  return transactions
    .map((row, index) => ({
      id: `TXN-${260001 + index}`,
      paymentId: row.type === "Payment" ? `PAY-${260001 + index}` : null,
      ...row,
    }))
    .reverse();
}

function createLoans(customers) {
  const random = createRandom(909);
  const total = 840;
  const recent = 190;
  const loans = [];
  let decided = 0;
  for (let i = 0; i < total; i += 1) {
    const isPending = i >= total - recent && isMarked(i - (total - recent), 125, recent);
    let status = "Pending";
    if (!isPending) {
      status = isMarked(decided, 103, 715) ? "Rejected" : "Approved";
      decided += 1;
    }
    const chance = random();
    const type = LOAN_TYPES[chance < 0.4 ? 0 : chance < 0.65 ? 1 : chance < 0.85 ? 2 : 3];
    const terms = LOAN_TERMS[type];
    const date = toDate(Date.UTC(DEMO_YEAR, 0, 2) + Math.floor((i / (total - 1)) * 361) * DAY);
    const customer = pickCustomer(random, customers, date);
    const score = status === "Rejected" ? 560 : 680;
    loans.push({
      id: `LN-${20001 + i}`,
      customerId: customer.id,
      customerName: customer.name,
      type,
      amount:
        Math.round((terms.min + (terms.max - terms.min) * Math.pow(random(), 1.7)) / 10000) * 10000,
      date,
      rate: Math.round((terms.rate + random() * 1.4) * 10) / 10,
      months: pick(random, terms.months),
      creditScore: score + Math.floor(random() * 130),
      status,
      note: null,
    });
  }
  return loans.reverse();
}

const customersByDate = createCustomers();

export const seedAccounts = createAccounts(customersByDate).reverse();
export const seedTransactions = createTransactions(customersByDate);
export const seedLoans = createLoans(customersByDate);
export const seedCustomers = [...customersByDate].reverse();
