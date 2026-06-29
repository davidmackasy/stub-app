/**
 * Generates a test receipt PNG and calls the vision parse API.
 * Run while dev server is up: npx tsx scripts/test-vision-parse.ts [port]
 */
import sharp from "sharp";

const PORT = process.argv[2] ?? "3001";

const receiptSvg = `
<svg width="420" height="620" xmlns="http://www.w3.org/2000/svg">
  <rect width="420" height="620" fill="#FAF7F2"/>
  <text x="210" y="48" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#1A1A18">THE CORNER BISTRO</text>
  <text x="210" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#8C8880">123 Main Street, Toronto ON</text>
  <text x="210" y="96" text-anchor="middle" font-family="monospace" font-size="12" fill="#1A1A18">Date: 2024-03-15</text>
  <line x1="40" y1="110" x2="380" y2="110" stroke="#E3DFD6"/>
  <text x="48" y="150" font-family="Arial, sans-serif" font-size="14" fill="#1A1A18">Burger &amp; Fries</text>
  <text x="372" y="150" text-anchor="end" font-family="monospace" font-size="14" fill="#1A1A18">12.99</text>
  <text x="48" y="178" font-family="Arial, sans-serif" font-size="14" fill="#1A1A18">Soft Drink</text>
  <text x="372" y="178" text-anchor="end" font-family="monospace" font-size="14" fill="#1A1A18">2.50</text>
  <line x1="40" y1="200" x2="380" y2="200" stroke="#E3DFD6"/>
  <text x="48" y="230" font-family="Arial, sans-serif" font-size="13" fill="#8C8880">Sub Total</text>
  <text x="372" y="230" text-anchor="end" font-family="monospace" font-size="13" fill="#1A1A18">15.49</text>
  <text x="48" y="258" font-family="Arial, sans-serif" font-size="13" fill="#8C8880">Sales Tax</text>
  <text x="372" y="258" text-anchor="end" font-family="monospace" font-size="13" fill="#1A1A18">8.00</text>
  <text x="48" y="296" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#1A1A18">TOTAL</text>
  <text x="372" y="296" text-anchor="end" font-family="monospace" font-size="16" font-weight="600" fill="#C44536">23.49</text>
  <text x="210" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#8C8880">Thank you!</text>
  <text x="210" y="370" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#1A1A18">Paid: Visa **** 4242</text>
</svg>`;

async function main() {
  const png = await sharp(Buffer.from(receiptSvg)).png().toBuffer();
  const imageBase64 = png.toString("base64");

  const url = `http://localhost:${PORT}/api/parse`;
  console.log(`POST ${url} (test receipt image, ${png.length} bytes)\n`);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, mimeType: "image/png" }),
  });

  const body = await res.json();

  if (!res.ok) {
    console.error("Parse failed:", res.status, body);
    process.exit(1);
  }

  console.log("Vision parse result:");
  console.log("  merchant:", body.merchant ?? "(null)");
  console.log("  date:    ", body.date ?? "(null)");
  console.log("  total:   ", body.amount ?? "(null)", body.currency ?? "");
  console.log("  tax:     ", body.tax ?? "(null)");
  console.log("  source:  vision API");
  console.log("  confidence:", JSON.stringify(body.confidence_per_field));
  console.log("  overall: ", body.overall_confidence);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
