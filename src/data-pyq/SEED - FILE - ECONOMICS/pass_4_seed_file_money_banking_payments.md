# Pass 4 Mock-Question Seed File: Money, Banking & Payments (Topic #2)

- **Recency-Weighted PYQ Share:** 22.0% (#1 of 10 topics; 44/193 raw Qs)
- **Target MCQ Allocation (of 400-question blueprint):** **88 MCQs** (~5–6 MCQs per concept card across 15 cards)
- **Recommended `q_type` Mix:** 35% `3_statement`, 20% `2_statement`, 15% `single_statement`, 15% `assertion_reason`, 10% `how_many_correct`, 5% `pair_matching`
- **Recommended Difficulty Mix:** 55% Easy, 35% Moderate, 10% Hard

---

### CC-MBP-001 | RBI LAF Corridor (Repo, SDF, MSF, Bank Rate) & Liquidity Operations
- Tested in: [upsc_2020_gs1_econ_57 (2020), upsc_2015_gs1_econ_04 (2015), upsc_2015_gs1_econ_06 (2015), upsc_2024_gs1_econ_42 (2024)]
- Atomic facts:
  - F1: Policy Repo Rate is the benchmark rate at which RBI lends overnight funds to banks against G-Sec collateral; as of Dec 2026, Repo = 6.00%, SDF = 5.75% (Repo - 25 bps), MSF & Bank Rate = 6.25% (Repo + 25 bps) | https://m.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116 | 2026-12-04
  - F2: Standing Deposit Facility (SDF), effective April 8, 2022, is an uncollateralised overnight deposit facility at the floor of the LAF corridor (25 bps below Repo), recommended by the Urjit Patel Committee (2014) | https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=23327 | 2025-04-22
  - F3: Deposits under SDF are NOT eligible for CRR maintenance under Section 42 of RBI Act, 1934, but ARE eligible assets for SLR maintenance under Section 24 of Banking Regulation Act, 1949 | https://www.rbi.org.in/hindi1/Upload/content/PDFs/PR41_AN.pdf | 2022-04-08
  - F4: RBI's LAF window is accessible to Scheduled Commercial Banks and Primary Dealers, not directly to NBFCs | https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=23327 | 2025-04-22
- Common traps / confusable pairs:
  - SDF (uncollateralised floor) vs Reverse Repo (collateralised absorption)
  - SDF eligible for SLR vs ineligible for CRR
  - Expansionary policy (cut Repo/SLR/Bank Rate) vs Contractionary policy (raise MSF/Repo)
  - Bank Rate (long-term/penal rate aligned with MSF) vs Repo Rate (short-term LAF)
- Question templates: 3-statement flip (SDF features); negative-stem expansionary/contractionary tool identification; assertion-reason (SDF uncollateralised flexibility during liquidity glut)
- Distractor bank:
  - [SDF requires RBI to pledge Government Securities as collateral to banks | False: SDF is uncollateralised by design, unlike Reverse Repo]
  - [Deposits parked under SDF qualify for both CRR and SLR maintenance | False: eligible for SLR only, not CRR]
  - [All RBI-registered NBFCs can directly access the LAF Repo and SDF windows | False: LAF access is restricted to SCBs, select cooperative banks, RRBs, and Primary Dealers]
- Variant levers: flip the claim (CRR vs SLR eligibility) / swap the entity (SDF vs Reverse Repo; NBFC vs Primary Dealer) / update the data (Feb/Apr 2027 MPC rates) / combine with a second concept (SLR cut impact on lending rates)
- Update-sensitive: Y

---

### CC-MBP-002 | Monetary Policy Committee (MPC) & Flexible Inflation Targeting
- Tested in: [upsc_2017_gs1_econ_11 (2017), upsc_2022_gs1_econ_68 (2022), upsc_2023_gs1_econ_22 (2023)]
- Atomic facts:
  - F1: MPC is a 6-member statutory body (3 RBI officials + 3 Central Government-appointed external members) under the amended RBI Act, 1934 (2016 amendment), chaired ex-officio by the RBI Governor | https://m.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116 | 2026-12-04
  - F2: RBI's statutory primary objective is maintaining price stability while keeping in mind the objective of growth (Flexible Inflation Targeting: CPI Combined 4% ± 2%) | https://m.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116 | 2026-12-04
  - F3: MPC decides the benchmark policy repo rate; external members hold a 4-year term (not reconstituted annually) and the Governor holds a casting vote in case of a tie | UNVERIFIED (statute text not queried directly; standard RBI Act Sec 45ZB) | 2026-12-20
- Common traps / confusable pairs:
  - MPC Chairperson: RBI Governor (correct) vs Union Finance Minister (trap)
  - Anchor index: CPI Combined (correct) vs WPI (outdated trap)
  - Statutory body (RBI Act 1934) vs Constitutional body
- Question templates: 3-statement composition/mandate check; single-statement statutory responsibility identification; assertion-reason (rate hikes vs inflation control)
- Distractor bank:
  - [The Monetary Policy Committee is chaired ex-officio by the Union Finance Minister | False: chaired by the RBI Governor]
  - [The MPC is a 12-member body reconstituted every financial year | False: 6-member body; external members serve 4-year terms]
  - [The MPC targets Wholesale Price Index (WPI) inflation within a 2–6% band | False: targets CPI Combined]
- Variant levers: swap the entity (Finance Minister vs RBI Governor) / flip the claim (casting vote / tenure) / combine with a second concept (CPI vs WPI weightage)
- Update-sensitive: N

---

### CC-MBP-003 | Money Supply Aggregates (M0–M3), Money Multiplier & Legal Tender
- Tested in: [upsc_2018_gs1_econ_46 (2018), upsc_2019_gs1_econ_90 (2019), upsc_2020_gs1_econ_50 (2020), upsc_2021_gs1_econ_11 (2021)]
- Atomic facts:
  - F1: $M1 = \text{Currency with public} + \text{Demand deposits with banks} + \text{Other deposits with RBI}$; withdrawing cash from a demand deposit shifts composition but leaves aggregate money supply unchanged immediately | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
  - F2: Money Multiplier $m = \frac{1 + cdr}{cdr + rdr}$; an increase in banking habit lowers the currency-to-deposit ratio ($cdr$) and increases the money multiplier, whereas higher CRR or SLR increases $rdr$ and reduces the multiplier | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
  - F3: Legal tender is currency that a creditor is legally compelled to accept in settlement of a debt (cheques and demand drafts are not legal tender) | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
- Common traps / confusable pairs:
  - Immediate accounting identity (cash withdrawal = zero change in M1) vs long-run multiplier contraction
  - Higher CRR/SLR (decreases multiplier) vs Higher banking habit (increases multiplier)
  - Legal tender vs Bank money (cheques)
- Question templates: single-statement conceptual causality; 2-statement accounting identity check; assertion-reason (digitisation/banking habit and money multiplier)
- Distractor bank:
  - [Withdrawing ₹1 lakh in cash from a bank demand deposit immediately decreases M1 by ₹1 lakh | False: currency with public rises by ₹1 lakh and demand deposits fall by ₹1 lakh, net zero change]
  - [An increase in the Cash Reserve Ratio (CRR) increases the money multiplier | False: higher CRR locks up reserves and reduces the multiplier]
  - [Legal tender means money that is tendered exclusively in courts of law to settle legal disputes | False: literal wordplay trap]
- Variant levers: flip the claim (increase vs decrease in CRR/SLR/cdr) / adjacent concept (M0 Reserve Money vs M3 Broad Money liquidity order) / combine with a second concept (CBDC impact on currency-to-deposit ratio)
- Update-sensitive: N

---

### CC-MBP-004 | Open Market Operations (OMO) & Sterilization
- Tested in: [upsc_2022_gs1_econ_03 (2022), upsc_2023_gs1_econ_24 (2023), upsc_2015_gs1_econ_12 (2015)]
- Atomic facts:
  - F1: Sterilization is an RBI monetary operation (primarily via Open Market Operations) that neutralises the domestic money-supply impact of foreign exchange market interventions | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
  - F2: During high inflation, RBI sells (not buys) Government Securities in OMO to absorb excess liquidity; during rapid rupee depreciation, RBI sells US dollars from forex reserves | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
  - F3: Lower interest rates in the US/EU trigger capital inflows into India, prompting RBI to buy dollars (injecting rupees) and subsequently sell G-Secs to sterilise excess rupee liquidity | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
- Common traps / confusable pairs:
  - Buying G-Secs (injects liquidity) vs Selling G-Secs (absorbs liquidity)
  - Sterilization (liquidity neutralisation) vs Demonetisation / Debt Management
- Question templates: 3-statement policy-action direction check; single-statement definition of sterilization; assertion-reason (forex inflow → rupee injection → OMO sale)
- Distractor bank:
  - [If inflation is too high, RBI is likely to buy Government Securities to absorb liquidity | False: buying G-Secs injects money and worsens inflation]
  - [Sterilization refers to RBI's regulatory oversight of payment and settlement systems | False: it is a liquidity-neutralising OMO tool]
- Variant levers: flip the claim (buy vs sell G-Secs/USD) / adjacent concept (Market Stabilisation Scheme [MSS] bonds vs regular OMO) / combine with a second concept (US Fed rate cuts and capital inflows)
- Update-sensitive: N

---

### CC-MBP-005 | RBI Statutory Mandate, Balance Sheet, Income & Section 7
- Tested in: [upsc_2021_gs1_econ_01 (2021), upsc_2025_gs1_econ_02 (2025)]
- Atomic facts:
  - F1: RBI Governor is appointed by the Central Government and derives powers from the RBI Act, 1934 (statutory, not constitutional); Section 7 of RBI Act, 1934 empowers the Central Government to issue directions to RBI in public interest after consulting the Governor | NCERT / RBI Act 1934 (timeless statutory fact) | 2026-12-20
  - F2: RBI's major income sources include interest on domestic G-Secs (acquired via OMOs) and returns/gains on foreign exchange reserves; printing currency notes is an expenditure, and RBI does not lend directly to private corporates or manage pension funds | NCERT / RBI Annual Report (timeless concept) | 2026-12-20
- Common traps / confusable pairs:
  - Section 7 of RBI Act (statutory) vs Constitution of India (trap)
  - Cost item (note printing) vs Income item (interest on G-Secs/forex)
- Question templates: 3-statement statutory authority check; multi-item ("which of the following are income sources of RBI?")
- Distractor bank:
  - [Certain provisions in the Constitution of India give the Central Government the right to issue directions to the RBI in public interest | False: power comes from Section 7 of RBI Act, 1934, not the Constitution]
  - [Printing and distributing currency notes is a major source of non-interest income for the RBI | False: it is an operational expense; seigniorage arises from return on assets backing currency]
- Variant levers: swap the entity (Constitution vs RBI Act) / adjacent concept (Bimal Jalan Committee Economic Capital Framework [ECF] & RBI surplus transfer to GoI)
- Update-sensitive: N

---

### CC-MBP-006 | Commercial Bank Balance Sheet, CRR/SLR & Lender of Last Resort
- Tested in: [upsc_2019_gs1_econ_64 (2019), upsc_2021_gs1_econ_15 (2021)]
- Atomic facts:
  - F1: On a commercial bank's balance sheet, customer deposits are liabilities (owed back to depositors), while loans/advances, investments (G-Secs), and money at call/short notice are assets | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
  - F2: As 'Lender of Last Resort', RBI provides emergency liquidity to solvent banks facing a temporary liquidity crisis—it does not mean direct lending to trade/industry or deficit financing for the government | NCERT Class 12 Macroeconomics (timeless concept) | 2026-12-20
- Common traps / confusable pairs:
  - Deposits (bank liability) vs Advances (bank asset)
  - Lender of Last Resort (to banks) vs Banker to the Government (deficit/debt management)
- Question templates: single-statement accounting classification; 3-statement function conflation check
- Distractor bank:
  - [Deposits held by customers are the largest asset on a commercial bank's balance sheet | False: deposits are liabilities]
  - [Lender of Last Resort means RBI lends directly to private industry bodies during recessions | False: applies to banks facing temporary liquidity stress]
- Variant levers: flip the claim (asset vs liability) / adjacent concept (External Benchmark Lending Rate [EBLR] vs MCLR transmission)
- Update-sensitive: N

---

### CC-MBP-007 | NBFC Regulatory Boundaries & Scale-Based Regulation (SBR)
- Tested in: [upsc_2026_gs1_econ_99 (2026), upsc_2024_gs1_econ_42 (2024), upsc_2015_gs1_econ_14 (2015)]
- Atomic facts:
  - F1: NBFCs cannot accept demand deposits, cannot issue cheques drawn on themselves, and their depositors do NOT receive DICGC deposit insurance | https://www.dicgc.org.in/guide-to-deposit-insurance | 2026-12-20
  - F2: Not all NBFCs are regulated by RBI; exempted categories (e.g., Venture Capital Funds, Insurance Companies, Housing Finance/Chit Funds under specific acts) are regulated by SEBI, IRDAI, etc. | https://m.rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=12965 | 2025-11-28
  - F3: Under RBI's Scale-Based Regulation (SBR), NBFCs are classified into 4 layers by size, activity, and risk: Base Layer (NBFC-BL), Middle Layer (NBFC-ML), Upper Layer (NBFC-UL), and Top Layer (NBFC-TL, ideally empty unless systemic risk rises) | https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12179 | 2021-10-22
  - F4: Under SBR, NPA classification norm is harmonised to >90 days overdue across NBFCs, IPO funding is capped at ₹1 crore per borrower, and minimum Net Owned Fund (NOF) for NBFC-ICC/MFI/Factors rises to ₹10 crore by March 31, 2027 | https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12179 | 2021-10-22
- Common traps / confusable pairs:
  - "All NBFCs are regulated by RBI" (false absolute) vs exempted NBFCs
  - NBFC-TL (ideally empty) vs NBFC-UL (top ~15–17 systemically important NBFCs, e.g., Bajaj Finance, REC, PFC in 2026–27 list: https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=63301 | 2026-08-06)
- Question templates: 3-statement SBR layer test; 2-statement bank vs NBFC comparison; how-many-correct (NBFC restrictions)
- Distractor bank:
  - [All NBFCs operating in India must be registered with and regulated exclusively by the RBI | False: several categories are exempted and regulated by SEBI/IRDAI/State Govts]
  - [Under RBI's Scale-Based Regulation, the Top Layer contains the top 10 largest NBFCs by asset size | False: Top Layer is ideally empty; top NBFCs sit in the Upper Layer (NBFC-UL)]
  - [Depositors of deposit-taking NBFCs enjoy DICGC insurance up to ₹5 lakh | False: NBFC deposits are excluded from DICGC cover]
- Variant levers: flip the claim (Top vs Upper Layer) / adjacent concept (Prompt Corrective Action [PCA] framework extended to NBFCs) / update the data (March 31, 2027 ₹10 cr NOF milestone)
- Update-sensitive: Y

---

### CC-MBP-008 | DICGC Deposit Insurance & Bank Failure Resolution
- Tested in: [upsc_2026_gs1_econ_99 (2026) — secondary exclusion; adjacent high-yield cluster]
- Atomic facts:
  - F1: DICGC insures each depositor in an insured bank up to ₹5,00,000 (both principal and interest) held in the same right and same capacity; deposits across different branches of the same bank are aggregated | https://www.dicgc.org.in/guide-to-deposit-insurance | 2026-12-20
  - F2: DICGC covers all commercial banks (including foreign bank branches in India, LABs, RRBs) and all cooperative banks, but does NOT cover Primary Cooperative Societies, NBFCs, inter-bank deposits, or Central/State/foreign government deposits | https://www.dicgc.org.in/guide-to-deposit-insurance | 2026-12-20
  - F3: Under the DICGC (Amendment) Act, 2021, depositors of a bank placed under RBI moratorium/restrictions receive interim insured payouts up to ₹5 lakh within 90 days | https://www.dicgc.org.in/FAQs | 2026-12-20
- Common traps / confusable pairs:
  - ₹5 lakh per bank (correct) vs ₹5 lakh per branch (trap)
  - Cooperative Banks (covered) vs Primary Cooperative Societies (not covered)
- Question templates: how-many-correct (entities/deposits covered by DICGC); 3-statement DICGC rules check
- Distractor bank:
  - [DICGC insures deposits up to ₹5 lakh per branch of a bank | False: aggregated across all branches of the same bank]
  - [Inter-bank deposits and State Government deposits are covered by DICGC | False: explicitly excluded]
  - [Primary Agricultural Credit Societies (PACS) are insured by DICGC | False: primary cooperative societies are excluded]
- Variant levers: swap the entity (Cooperative Bank vs Primary Cooperative Society) / flip the claim (per branch vs per bank; principal only vs principal + interest)
- Update-sensitive: N

---

### CC-MBP-009 | Basel III, Capital Adequacy Ratio (CAR) & Stressed Assets / ICR
- Tested in: [upsc_2015_gs1_econ_05 (2015), upsc_2017_gs1_econ_64 (2017), upsc_2018_gs1_econ_16 (2018), upsc_2019_gs1_econ_72 (2019), upsc_2020_gs1_econ_62 (2020)]
- Atomic facts:
  - F1: Basel III (by Basel Committee on Banking Supervision) strengthens bank capital adequacy (CRAR/CAR), leverage, and liquidity (LCR, NSFR) to absorb borrower default shocks | NCERT / RBI Basel III Guidelines (timeless concept) | 2026-12-20
  - F2: Minimum Capital Adequacy Ratio (CAR) in India is mandated by RBI (9% CRAR + 2.5% Capital Conservation Buffer = 11.5%), not decided independently by each bank | UNVERIFIED (exact RBI Master Circular URL not queried; standard RBI Basel III norm) | 2026-12-20
  - F3: Interest Coverage Ratio ($\text{ICR} = \frac{\text{EBIT}}{\text{Interest Expense}}$) measures debt-servicing capacity; a higher ICR indicates stronger repayment capacity (lower credit risk) | NCERT / RBI FSR (timeless concept) | 2026-12-20
  - F4: Stressed-asset resolution frameworks include RBI's S4A (2016), Inter-Creditor Agreement (ICA under Project Sashakt, 2018), and IBC (2016) | https://m.rbi.org.in/Scripts/NotificationUser.aspx?Id=10446&Mode=0 | 2016-06-13
- Common traps / confusable pairs:
  - Higher ICR = better (correct) vs worse (reversed-direction trap)
  - RBI-mandated CAR vs bank-decided CAR
- Question templates: 2-statement CAR/Basel check; 3-statement ICR interpretation; pair-matching (LCR, NSFR, CAR, ICR)
- Distractor bank:
  - [The minimum Capital Adequacy Ratio is decided independently by each commercial bank's Board | False: mandated by RBI]
  - [The higher a borrowing firm's Interest Coverage Ratio, the worse is its ability to service its debt | False: higher ICR = stronger debt servicing]
- Variant levers: flip the claim (higher vs lower ICR) / adjacent concept (NARCL / IDRCL bad-bank structure; IBC Pre-Packaged Insolvency for MSMEs)
- Update-sensitive: N

---

### CC-MBP-010 | Differentiated & Cooperative Banks (SFBs, UCBs, Foreign Bank WOS, Lead Bank)
- Tested in: [upsc_2017_gs1_econ_40 (2017), upsc_2019_gs1_econ_61 (2019), upsc_2021_gs1_econ_05 (2021), upsc_2024_gs1_econ_49 (2024)]
- Atomic facts:
  - F1: Small Finance Banks (SFBs) further financial inclusion via savings vehicles and credit to small business units, small/marginal farmers, micro/small industries, and unorganised sector entities | https://m.rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=13135 | 2025-11-28
  - F2: Urban Cooperative Banks (UCBs) are regulated by RBI for banking functions (strengthened by Banking Regulation Amendment Act, 2020 allowing equity/preference share issuance), not by local boards of State Governments | https://prsindia.org/billtrack/the-banking-regulation-amendment-bill-2020-1054 | 2020-09-29
  - F3: Foreign bank Wholly Owned Subsidiaries (WOS) in India have a minimum initial paid-up voting equity capital requirement (₹500 cr), and at least 50% of their board directors must be Indian nationals/NRIs/PIOs | https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=13167&Mode=0 | 2025-11-28
  - F4: Service Area Approach (1989) was implemented under RBI's Lead Bank Scheme for planned rural credit allocation | RBI Lead Bank Scheme (timeless historical fact) | 2026-12-20
- Common traps / confusable pairs:
  - SFBs (can lend & take deposits) vs Payments Banks (cannot lend, max ₹2 lakh deposit)
  - UCBs regulated by RBI + RCS vs State local boards (trap)
  - Foreign bank WOS: minimum capital required (correct) vs "no minimum capital" (trap)
- Question templates: 2-statement WOS/UCB check; 3-statement SFB vs Payments Bank comparison
- Distractor bank:
  - [There is no minimum capital requirement for setting up a Wholly Owned Subsidiary of a foreign bank in India | False: RBI mandates minimum paid-up capital]
  - [Urban Cooperative Banks are supervised and regulated by local boards set up by State Governments | False: banking functions are regulated by RBI]
  - [Small Finance Banks are prohibited from lending to micro and small industries | False: that is their core mandate; Payments Banks are prohibited from lending]
- Variant levers: swap the entity (SFB vs Payments Bank) / flip the claim (board nationality threshold 50%)
- Update-sensitive: N

---

### CC-MBP-011 | PSB Governance — Banks Board Bureau (BBB) to FSIB
- Tested in: [upsc_2018_gs1_econ_96 (2018), upsc_2019_gs1_econ_73 (2019), upsc_2022_gs1_econ_64 (2022)]
- Atomic facts:
  - F1: Financial Services Institutions Bureau (FSIB) replaced the Banks Board Bureau (BBB) in 2022 as an autonomous body mandated to recommend whole-time directors and non-executive chairpersons for Public Sector Banks (PSBs), Financial Institutions (FIs), and Public Sector Insurance Companies (PSICs) | https://fsib.org.in/ | 2026-12-16
  - F2: The Chairperson of BBB (and now FSIB) is appointed by the Central Government—NOT the RBI Governor ex-officio | https://fsib.org.in/ | 2026-12-16
- Common traps / confusable pairs:
  - FSIB Chairperson (Central Govt appointee) vs RBI Governor (classic ex-officio trap)
  - FSIB scope (PSBs + FIs + PSICs) vs BBB's narrower original PSB scope
- Question templates: 3-statement FSIB mandate/chairperson check; single-statement PSB head selection body
- Distractor bank:
  - [The Governor of RBI is the ex-officio Chairman of the Financial Services Institutions Bureau (FSIB) | False: appointed by the Central Government]
  - [FSIB recommends directors exclusively for Public Sector Banks and excludes Public Sector Insurance Companies | False: covers PSBs, FIs, and PSICs]
- Variant levers: swap the entity (BBB vs FSIB; RBI Governor vs Central Govt) / update the data (FSIB replacing BBB)
- Update-sensitive: N

---

### CC-MBP-012 | CBDC (Digital Rupee / e-Rupee) vs UPI
- Tested in: [upsc_2023_gs1_econ_72 (2023), upsc_2024_gs1_econ_53 (2024), upsc_2026_gs1_econ_90 (2026)]
- Atomic facts:
  - F1: Digital Rupee (e-Rupee / CBDC) is a sovereign currency issued by RBI appearing as a liability on RBI's balance sheet, convertible at par with physical cash and commercial bank money | RBI Concept Note on CBDC (timeless design fact) | 2026-12-20
  - F2: UPI is a payment rail transferring commercial bank money (liability of the user's bank), whereas CBDC is sovereign central bank money (liability of RBI) | RBI Concept Note on CBDC (timeless design fact) | 2026-12-20
  - F3: CBDCs can support programmability (expiry/purpose-bound spending) and cross-border settlement without USD/SWIFT, but are NOT insured against inflation | RBI Concept Note on CBDC (timeless design fact) | 2026-12-20
- Common traps / confusable pairs:
  - Liability of RBI (CBDC) vs Liability of commercial bank (UPI)
  - Legal tender / convertible at par (true) vs "insured against inflation" (absurd trap)
- Question templates: single-statement UPI vs CBDC liability comparison; 3-statement CBDC features; assertion-reason (programmability & cross-border settlement)
- Distractor bank:
  - [Digital Rupee is insured against inflation by its very cryptographic design | False: fiat currency loses purchasing power with inflation]
  - [In both UPI and CBDC transactions, the underlying monetary liability lies with the user's commercial bank | False: CBDC is a direct liability of RBI]
- Variant levers: flip the claim (liability holder) / adjacent concept (CBDC-Wholesale vs CBDC-Retail; offline CBDC)
- Update-sensitive: N

---

### CC-MBP-013 | Retail & Wholesale Payment Rails (NPCI, UPI, RuPay, BHIM, RTGS/NEFT, Data Localization)
- Tested in: [upsc_2017_gs1_econ_43 (2017), upsc_2017_gs1_econ_79 (2017), upsc_2018_gs1_econ_06 (2018), upsc_2018_gs1_econ_15 (2018), upsc_2018_gs1_econ_28 (2018), upsc_2019_gs1_econ_87 (2019), upsc_2025_gs1_econ_68 (2025), upsc_2025_gs1_econ_69 (2025)]
- Atomic facts:
  - F1: NPCI operates retail payment rails including UPI, IMPS, RuPay, National Financial Switch (NFS for ATMs), and AePS | https://www.npci.org.in/uploads/Product_Booklet_e7ea5e65cc.pdf | 2026-12-20
  - F2: RTGS settles transactions individually in real time (min ₹2 lakh), whereas NEFT settles in half-hourly batches; BOTH operate 24x7x365 with zero charges on inward transactions | RBI RTGS/NEFT FAQs (timeless operational rule) | 2026-12-20
  - F3: UPI international merchant payments are live in countries including UAE, Singapore, France, Bhutan, Nepal, Sri Lanka, and Mauritius (not Germany or Bangladesh) | https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2106794 | 2025-02-27
  - F4: RBI's April 2018 directive mandates storing entire payment system data ONLY in India and submitting a System Audit Report (SAR) to RBI (not CAG), with no PSU ownership requirement | https://www.rbi.org.in/scripts/notificationUser.aspx?Id=11244 | 2026-12-20
- Common traps / confusable pairs:
  - RTGS (real-time gross) vs NEFT (half-hourly batch)
  - Outdated timing trap ("RTGS not available on Sundays")
  - SAR submitted to RBI (correct) vs CAG (trap)
  - Merchant Discount Rate (fee paid by merchant to bank) vs customer cashback
- Question templates: 3-statement RTGS vs NEFT comparison; how-many-correct (countries accepting UPI); 2-statement NPCI/data localization check
- Distractor bank:
  - [While NEFT operates 24x7, RTGS is restricted to banking working hours | False: both have been 24x7x365 since Dec 2020]
  - [Payment system providers must submit their data-localization System Audit Report to the CAG | False: submitted to RBI]
  - [UPI is operational for merchant payments in Germany and Bangladesh | False: not live in these countries]
- Variant levers: update the data (new UPI international partner countries in 2026–27) / adjacent concept (UPI Lite, UPI 123PAY, Bharat Bill Payment System [BBPS])
- Update-sensitive: Y

---

### CC-MBP-014 | Credit & Financial Inclusion DPI (TReDS/M1xchange, Account Aggregator, ULI, FI-Index)
- Tested in: [upsc_2026_gs1_econ_88 (2026), upsc_2026_gs1_econ_93 (2026)]
- Atomic facts:
  - F1: RBI's Financial Inclusion Index (FI-Index) has three broad parameters: Access (35%), Usage (45%), and Quality (20%), with no base year | https://rbi.org.in/scripts/FS_PressRelease.aspx?prid=52068&fn=2754 | 2021-08-17
  - F2: M1xchange is an RBI-licensed Trade Receivables Discounting System (TReDS) platform facilitating collateral-free invoice/bill discounting for MSMEs | https://www.m1xchange.com/treds/ | 2026-12-20
  - F3: Unified Lending Interface (ULI) is an RBI digital public infrastructure platform creating common rails for frictionless, consent-based credit delivery (complementing UPI and Account Aggregator) | https://m.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24440 | 2026-09-25
  - F4: Account Aggregators (NBFC-AA) are RBI-regulated entities enabling consent-based financial data sharing without storing or reading the underlying data | https://m.rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=12965 | 2025-11-28
- Common traps / confusable pairs:
  - FI-Index weights: Usage (45%) > Access (35%) > Quality (20%)
  - TReDS (invoice discounting marketplace) vs direct lender / credit rating agency
  - Account Aggregator (data fiduciary, cannot view/store data) vs Credit Information Company (CIBIL)
- Question templates: 3-statement ULI / Account Aggregator / TReDS mechanics; single-statement FI-Index sub-indices
- Distractor bank:
  - [Account Aggregators store and analyse customer financial data to generate credit scores | False: AAs are blind data-sharing conduits and cannot store/read data]
  - [GDP contribution is one of the three broad parameters of RBI's Financial Inclusion Index | False: Access, Usage, and Quality]
  - [TReDS platforms provide direct collateralised term loans to MSMEs | False: they are electronic marketplaces for collateral-free invoice discounting]
- Variant levers: swap the entity (ULI vs UPI vs Account Aggregator) / flip the claim (highest weight in FI-Index)
- Update-sensitive: Y

---

### CC-MBP-015 | Syndicated Lending & Priority Sector Lending (PSL)
- Tested in: [upsc_2024_gs1_econ_52 (2024), upsc_2023_gs1_econ_71 (2023)]
- Atomic facts:
  - F1: A syndicated loan spreads borrower default risk across multiple lenders and can be structured as either a fixed lump-sum term loan OR a revolving credit line | Standard banking concept (timeless) | 2026-12-20
  - F2: Under RBI Priority Sector Lending (PSL) Directions, all bank loans to MSMEs qualify for classification under priority sector lending | https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=5204 | 2026-11-06
- Common traps / confusable pairs:
  - Syndicated loan "cannot be a credit line" (false absolute restriction)
  - Reverse-absolute trap on MSME PSL ("All bank loans to MSMEs qualify under PSL" is TRUE)
- Question templates: assertion-reason (syndicated loan risk-sharing vs structure); 2-statement PSL eligibility check
- Distractor bank:
  - [A syndicated loan can only be a fixed lump-sum amount and cannot be structured as a credit line | False: can be a revolving credit line]
  - [Only micro enterprises, and not medium enterprises, qualify for Priority Sector Lending by banks | False: all MSMEs qualify under RBI PSL directions]
- Variant levers: flip the claim (reverse-absolute trap) / adjacent concept (Priority Sector Lending Certificates [PSLCs] & RIDF shortfall deposits)
- Update-sensitive: N

---

Pass 4 (Topic #2: Money, banking & payments) done. Next: Name the next topic cluster from the 10 fixed topics (or say "Index" after all desired clusters are complete).