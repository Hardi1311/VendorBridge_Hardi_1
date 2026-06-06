const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "src/app/(dashboard)/dashboard/page.tsx");
let content = fs.readFileSync(file, "utf8");

// Pattern to replace: {isMounted ? `$` : "..."}
// The corrupted parts have missing template content

// Fix 1: After "Total Spend (YTD)"
content = content.replace(
  '{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}',
  '{isMounted ? `${Math.round(calculatedSpends.grandTotal).toLocaleString()}` : "$—"}',
);

// Fix 2: After "Approved (YTD)"
// Need to find and replace second occurrence
const lines = content.split("\n");
const result = [];

let approvedFound = false;
let billedFound = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];

  if (line.includes("Approved (YTD)") && !approvedFound) {
    approvedFound = true;
    result.push(line);
    // Next lines should be the h3, find and fix
    continue;
  }

  if (
    approvedFound &&
    line.includes(
      '{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}',
    ) &&
    !billedFound
  ) {
    const indent = line.match(/^\s*/)[0];
    result.push(
      indent +
        '{isMounted ? `${Math.round(approvals.filter(a => a.status === "Approved").reduce((sum, a) => sum + (parseInt(a.amount.replace(/[^0-9]/g, "")) || 0), 0)).toLocaleString()}` : "$—"}',
    );
    approvedFound = false; // Reset to find next one
    continue;
  }

  if (line.includes("Billed Earnings") && !billedFound) {
    billedFound = true;
    result.push(line);
    continue;
  }

  if (
    billedFound &&
    line.includes('{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}')
  ) {
    result.push(
      line.replace(
        '{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}',
        '{isMounted ? `${Math.round(billedEarnings).toLocaleString()}` : "$—"}',
      ),
    );
    billedFound = false; // Reset
    continue;
  }

  // Also fix the first Total Spend one that's still broken
  if (line.includes("Total Spend (YTD)")) {
    result.push(line);
    // Next line should have the broken h3
    continue;
  }

  if (
    line.includes(
      '{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}',
    ) &&
    !approvedFound &&
    !billedFound
  ) {
    result.push(
      line.replace(
        '{isMounted ? `$` : "$' + String.fromCharCode(0xfffd) + '"}',
        '{isMounted ? `${Math.round(calculatedSpends.grandTotal).toLocaleString()}` : "$—"}',
      ),
    );
    continue;
  }

  result.push(line);
}

fs.writeFileSync(file, result.join("\n"), "utf8");
console.log("File fixed successfully!");
