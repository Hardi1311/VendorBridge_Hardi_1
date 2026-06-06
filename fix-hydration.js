const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "src/app/(dashboard)/dashboard/page.tsx");
let content = fs.readFileSync(file, "utf8");

// Fix 1: Total Spend (YTD)
content = content.replace(
  '{isMounted ? `$` : "$—"}',
  '{isMounted ? `${Math.round(calculatedSpends.grandTotal).toLocaleString()}` : "$—"}',
);

// Fix 2: Approved (YTD) - replace second occurrence
const approvedReplacementPattern = '{isMounted ? `$` : "$—"}';
const approvedReplacementText =
  '{isMounted ? `${Math.round(approvals.filter(a => a.status === "Approved").reduce((sum, a) => sum + (parseInt(a.amount.replace(/[^0-9]/g, "")) || 0), 0)).toLocaleString()}` : "$—"}';

// Find the index of "Approved (YTD)" and replace the next occurrence
const approvedIndex = content.indexOf("Approved (YTD)");
if (approvedIndex !== -1) {
  const nextOccurrence = content.indexOf(
    approvedReplacementPattern,
    approvedIndex,
  );
  if (nextOccurrence !== -1) {
    content =
      content.substring(0, nextOccurrence) +
      approvedReplacementText +
      content.substring(nextOccurrence + approvedReplacementPattern.length);
  }
}

// Fix 3: Billed Earnings - replace third occurrence
const billedIndex = content.indexOf("Billed Earnings");
if (billedIndex !== -1) {
  const nextOccurrence = content.indexOf(
    approvedReplacementPattern,
    billedIndex,
  );
  if (nextOccurrence !== -1) {
    content =
      content.substring(0, nextOccurrence) +
      '{isMounted ? `${Math.round(billedEarnings).toLocaleString()}` : "$—"}' +
      content.substring(nextOccurrence + approvedReplacementPattern.length);
  }
}

fs.writeFileSync(file, content, "utf8");
console.log("File fixed successfully!");
