import { extractFromText } from "../src/lib/parse/extract";
import { RECEIPT_FIXTURES } from "../src/lib/parse/fixtures";

let passed = 0;
const failures: { name: string; issues: string[] }[] = [];

for (const fixture of RECEIPT_FIXTURES) {
  const result = extractFromText(fixture.text, "Other");
  const issues: string[] = [];

  const merchantMatch =
    result.merchant.value.toLowerCase().includes(fixture.expected.merchant.toLowerCase()) ||
    fixture.expected.merchant.toLowerCase().includes(result.merchant.value.toLowerCase());

  if (!merchantMatch) {
    issues.push(`merchant: got "${result.merchant.value}", expected "${fixture.expected.merchant}"`);
  }

  if (Math.abs(result.total.value - fixture.expected.total) > 0.01) {
    issues.push(`total: got ${result.total.value}, expected ${fixture.expected.total}`);
  }

  if (fixture.expected.tax != null) {
    if (
      result.taxAmount.value == null ||
      Math.abs(result.taxAmount.value - fixture.expected.tax) > 0.01
    ) {
      issues.push(`tax: got ${result.taxAmount.value}, expected ${fixture.expected.tax}`);
    }
  }

  if ("category" in fixture.expected && fixture.expected.category) {
    if (result.category.value !== fixture.expected.category) {
      issues.push(
        `category: got "${result.category.value}", expected "${fixture.expected.category}"`
      );
    }
  }

  if (issues.length === 0) {
    passed++;
    console.log(`✓ ${fixture.name}`);
  } else {
    failures.push({ name: fixture.name, issues });
    console.log(`✗ ${fixture.name}`);
    for (const issue of issues) console.log(`  - ${issue}`);
  }
}

console.log(`\n${passed}/${RECEIPT_FIXTURES.length} fixtures passed`);
if (failures.length > 0) process.exit(1);
