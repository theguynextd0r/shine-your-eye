# Where the bank list comes from

`ScamChecks.BANKS` in `site/js/checks.js` tells visitors "X's real address is …" and decides
which links count as a bank's own. Every entry was checked on **21 December 2026**.
Re-check before relying on it; banks merge and rename.

| Bank | Official domains | NUBAN code | Checked against |
| --- | --- | --- | --- |
| Access Bank | accessbankplc.com | 044 | CIBN bank directory; bank contact emails |
| Ecobank | ecobank.com | 050 | CIBN bank directory |
| Fidelity Bank | fidelitybank.ng | 070 | fidelitybank.ng; App Store listing |
| First Bank | firstbanknigeria.com, firstbankgroup.com | 011 | CIBN directory; official complaints email |
| FCMB | fcmb.com | 214 | CIBN directory; official customer email |
| GTBank / GTCO | gtbank.com, gtcoplc.com | 058 | gtbank.com links to gtcoplc.com |
| Keystone Bank | keystonebankng.com | 082 | App Store listing (official email) |
| Polaris Bank | polarisbanklimited.com | 076 | polarisbanklimited.com; CIBN directory |
| Stanbic IBTC | stanbicibtcbank.com, stanbicibtc.com | 221 | stanbicibtc.com names stanbicibtcbank.com |
| Sterling Bank | sterling.ng | 232 | sterling.ng; App Store listing |
| UBA | ubagroup.com | 033 | CIBN directory |
| Union Bank | unionbankng.com | 032 | unionbankng.com |
| Unity Bank | unitybankng.com | 215 | unitybankng.com |
| Wema Bank / ALAT | wemabank.com, alat.ng | 035 | ALAT App Store listing names both |
| Zenith Bank | zenithbank.com | 057 | CIBN directory |
| OPay | opayweb.com | (not covered) | App Store listing. Note: opay.com is **not** OPay's; it is a domain for sale |
| PalmPay | palmpay.com | (not covered) | App Store listing |
| Moniepoint | moniepoint.com | (not covered) | App Store listing |
| Kuda | kuda.com, kudabank.com | (not covered) | App Store listings |

NUBAN codes match the CBN's NUBAN documents (2010 proposal, 2018 exposure circular) and
published bank-code lists. Under the CBN's 2020 revised NUBAN standard a bank's 3-digit code
is padded to 6 digits with leading zeros, which gives the same check digit, so the check is
unchanged for these banks. Fintechs (other financial institutions) use a different code and
are not covered.

Left out on purpose: `sterlingbankng.com` (Sterling's old address; current owner not
confirmed), `fidelitybankplc.com` (named by one directory only).

## Other well-known names (link checks only)

`ScamChecks.BRANDS` lists 25 companies whose names scam links often borrow: Nigerian
telcos and shops (MTN, Airtel, Glo, Jumia, NIPOST) and big names abroad (Amazon, Apple,
PayPal, Netflix, Microsoft, Google, Facebook, Instagram, WhatsApp, DHL, FedEx, UPS, USPS,
Royal Mail, the IRS, Chase, Wells Fargo, Bank of America, Coinbase, Binance). Their main
web addresses are widely known and were not re-checked one by one like the banks above.
They only decide two things: "this is X's own address" and "this address borrows X's name".
