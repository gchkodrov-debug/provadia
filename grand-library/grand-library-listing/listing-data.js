/* GENERATED from assembly/PRODUCT_DATA_501.json + PRODUCT_DATA_502.json — real house records, no invented copy. */
window.LISTING_DATA={
 "501": {
  "id": "501",
  "name": "Reseller Business OS",
  "one_line": "One honest profit number for every flip \u2014 on every platform you sell on.",
  "description": "A standalone offline web app (single HTML file, version 1.0.0, built on Chassis v0.1). The user types an item once and the app works out the real fee on eBay, Etsy, Amazon, Depop, Poshmark and Mercari side by side, showing what the seller actually keeps. Fee figures were checked against each marketplace's own pages on 2026-11-25 and the app displays the source and date next to the numbers. No account, no sign-in, no server; works fully offline from file://; records live in the browser's storage on the user's own machine.",
  "capabilities": [
   "Six-platform fee calculator \u2014 fee total with components, payout, net profit and margin for the same item on eBay, Etsy, Amazon, Depop, Poshmark and Mercari at once",
   "Reverse pricing (a) \u2014 list price needed to keep a target net profit, solved per platform (incl. the Poshmark $15 tier boundary)",
   "Reverse pricing (b) \u2014 maximum buy price (COGS) that still hits a target margin % at a given list price, per platform",
   "Item Log \u2014 sourced \u2192 listed \u2192 sold lifecycle, per-item net computed by the fee engine, dead-stock flag when listed over 90 days unsold",
   "Per-Platform Summary \u2014 sold count, gross, fees, shipping charged/paid, COGS and net per platform",
   "Monthly P&L \u2014 the same roll-up by sale month",
   "Dashboard \u2014 net profit by platform \u00d7 month grid with row/column totals",
   "Sourcing Log \u2014 projected net + margin at a target price before buying, below-target-margin entries flagged",
   "Tax-Time Summary \u2014 annual gross, fees, shipping and costs per platform on one printable page (records organiser, not tax advice)",
   "Saved Scenarios \u2014 save, name and compare priced flips, persisted in IndexedDB",
   "Import / export everything \u2014 JSON + CSV export of items, sourcing entries and scenarios; CSV/JSON import with plain-English row-level errors",
   "Gen 1 bridge \u2014 import the Reseller Profit Tracker spreadsheet kit's Item Log CSV; fees recomputed at the corrected rates and both sets of numbers shown side by side",
   "Fully offline core \u2014 every built-in feature works with the network disconnected and from file://, and your records stay on your machine; the optional AI mode sends only what you ask it to, to the provider you choose"
  ],
  "contents": "Buyer receives ResellerBusinessOS-1.0.zip containing: 'Reseller Business OS.html' (the whole app, one file), README.md, INSTALL-GUIDE.md, LICENSE.txt, THIRD-PARTY-LICENSES.txt, VERSION.txt, CHANGELOG.md, MANIFEST.sha256, and a screenshots/ folder (calculator phone + desktop, item-log desktop). Source: package folder software-factory/specimen-501/package/ResellerBusinessOS-1.0/ as listed on disk.",
  "requirements": "Any modern web browser (Chrome, Edge, Firefox, Safari) on a computer, tablet or phone. Nothing to install. No internet connection needed \u2014 the app runs from the local file and works offline. Source: software-factory/specimen-501/package/ResellerBusinessOS-1.0/README.md ('What you need') and INSTALL-GUIDE.md.",
  "licensing": "Founder-approved terms (ruled 2026-11-29): $99.00 \u2014 pay once, yours to keep; the customer retains the purchased version. No mandatory subscription. Fully functional offline. Optional AI connectivity \u2014 connect a provider you choose; the providers set their own model pricing and availability. (A buyer licence, LICENSE.txt, exists inside the package \u2014 buy once, perpetual, one business, no redistribution. Purchasing is CLOSED until the founder's separate authorization, so no licence is offered for sale yet.)",
  "price": "$99.00",
  "purchase": "CLOSED",
  "price_satellites": ["Pay once.", "No mandatory subscription.", "Yours to keep."],
  "price_truths": ["One-time purchase", "Yours to keep — the purchased version", "No subscription", "Works offline", "Optional AI with your own key"],
  "share_url": "https://provadiacoin.com/grand-library/grand-library-listing/",
  "trust": { "judgeme_url": null, "trustpilot_url": null },
  "test": {
   "passed": 33,
   "total": 33
  },
  "energy": "warm golden"
 },
 "502": {
  "id": "502",
  "name": "Contractor Field Estimator",
  "one_line": "Price a job from its real costs \u2014 labour, burden, materials, subs \u2014 in plain numbers.",
  "description": "A standalone offline web app (single HTML file, version 1.0.0, built on Chassis v0.2). The contractor builds an estimate line by line; the app works out what an hour of labour really costs (wages plus payroll burden computed from its sourced parts), applies the user's own markup, and produces a print-clean client quote that shows the price only \u2014 never the contractor's costs, burden, markup or margin. No account, no server, no subscription; works fully offline from the file. The app deliberately ships no preset markup, no preset state tax rate and no preset workers' comp rate.",
  "capabilities": [
   "Estimate builder \u2014 one estimate per job (client, job name, address, status draft \u2192 sent \u2192 won \u2192 lost) with labour, materials, subcontractor and other-cost lines; every amount computed, never typed",
   "Labour lines with overtime split \u2014 regular hours \u00d7 rate + overtime hours \u00d7 1.5 \u00d7 rate; wage total always shown separately from burden",
   "Labour burden engine \u2014 burden computed from sourced components shown with figures and sources: Social Security 6.2%, Medicare 1.45%, FUTA effective 0.6%, plus the user's own state unemployment rate and workers' comp figure; burden falls on labour wages only",
   "Markup and margin \u2014 price = cost \u00d7 (1 + markup %), gross profit and margin on price shown live; reverse mode solves the price for a target margin",
   "Tax block \u2014 three modes (none; tax on materials as the contractor's cost; tax on the price as a client-visible line) at the user's own state rate; no rate ships in the app",
   "Client quote document \u2014 print-clean quote (print or save as PDF from the browser) showing the price only, never costs, burden, markup or margin; optional toggle to show the price build-up",
   "Built-in sample \u2014 one tap loads the Rivera kitchen estimate so a full priced quote is visible in seconds",
   "Gen 1 bridge \u2014 import the Contractor Job Costing spreadsheet kit's JOBS rows; they arrive as estimates reconciled against the kit's audited figures, differences reported plainly",
   "Saved estimates \u2014 persisted in IndexedDB with status lifecycle and duplicate-as-new",
   "Import / export everything \u2014 JSON + CSV export of estimates and burden profiles; import with plain-English row-level errors; backup reminder when work is newer than the last export"
  ],
  "contents": "Buyer receives the ContractorFieldEstimator-1.0 package containing: 'Contractor Field Estimator.html' (the whole app, one file), INSTALL-GUIDE.md, LICENSE.txt, THIRD-PARTY-LICENSES.txt, VERSION.txt, CHANGELOG.md, MANIFEST.sha256, and a screenshots/ folder. Source: software-factory/specimen-502/package/ContractorFieldEstimator-1.0/README.md ('Files in this package').",
  "requirements": "Any modern browser (Chrome, Edge, Firefox, Safari). No internet connection needed after the file is received \u2014 works fully offline, straight from the file on the user's machine. Nothing to install. Source: software-factory/specimen-502/package/ContractorFieldEstimator-1.0/README.md ('Requirements') and INSTALL-GUIDE.md.",
  "licensing": "Presentation specimen \u2014 not yet licensed for sale. (A buyer licence, LICENSE.txt, exists inside the package \u2014 non-exclusive, perpetual, own business/personal use, no redistribution \u2014 but publication and sale are held pending the founder's decision, so no licence is currently offered.)",
  "price": "HELD \u2014 founder decision pending",
  "purchase": "CLOSED",
  "share_url": "https://provadiacoin.com/grand-library/grand-library-listing/",
  "trust": { "judgeme_url": null, "trustpilot_url": null },
  "test": {
   "passed": 44,
   "total": 44
  },
  "energy": "electric blue"
 }
};
