const HINDI = {
  Dashboard: "डैशबोर्ड",
  Customers: "ग्राहक",
  Accounts: "खाते",
  Transactions: "लेनदेन",
  Loans: "ऋण",
  Payments: "भुगतान",
  Analytics: "विश्लेषण",
  Settings: "सेटिंग्स",
  "Log out": "लॉग आउट",
  Home: "होम",
  "Customer profile": "ग्राहक प्रोफ़ाइल",
  "Good morning": "सुप्रभात",
  "Here's what's happening with your banking operations today.":
    "आज आपके बैंकिंग कार्यों की स्थिति यहाँ देखें।",
  "Everyone who banks with FINORA, and the accounts they hold.":
    "FINORA के सभी ग्राहक और उनके खाते।",
  "Balances and access for every customer account.": "हर ग्राहक खाते की शेष राशि और स्थिति।",
  "Every deposit, withdrawal, transfer and payment.": "हर जमा, निकासी, ट्रांसफ़र और भुगतान।",
  "Review applications and record decisions.": "आवेदनों की समीक्षा करें और निर्णय दर्ज करें।",
  "Track what settled, what is waiting and what failed.":
    "सफल, लंबित और असफल भुगतानों पर नज़र रखें।",
  "Income, growth and activity over the selected period.": "चुनी गई अवधि की आय, वृद्धि और गतिविधि।",
  "Your profile, alerts and display preferences.": "आपकी प्रोफ़ाइल, सूचनाएँ और प्रदर्शन विकल्प।",
  "Total Deposits": "कुल जमा",
  "Total Withdrawals": "कुल निकासी",
  "Active Customers": "सक्रिय ग्राहक",
  "Pending Loans": "लंबित ऋण",
  "Income vs expenses": "आय बनाम व्यय",
  "Customer analytics": "ग्राहक विश्लेषण",
  "Recent transactions": "हाल के लेनदेन",
  "Loan overview": "ऋण सारांश",
  "Quick actions": "त्वरित कार्य",
  "Add Customer": "ग्राहक जोड़ें",
  "Create Transaction": "लेनदेन बनाएँ",
  "Review Loans": "ऋण समीक्षा",
  "Generate Report": "रिपोर्ट बनाएँ",
};

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिन्दी (Hindi)" },
];

export const translate = (language, text) => (language === "hi" ? (HINDI[text] ?? text) : text);
