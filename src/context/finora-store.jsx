import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_TODAY } from "@/data/constants";
import { buildNotifications } from "@/data/notifications";
import { seedAccounts, seedCustomers, seedLoans, seedTransactions } from "@/data/seed";
import { DEFAULT_RANGE } from "@/lib/finance";
import { translate } from "@/lib/i18n";

export const STORAGE_KEY = "finora.demo.v1";

const DEFAULT_STATE = {
  signedIn: true,
  sidebarCollapsed: false,
  range: DEFAULT_RANGE,
  addedCustomers: [],
  addedTransactions: [],
  loanDecisions: {},
  accountStatuses: {},
  readNotifications: [],
  settings: {
    name: "Admin",
    email: "admin@finora.example",
    role: "Bank Administrator",
    theme: "light",
    language: "en",
    notifications: { transactions: true, loans: true, customers: true, accounts: true },
  },
};

function readSaved() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    return {
      ...DEFAULT_STATE,
      ...saved,
      settings: { ...DEFAULT_STATE.settings, ...saved.settings },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const FinoraContext = createContext(null);

export function FinoraProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be blocked; the demo still works until the page is closed.
    }
  }, [ready, state]);

  const { theme, language } = state.settings;
  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.lang = language;
  }, [ready, theme, language]);

  const patch = useCallback((values) => setState((previous) => ({ ...previous, ...values })), []);

  const updateSettings = useCallback(
    (values) =>
      setState((previous) => ({ ...previous, settings: { ...previous.settings, ...values } })),
    [],
  );

  const addCustomer = useCallback(
    (values) => {
      const serial = state.addedCustomers.length + 1;
      const customer = {
        id: `CUS-${10000 + seedCustomers.length + serial}`,
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: `+91 ${values.phone.replace(/[\s-]/g, "").replace(/(\d{5})(\d{5})/, "$1 $2")}`,
        accountType: values.accountType,
        registered: DEMO_TODAY,
        status: "Active",
        branch: values.branch,
      };
      setState((previous) => ({
        ...previous,
        addedCustomers: [customer, ...previous.addedCustomers],
      }));
      return customer;
    },
    [state.addedCustomers.length],
  );

  const addTransaction = useCallback(
    (values, customer) => {
      const serial = 260000 + seedTransactions.length + state.addedTransactions.length + 1;
      const isPayment = values.type === "Payment";
      const transaction = {
        id: `TXN-${serial}`,
        paymentId: isPayment ? `PAY-${serial}` : null,
        type: values.type,
        date: `${DEMO_TODAY}T12:${String(state.addedTransactions.length % 60).padStart(2, "0")}`,
        customerId: customer.id,
        customerName: customer.name,
        method: values.method,
        paymentType: isPayment ? values.paymentType : null,
        amount: Number(values.amount),
        status: "Success",
      };
      setState((previous) => ({
        ...previous,
        addedTransactions: [transaction, ...previous.addedTransactions],
      }));
      return transaction;
    },
    [state.addedTransactions.length],
  );

  const decideLoan = useCallback((id, status, note = null) => {
    setState((previous) => ({
      ...previous,
      loanDecisions: { ...previous.loanDecisions, [id]: { status, note, decidedOn: DEMO_TODAY } },
    }));
  }, []);

  const undoLoanDecision = useCallback((id) => {
    setState((previous) => {
      const { [id]: _removed, ...loanDecisions } = previous.loanDecisions;
      return { ...previous, loanDecisions };
    });
  }, []);

  const setAccountStatus = useCallback((id, status) => {
    setState((previous) => ({
      ...previous,
      accountStatuses: { ...previous.accountStatuses, [id]: status },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState((previous) => ({ ...DEFAULT_STATE, settings: previous.settings }));
  }, []);

  const { addedCustomers, addedTransactions, loanDecisions, accountStatuses } = state;

  const customers = useMemo(() => [...addedCustomers, ...seedCustomers], [addedCustomers]);
  const transactions = useMemo(
    () => [...addedTransactions, ...seedTransactions],
    [addedTransactions],
  );
  const loans = useMemo(
    () =>
      seedLoans.map((loan) =>
        loanDecisions[loan.id] ? { ...loan, ...loanDecisions[loan.id] } : loan,
      ),
    [loanDecisions],
  );
  const accounts = useMemo(() => {
    const movement = {};
    for (const row of addedTransactions) {
      const signed = row.type === "Deposit" ? row.amount : -row.amount;
      movement[row.customerId] = (movement[row.customerId] ?? 0) + signed;
    }
    const opened = addedCustomers.map((customer) => {
      const serial = Number(customer.id.slice(4)) - 10000;
      return {
        id: `ACC-${30000 + serial}`,
        number: `•••• ${1000 + (((serial - 1) * 7919) % 9000)}`,
        customerId: customer.id,
        customerName: customer.name,
        type: customer.accountType,
        branch: customer.branch,
        opened: customer.registered,
        balance: 0,
        status: "Active",
      };
    });
    return [...opened, ...seedAccounts].map((account) => ({
      ...account,
      balance: account.balance + (movement[account.customerId] ?? 0),
      status: accountStatuses[account.id] ?? account.status,
    }));
  }, [addedCustomers, addedTransactions, accountStatuses]);

  const enabled = state.settings.notifications;
  const notifications = useMemo(
    () =>
      buildNotifications({ transactions, loans, customers, accounts }).filter(
        (item) => enabled[item.category],
      ),
    [transactions, loans, customers, accounts, enabled],
  );

  const value = {
    ...state,
    ready,
    customers,
    transactions,
    loans,
    accounts,
    notifications,
    t: (text) => translate(language, text),
    patch,
    setRange: (range) => patch({ range }),
    updateSettings,
    addCustomer,
    addTransaction,
    decideLoan,
    undoLoanDecision,
    setAccountStatus,
    resetDemo,
  };

  return <FinoraContext.Provider value={value}>{children}</FinoraContext.Provider>;
}

export function useFinora() {
  const context = useContext(FinoraContext);
  if (!context) throw new Error("useFinora must be used inside FinoraProvider");
  return context;
}
