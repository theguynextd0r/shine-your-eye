// Shine Your Eye: the scam checks. Pure functions, no page, no network.
//
// The page's "Check it" button, the agents' website_* tools, the bridge that other agent
// sites call, and the evidence script (eval/run_eval.mjs) all run this same file, so the
// verdict is always decided by this code and never by a model. The model only explains it.
//
// Nothing here opens a link or contacts anyone. Links are judged by how they are written.

/**
 * Text, link and account-number checks for messages Nigerians receive by SMS or WhatsApp.
 */
export class ScamChecks {
  static VERSION = "1.4.1";

  /** Points per finding. A verdict comes from the total and from any high finding. */
  static POINTS = { high: 4, medium: 2, low: 1, info: 0 };

  /** Verdict codes and the words the page shows for them. Never "safe". */
  static VERDICTS = {
    likely_scam: "LIKELY SCAM",
    suspicious: "BE CAREFUL",
    no_red_flags_found: "NO RED FLAGS FOUND (not a guarantee)",
  };

  /**
   * Banks and fintechs. domains: their own websites, each checked on 21 Dec 2026 against the
   * bank's own site, its official app listing or the CIBN bank directory (docs/BANK_SOURCES.md).
   * nuban: the 3-digit CBN bank code used by the NUBAN check digit, or null when the
   * institution uses the newer numbering this check does not cover.
   */
  static BANKS = [
    { id: "access", name: "Access Bank", aliases: ["access bank", "accessbank", "access"], tokens: ["accessbank", "accessbankplc"], domains: ["accessbankplc.com"], nuban: "044" },
    { id: "ecobank", name: "Ecobank", aliases: ["ecobank"], tokens: ["ecobank"], domains: ["ecobank.com"], nuban: "050" },
    { id: "fidelity", name: "Fidelity Bank", aliases: ["fidelity bank", "fidelity"], tokens: ["fidelity", "fidelitybank"], domains: ["fidelitybank.ng"], nuban: "070" },
    { id: "firstbank", name: "First Bank", aliases: ["first bank", "firstbank", "fbn"], tokens: ["firstbank", "firstbanknigeria", "fbn"], domains: ["firstbanknigeria.com", "firstbankgroup.com"], nuban: "011" },
    { id: "fcmb", name: "FCMB", aliases: ["fcmb", "first city monument"], tokens: ["fcmb"], domains: ["fcmb.com"], nuban: "214" },
    { id: "gtbank", name: "GTBank (Guaranty Trust)", aliases: ["gtbank", "gtb", "gtco", "guaranty trust"], tokens: ["gtbank", "gtco", "gtb", "guarantytrust"], domains: ["gtbank.com", "gtcoplc.com"], nuban: "058" },
    { id: "keystone", name: "Keystone Bank", aliases: ["keystone bank", "keystone"], tokens: ["keystone", "keystonebank"], domains: ["keystonebankng.com"], nuban: "082" },
    { id: "polaris", name: "Polaris Bank", aliases: ["polaris bank", "polaris"], tokens: ["polaris", "polarisbank"], domains: ["polarisbanklimited.com"], nuban: "076" },
    { id: "stanbic", name: "Stanbic IBTC", aliases: ["stanbic ibtc", "stanbic"], tokens: ["stanbic", "stanbicibtc"], domains: ["stanbicibtcbank.com", "stanbicibtc.com"], nuban: "221" },
    { id: "sterling", name: "Sterling Bank", aliases: ["sterling bank", "sterling"], tokens: ["sterling", "sterlingbank"], domains: ["sterling.ng"], nuban: "232" },
    { id: "uba", name: "UBA", aliases: ["uba", "united bank for africa"], tokens: ["uba", "ubagroup"], domains: ["ubagroup.com"], nuban: "033" },
    { id: "union", name: "Union Bank", aliases: ["union bank", "unionbank"], tokens: ["unionbank", "unionbankng"], domains: ["unionbankng.com"], nuban: "032" },
    { id: "unity", name: "Unity Bank", aliases: ["unity bank"], tokens: ["unitybank"], domains: ["unitybankng.com"], nuban: "215" },
    { id: "wema", name: "Wema Bank", aliases: ["wema bank", "wema", "alat"], tokens: ["wema", "wemabank", "alat"], domains: ["wemabank.com", "alat.ng"], nuban: "035" },
    { id: "zenith", name: "Zenith Bank", aliases: ["zenith bank", "zenith"], tokens: ["zenith", "zenithbank"], domains: ["zenithbank.com"], nuban: "057" },
    { id: "opay", name: "OPay", aliases: ["opay"], tokens: ["opay"], domains: ["opayweb.com"], nuban: null },
    { id: "palmpay", name: "PalmPay", aliases: ["palmpay", "palm pay"], tokens: ["palmpay"], domains: ["palmpay.com"], nuban: null },
    { id: "moniepoint", name: "Moniepoint", aliases: ["moniepoint"], tokens: ["moniepoint"], domains: ["moniepoint.com"], nuban: null },
    { id: "kuda", name: "Kuda", aliases: ["kuda"], tokens: ["kuda", "kudabank"], domains: ["kuda.com", "kudabank.com"], nuban: null },
  ];

  /**
   * Well-known companies and agencies that scam links borrow, in Nigeria and abroad. Only
   * the link checks use them (whose address is real, which address borrows a name); they
   * have no account-number check. Names match as whole words in the address.
   */
  static BRANDS = [
    { id: "mtn", name: "MTN", tokens: ["mtn", "mtnng", "mymtn"], domains: ["mtn.ng", "mtn.com", "mtnonline.com"] },
    { id: "airtel", name: "Airtel", tokens: ["airtel", "myairtel"], domains: ["airtel.com.ng", "airtel.com", "airtel.africa", "airtel.in"] },
    { id: "glo", name: "Glo", tokens: ["gloworld", "globacom"], domains: ["gloworld.com"] },
    { id: "jumia", name: "Jumia", tokens: ["jumia"], domains: ["jumia.com.ng", "jumia.com"] },
    { id: "nipost", name: "NIPOST", tokens: ["nipost"], domains: ["nipost.gov.ng"] },
    { id: "amazon", name: "Amazon", tokens: ["amazon", "amzn"], domains: ["amazon.com", "amazon.co.uk", "amazon.de", "amazon.ca", "amazon.in", "amzn.to", "amazonaws.com", "media-amazon.com"] },
    { id: "apple", name: "Apple", tokens: ["apple", "appleid", "icloud", "itunes"], domains: ["apple.com", "icloud.com"] },
    { id: "paypal", name: "PayPal", tokens: ["paypal"], domains: ["paypal.com", "paypal.me"] },
    { id: "netflix", name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"] },
    { id: "microsoft", name: "Microsoft", tokens: ["microsoft", "office365", "outlook", "hotmail", "msft"], domains: ["microsoft.com", "live.com", "outlook.com", "office.com", "office365.com"] },
    { id: "google", name: "Google", tokens: ["google", "gmail"], domains: ["google.com", "gmail.com", "google.com.ng", "youtube.com"] },
    { id: "facebook", name: "Facebook / Meta", tokens: ["facebook", "fb"], domains: ["facebook.com", "fb.com", "meta.com", "fb.me"] },
    { id: "instagram", name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"] },
    { id: "whatsapp", name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "wa.me", "whatsapp.net"] },
    { id: "dhl", name: "DHL", tokens: ["dhl"], domains: ["dhl.com", "dhl.de"] },
    { id: "fedex", name: "FedEx", tokens: ["fedex"], domains: ["fedex.com"] },
    { id: "ups", name: "UPS", tokens: ["ups"], domains: ["ups.com"] },
    { id: "usps", name: "USPS", tokens: ["usps"], domains: ["usps.com"] },
    { id: "royalmail", name: "Royal Mail", tokens: ["royalmail"], domains: ["royalmail.com"] },
    { id: "irs", name: "the IRS", tokens: ["irs"], domains: ["irs.gov"] },
    { id: "chase", name: "Chase", tokens: ["chase"], domains: ["chase.com"] },
    { id: "wellsfargo", name: "Wells Fargo", tokens: ["wellsfargo"], domains: ["wellsfargo.com"] },
    { id: "bofa", name: "Bank of America", tokens: ["bankofamerica", "bofa"], domains: ["bankofamerica.com"] },
    { id: "coinbase", name: "Coinbase", tokens: ["coinbase"], domains: ["coinbase.com"] },
    { id: "binance", name: "Binance", tokens: ["binance"], domains: ["binance.com"] },
  ];

  /** Government bodies scammers pretend to be. Their sites end in .gov.ng. */
  static AUTHORITIES = [
    { id: "cbn", name: "Central Bank of Nigeria (CBN)", pattern: /\b(cbn|central bank( of nigeria)?)\b/i, tokens: ["cbn", "centralbank"] },
    { id: "efcc", name: "EFCC", pattern: /\befcc\b/i, tokens: ["efcc"] },
    { id: "ncc", name: "NCC", pattern: /\bncc\b|\bnigerian communications commission\b/i, tokens: ["ncc"] },
    { id: "nimc", name: "NIMC (NIN)", pattern: /\bnimc\b/i, tokens: ["nimc"] },
    { id: "firs", name: "FIRS (tax)", pattern: /\bfirs\b/i, tokens: ["firs"] },
    { id: "police", name: "Nigeria Police", pattern: /\b(nigeria(n)? police|npf|dss|ndlea)\b/i, tokens: ["npf", "police"] },
    { id: "nibss", name: "NIBSS", pattern: /\bnibss\b/i, tokens: ["nibss"] },
    { id: "inec", name: "INEC", pattern: /\binec\b/i, tokens: ["inec"] },
    { id: "jamb", name: "JAMB", pattern: /\bjamb\b/i, tokens: ["jamb"] },
  ];

  /** Link shorteners hide where a link really goes. */
  static SHORTENERS = ["bit.ly", "tinyurl.com", "cutt.ly", "t.ly", "rb.gy", "is.gd", "shorturl.at", "tiny.cc", "ow.ly", "s.id", "rebrand.ly", "goo.gl", "t.co", "buff.ly", "bitly.com", "short.gy", "v.gd", "lnkd.in", "shorte.st", "urlz.fr", "tinu.be"];

  /** Free hosts and form builders, where anyone can put up a page in minutes. */
  static FREE_HOSTS = ["blogspot.com", "weebly.com", "wixsite.com", "000webhostapp.com", "glitch.me", "firebaseapp.com", "web.app", "netlify.app", "vercel.app", "pages.dev", "github.io", "sites.google.com", "forms.gle", "docs.google.com", "wordpress.com", "godaddysites.com", "square.site", "carrd.co", "jimdosite.com", "webflow.io", "framer.website", "my.canva.site", "typedream.app", "replit.app", "onrender.com", "herokuapp.com", "linktr.ee", "beacons.ai"];

  /** Top-level domains that cost almost nothing and turn up often in phishing. */
  static CHEAP_TLDS = ["xyz", "top", "click", "site", "online", "live", "icu", "buzz", "rest", "cfd", "sbs", "lol", "tk", "ml", "ga", "cf", "gq", "pw", "work", "fit", "loan", "win", "bid", "vip", "monster", "quest", "cyou", "bond", "mom"];

  /** Domain endings with two parts, so the name before them is the owner's. */
  static TWO_PART_SUFFIXES = ["com.ng", "gov.ng", "org.ng", "edu.ng", "net.ng", "name.ng", "mil.ng", "sch.ng", "co.uk", "org.uk", "com.gh", "co.za", "com.au", "co.ke"];

  /** Endings accepted for links written without http:// or www. */
  static BARE_TLDS = ["com", "net", "org", "ng", "info", "io", "co", "me", "app", "dev", "ly", "gl", "ru", "cn", "biz", "us", "uk", "cc", "page", "shop", "store", "link", "at", "gd", "id", "ai", "so"].concat(ScamChecks.CHEAP_TLDS);

  /**
   * Text rules. Each has an id, a severity, a short title, a plain reason, the pattern
   * that finds the quote, and optional conditions:
   * - also: another pattern that must appear somewhere in the message;
   * - needs: "link", "phone" or "money" that must appear in the message;
   * - notAfter: a pattern that, just before the quote, means the opposite (a warning).
   */
  static TEXT_RULES = [
    {
      id: "asks_for_secret",
      severity: "high",
      title: "Asks for your PIN, OTP, password, card or BVN",
      why: "No bank, telco or government office asks you to send these. Anyone who has them can empty your account.",
      pattern: /\b(send|share|provide|give|reply( with)?|forward|confirm|enter|input|tell|drop|submit|type|read out|call out|disclose)\b[^.\n]{0,40}?\b(otp|pin|password|passcode|cvv|card (number|details)|atm card (number|details)?|token( code)?|one[- ]time (password|code)|verification code|login details|bvn|the code)\b/i,
      notAfter: /(do not|don'?t|dont|never|no one|nobody|not|won'?t|will never)\s+(\w+\s+){0,2}$/i,
    },
    {
      id: "asks_for_code_sent",
      severity: "high",
      title: "Asks for a code that was sent to your phone",
      why: "A code sent to your phone is a key to your account. Whoever asks you to forward it wants to use it.",
      pattern: /\b(code|otp|pin)\b[^.\n]{0,20}\b(sent to (you|your (phone|line|number))|you (just )?(got|received)|wey (we )?(send|enter))\b/i,
      notAfter: /(do not|don'?t|never|not)\s+(\w+\s+){0,4}$/i,
    },
    {
      id: "block_threat",
      severity: "medium",
      title: "Threatens to block or suspend your account",
      why: "Scammers use fear so you act before you think. Your bank tells you about problems in its app or branch, not with a threat by text.",
      pattern: /\b(account|bvn|nin|card|atm|sim|line|wallet|profile|number)\b[^.\n]{0,60}?\b(will be |has been |is |go |are )?(block(ed)?|suspend(ed)?|restrict(ed)?|deactivat(ed|e|ion)|frozen|freeze|barred|disabled|clos(ed|ure)|terminat(ed|e|ion)|flagged|lock(ed)?|blacklist(ed)?)\b/i,
    },
    {
      id: "urgency",
      severity: "low",
      title: "Rushes you",
      why: "A short deadline is meant to stop you checking with anyone.",
      pattern: /\bwithin (the next )?\d{1,2} ?(hours?|hrs?|minutes?|mins?)\b|\b(blocked|suspended|deactivated|disabled|closed|restricted|expires?|expired|deleted|lost|cancell?ed|forfeited|reversed|frozen)\b[^.\n]{0,20}?\bin (the next )?\d{1,2} ?(hours?|hrs?|minutes?|mins?)\b|\bin (the next )?\d{1,2} ?(hours?|hrs?|minutes?|mins?)\b[^.\n]{0,15}?\b(or|else|to avoid|before)\b|\b(immediately|urgent(ly)?|right now|act now|today only|final (notice|warning|reminder)|last chance|expires? (today|soon)|asap|before it'?s too late)\b/i,
    },
    {
      id: "update_details",
      severity: "medium",
      title: "Asks you to update or verify your BVN, NIN or account",
      why: "Banks never collect BVN, NIN or account details through a link or a phone number in a message.",
      pattern: /\b(update|verify|validate|link|re-?activate|unblock|confirm|upgrade|re-?confirm|re-?validate|complete)\b[^.\n]{0,25}?\b(bvn|nin|kyc|account|details|profile|card|wallet)\b/i,
      needs: ["link", "phone"],
    },
    {
      id: "mistaken_transfer",
      severity: "high",
      title: "Says money was sent to you by mistake and asks you to send it back",
      why: "In this trick the 'payment' is a fake alert, or a stolen or loan-app transfer that is later reversed. If you refund it, you lose your own money.",
      pattern: /\b(mistake(nly)?|wrongly|erroneously|by error|in error|wrong (account|number)|wrong transfer)\b/i,
      also: /\b(refund|send (it |am |the money |them )?back|return (it|the money)|revers(e|al)|pay (it )?back|transfer (it |am )?back|kindly send|reverse it)\b/i,
    },
    {
      id: "prize",
      severity: "medium",
      title: "Says you won something you did not enter",
      why: "You cannot win a promo, grant or giveaway you never entered. The 'prize' is bait for a fee or your details.",
      pattern: /\b(congratulations?|congrats|you (have|'ve) (won|been selected|emerged)|you don win|lucky (winner|customer|number|subscriber)|giveaway|grand prize|cash prize|promo (winner|reward)|(selected|chosen) (for|as) (a |an |the )?(winner|beneficiary|recipient))\b/i,
      also: /\b(claim|prize|reward|won|win|grant|beneficiar\w*|promo|cash|airtime|gift)\b/i,
      needs: ["unofficialLink", "phone", "money"],
    },
    {
      id: "upfront_fee",
      severity: "high",
      title: "Asks you to pay a fee to receive something",
      why: "Real prizes, loans, jobs and parcels are not released after you pay a 'processing', 'clearance' or 'activation' fee to a personal account.",
      pattern: /\b(pay|send|transfer|deposit|remit|balance)\b[^.\n]{0,40}?\b(fee|charge|levy|tax|clearance|processing|registration|activation|insurance|logistics|unlock(ing)?|release|verification|form)( fee| charge| levy)?\b/i,
      also: /\b(claim|receive|releas\w*|unlock\w*|deliver\w*|approv\w*|disburs\w*|process\w*|activat\w*|win|won|prize|loan|parcel|package|job|grant|reward|employ\w*|recruit\w*|visa|scholarship|customs)\b/i,
    },
    {
      id: "investment_returns",
      severity: "high",
      title: "Promises money that grows too fast",
      why: "Doubling money or paying a percentage every day or week is how Ponzi schemes such as CBEX pulled people in before they collapsed.",
      pattern: /\b(double|triple|multiply) (your )?(money|investment|capital|funds|cash)\b|\b\d{1,3} ?% (daily|weekly|monthly|per (day|week|month)|every (day|week)|roi|returns?|profit|interest (daily|weekly))\b|\b(guaranteed|risk[- ]free|fixed) (daily |weekly )?(returns?|profit|income|payouts?)\b|\b(pay|give) you (₦|ngn|n)?\s?[\d,]+k? (every|each|per) (day|week|month)\b|\binvest\b[^.\n]{0,40}?\b(get|earn|receive|collect)\b[^.\n]{0,20}?(₦|ngn|n|\$|usdt)?\s?\d/i,
    },
    {
      id: "loan_bait",
      severity: "medium",
      title: "Offers an instant loan",
      why: "Fake and illegal loan apps lure people with instant loans, then charge fees or harass their contacts.",
      pattern: /\b(instant|quick|fast|urgent|easy|same[- ]day) (loan|cash|credit)\b|\bloan (has been |is )?(approved|ready|disbursed)\b|\bno collateral\b|\bwithout (bvn|collateral|guarantor)\b/i,
    },
    {
      id: "app_install",
      severity: "high",
      title: "Asks you to install an app from a link",
      why: "An app from a link, not the Play Store or App Store, can read your messages and codes.",
      pattern: /\.apk\b|\b(download|install)\b[^.\n]{0,30}?\b(app|apk|application)\b[^.\n]{0,20}?\b(from|via|using|with|on) (this|the|our) (link|website|site)\b/i,
    },
    {
      id: "job_lure",
      severity: "medium",
      title: "Offers a job or easy daily income out of nowhere",
      why: "Unexpected job offers that promise easy money usually end with a fee, a 'task' deposit or a request for your details.",
      pattern: /\byou (have been|'ve been|are) (shortlisted|selected|employed|recruited|hired)\b|\brecruitment (is )?(ongoing|open)\b|\bearn (₦|ngn|n)?\s?[\d,]+k? (daily|weekly|per day|a day)\b|\bwork from (home|your phone) and earn\b|\b(like|rate|review) (videos|posts|products) (and|to) earn\b/i,
    },
    {
      id: "job_pay_to_apply",
      severity: "high",
      title: "Asks you to pay to apply, interview or start a job",
      why: "Real employers do not charge for application forms, interviews, training, uniforms or medicals. Paying is how fake job offers make their money.",
      pattern: /\b(interview|application|registration|screening|training|uniform|medical|id card|onboarding|aptitude test|test|form|processing|kit|starter pack)\b[^.\n]{0,12}?\b(fee|fees|form|charge|levy|payment)\b|\b(pay|bring|come with)\b[^.\n]{0,40}?\bfor (your |the )?(interview|application|form|training|uniform|medical|id card|test|kit|starter pack)\b/i,
      also: /\b(job|jobs|interview|vacanc\w*|recruit\w*|shortlist\w*|employ\w*|position|role|offer letter|training|hiring|applicant|candidate|internship)\b/i,
      needs: ["money"],
    },
    {
      id: "job_free_email",
      severity: "medium",
      title: "A 'company' recruits from a free email address",
      why: "Real companies hire from their own email domain, not Gmail or Yahoo. Anyone can open a free address in a company's name.",
      pattern: /[\w.+-]+@(gmail|yahoo|ymail|outlook|hotmail|aol|proton(mail)?)\.com\b/i,
      also: /\b(job|interview|vacanc\w*|recruit\w*|shortlist\w*|employ\w*|position|hiring|hr|human resources|cv|resume|offer letter)\b/i,
    },
    {
      id: "job_odd_venue",
      severity: "medium",
      title: "Interview at a hotel, junction or private house",
      why: "Fake interviews at hotels or odd places are used for fees, forced 'business' recruitment, or worse. Real interviews happen at the company's office or online.",
      pattern: /\b(interview|screening|orientation|assessment|briefing)\b[^.\n]{0,80}?\b(hotel|guest ?house|lodge|motel|bus stop|junction|filling station|petrol station|uncompleted building|private residence|someone'?s house|beside|opposite)\b/i,
    },
    {
      id: "job_pay_too_good",
      severity: "medium",
      title: "Big pay with no experience or qualification needed",
      why: "High pay for anyone, with no experience, CV or interview, is bait. Real jobs ask what you can do.",
      pattern: /\b(no experience|no cv|no interview|ssce|o'?level|any (course|discipline|qualification)|no qualification|everybody (can|is) qualif\w*|all (graduates|applicants) (welcome|qualify))\b/i,
      also: /\b(salary|per month|monthly|weekly pay|per week|earn)\b[^.\n]{0,30}?(₦|ngn|n)?\s?\d{3,}|(₦|ngn|n)\s?[\d,]{5,}k?[^.\n]{0,20}\b(salary|per month|monthly|weekly)\b/i,
    },
    {
      id: "job_unasked_offer",
      severity: "high",
      title: "A job you never applied for, paying a lot per day, through a chat",
      why: "Texts saying you were 'selected', your 'CV passed' or 'HR recommends you', with ₦20,000 to ₦70,000 a day for easy or home work and a WhatsApp contact, are task scams: small payouts first, then 'deposits' you never get back.",
      pattern: /\byou (have been|'ve been|are|were) (selected|chosen|shortlisted)\b[^.\n]{0,40}?\b(work|job|opportunit\w*|position|role)\b|\byour (job |work )?(request|application|cv|resume)\b[^.\n]{0,25}?\b(approved|successful|passed|accepted)\b|\b(human resources|hr)\b[^.\n]{0,15}?\brecommends?\b|\b((work|working) (at|from) home|remote work|online (remote )?work|online job|easy work|easy job)\b/i,
      also: /((₦|ngn|n|\$|£|€|usd)\s?\d[\d,]{2,}|\d[\d,]{3,})(\s?-\s?(₦|ngn|n|\$|£|€)?\s?\d[\d,]{2,})?\+?\s?(k\b|naira|nair\b|ngn|dollars?|usd|pounds?)?\s?(\/\s?day|per day|a day|in a day|each day|every day|daily)\b|\b(daily (salary|income|pay|earnings?)|salary)\b[^.\n]{0,25}?\d[\d,]{2,}/i,
      needs: ["link", "phone"],
    },
    {
      id: "loan_offer_link",
      severity: "medium",
      title: "An unasked-for loan offer with a link or number to register",
      why: "Loan offers that arrive by text with a link, or 'register with this your number', often lead to illegal loan apps that charge huge fees and harass your contacts. Use only a loan you looked for yourself, from a lender on the FCCPC list.",
      pattern: /\b(eligible|qualif\w*) (to|for) (a |an )?loans?\b|\bloans?\b[^.\n]{0,40}?\binstantly\b|\binstant(ly)?\b[^.\n]{0,20}?\bloans?\b|\bloans? (of |up to )(₦|ngn|n)?\s?[\d,]+k?|\bquick disbursement\b|\b(money|loan|amount|sum)\b[^.\n]{0,30}?\byou applied for\b[^.\n]{0,40}?\b(approved|disbursed|ready)\b|\bregister with (this )?your (phone )?number\b/i,
      needs: ["link", "phone"],
      unlessFound: "loan_bait",
    },
    {
      id: "money_waiting_claim",
      severity: "high",
      title: "Says money is waiting for you and you must claim it through a link",
      why: "A 'reward', 'refund' or 'bonus' you did not expect, which you must claim or check through a link, is bait for your login, card details or a 'withdrawal fee'.",
      pattern: /\b(reward|bonus|winnings|prize|cash ?back|refund|payout|grant)\b(?:[^.\n]|\.(?=\d)){0,40}?\b(received|credited|waiting|is ready|available|has been (sent|credited|added|approved|released))\b/i,
      also: /\b(claim|check (it )?(at|here|now)|click|redeem|withdraw)\b/i,
      needs: ["link"],
    },
    {
      id: "prize_claim_link",
      severity: "high",
      title: "Says you won and must claim it through a link",
      why: "A prize you never entered, claimed through a link that is not the company's own website, is a trap for your card details, your login or a 'delivery fee'.",
      pattern: /\b(you (have |'ve )?won|you are (a |the |our )?(lucky )?winner|you (have |'ve )?been selected (as|for) (a |the )?(winner|prize|reward))\b/i,
      also: /\b(claim|click|redeem|collect|tap)\b/i,
      needs: ["unofficialLink"],
    },
    {
      id: "callback_bait",
      severity: "medium",
      title: "Reports a payment or login you did not make and gives a number or link to 'fix' it",
      why: "A fake 'payment approved' or 'new login' alert makes you call or click in a panic. The 'support line' then asks for your codes or for a 'refund' transfer. Check in your bank's or the company's own app instead.",
      pattern: /\b(if|in case) (this|it) (was|wasn'?t|is|isn'?t) (not )?(you|your doing|made by you|authori[sz]ed by you)\b|\bdid(n'?t| not) (make|authori[sz]e|request|initiate) (this|it|the)\b|\bnot you\?/i,
      also: /\b(call|ring|contact|dial|reach)\b[^\n]{0,30}?(\+\d[\d\s().-]{8,}\d|\b0(?!700)[789][01]\d[\d\s-]{7,}\d|\b1[\s-]?8\d\d[\s-]?\d{3}[\s-]?\d{4})|\b(click|tap|visit|go to|log ?in at)\b[^\n]{0,30}?(https?:\/\/|www\.|bit\.ly)/i,
    },
    {
      id: "delivery_problem_link",
      severity: "medium",
      title: "A parcel 'problem' that you must fix through a link",
      why: "Fake courier texts (DHL, USPS, NIPOST and others) say a parcel is stuck or the address is wrong, then take your card details for a small 'redelivery' or 'customs' fee.",
      pattern: /\b(package|parcel|shipment|delivery|item|cardparcel)\b[^.\n]{0,40}?\b(could not|couldn'?t|cannot|can'?t|was unable to|failed to|unable to) be delivered\b|\b(held|on hold|pending|stuck) (at|in) (the )?customs\b|\bredelivery\b|\breschedule (your )?delivery\b|\b(incomplete|invalid|valid|wrong) (delivery )?address\b|\bprepared for shipping\b/i,
      needs: ["unofficialLink"],
    },
    {
      id: "contact_number_for_bank",
      severity: "medium",
      title: "Gives a mobile number to call or chat for a bank or government office",
      why: "Banks and agencies do not use personal mobile numbers or WhatsApp chats for customer care. Use the number on your card or in the app.",
      code: "contact_number_for_bank",
    },
    {
      id: "impersonates_authority",
      severity: "medium",
      title: "Uses the name of a government body",
      why: "The CBN, EFCC, NCC, NIMC, FIRS and police do not send links, ask for fees or ask for your details by text.",
      code: "impersonates_authority",
    },
    {
      id: "paid_alert_pressure",
      severity: "medium",
      title: "Says payment was made and asks you to release goods",
      why: "A credit SMS or screenshot can be faked in seconds. Release goods only after the money shows in your bank app.",
      pattern: /\b(i('ve| have)? (sent|paid|transferred|credited)|payment (has been |is )?(sent|made|done|successful)|check your (alert|account|phone|sms|balance))\b/i,
      also: /\b(release|send|deliver|dispatch|give|bring)\b[^.\n]{0,25}?\b(goods|item|items|product|phone|car|order|it now|the (goods|item|order))\b/i,
    },
    {
      id: "reversal_threat",
      severity: "high",
      title: "Says a payment will 'reverse' unless you send money back",
      why: "POS and transfer 'reversal' stories push you to send real money for a payment that may never have happened.",
      pattern: /\b(revers(e|al|ed|ing)|go reverse)\b/i,
      also: /\b(send|transfer|pay|refund|return)\b[^.\n]{0,25}?\b(back|the money|am)\b/i,
    },
    {
      id: "overpayment",
      severity: "high",
      title: "Says you were overpaid and asks for the difference back",
      why: "The overpayment is usually fake. The money you 'send back' is real and your own.",
      pattern: /\b(over ?paid|overpayment|paid (you )?(extra|more than|in excess)|sent (you )?(extra|excess|more than)|send (back )?the (balance|excess|difference|change|extra))\b/i,
    },
    {
      id: "call_forwarding_code",
      severity: "high",
      title: "Asks you to dial a code that forwards your calls",
      why: "Codes like **21* or *401* send your calls, and your bank's verification calls, to the scammer.",
      pattern: /(\*\*?(21|61|62|67|004|002)\*[\d+*#]*|\*401\*[\d*#]*|##002#)/i,
    },
    {
      id: "dial_code_to_fix",
      severity: "medium",
      title: "Asks you to dial a USSD code to unblock, claim or verify",
      why: "Dialing a code someone sends you can move money, change your PIN or forward your calls.",
      pattern: /\bdial\b[^.\n]{0,15}?\*\d{2,4}[*#\d]*/i,
      also: /\b(unblock|reactivat\w*|claim|verify|activate|confirm|receive|update|link|restore)\b/i,
    },
    {
      id: "new_number_money",
      severity: "high",
      title: "A 'new number' asks for money",
      why: "Scammers pretend to be a friend or relative with a new line. Call the old number or ask a question only they can answer.",
      pattern: /\b(this is my new (number|line|whatsapp)|i (changed|lost) my (phone|number|line)|my (phone|line|sim) (is |got )?(spoilt|bad|lost|stolen|damaged)|na my new number|(i'?m |i am )?using (my )?(a )?friend'?s phone|my phone (fell|got lost|was stolen|spoil)|mo ti yí nọ́mbà padà|agbanwere m nọmba|na canza lamba)\b/i,
      also: /\b(send|transfer|borrow|lend|help me( with)?|urgent(ly)? need|need)\b[^.\n]{0,30}?(₦|ngn|naira|money|cash|\d{3,}|\d+k\b|\[account\])/i,
    },
    {
      id: "odd_payment_method",
      severity: "high",
      title: "Asks for payment in gift cards, crypto or airtime PINs",
      why: "These payments cannot be reversed or traced, which is why scammers ask for them.",
      pattern: /\b(gift ?cards?|itunes|steam (card|wallet)|amazon card|google play card|usdt|bitcoin|btc|crypto(currency)?|airtime pins?|recharge card pins?|scratch card pins?)\b/i,
      also: /\b(pay|send|buy|purchase|transfer|deposit)\b/i,
    },
    {
      id: "money_multiplier",
      severity: "high",
      title: "Promises to multiply your money",
      why: "'Put N20k, collect N60k' is how Ponzi and 'investment' schemes take deposits before they disappear.",
      code: "money_multiplier",
    },
    {
      id: "pyramid_recruit",
      severity: "high",
      title: "Pays you for recruiting people or for 'upgrading' to withdraw",
      why: "Schemes that pay you to recruit others, or ask for more money before you can withdraw, collapse and keep the deposits.",
      pattern: /\brecruit (\d+|two|three|five) (people|persons|members|friends)\b|\b(upgrade|top ?up)\b[^.\n]{0,50}?\b(unlock|enable|activate) (your )?withdraw(al|als)?\b|\bguarantee(d)? to (buy|pay) (it )?back\b/i,
    },
    {
      id: "huge_sum_offer",
      severity: "high",
      title: "Offers you a huge sum from a stranger, an estate or a fund",
      why: "Inheritances, next-of-kin funds and secret transfers from strangers are advance-fee fraud: the fees never end and the money never comes.",
      pattern: /\b(next of kin|late (client|husband|father|customer)|unclaimed (funds?|inheritance)|transfer (\$|₦|n|usd)?\s?[\d.,]+ ?(million|billion|m\b)[^.\n]{0,25}?to your account)\b|\b(on|in) the list of beneficiar(y|ies)\b|\bbeneficiar(y|ies) (of|for) the\b[^.\n]{0,40}?\b(fund|grant|palliative|scheme)\b/i,
    },
    {
      id: "free_money_register",
      severity: "medium",
      title: "Free money offer that asks you to register or apply",
      why: "Fake grants and 'empowerment' giveaways in the name of famous people or companies collect your details or a fee.",
      pattern: /\b(is|are) (giving out|giving away|offering|sharing) (₦|ngn|n|\$)?\s?[\d,]+(k| million| billion)?\b/i,
      also: /\b(register|apply|click|sign up|fill|claim)\b/i,
    },
    {
      id: "stranger_romance",
      severity: "medium",
      title: "A stranger opens with romance or a foreign job story",
      why: "Romance scams start with flattery from a 'soldier', 'doctor on mission' or 'offshore engineer', then a gift stuck at customs that needs a fee.",
      pattern: /\b(army (doctor|officer|general)|peace ?keeping|peace mission|(engineer|work(ing)?) (on an? )?(offshore|oil rig)|found your (number|profile|contact) on|serious relationship|gift (box|package|parcel)[^.\n]{0,40}(customs|seized|held))\b/i,
    },
    {
      id: "asks_personal_details",
      severity: "medium",
      title: "Asks you to reply with personal details",
      why: "Your name, address, date of birth and account details are what a scammer needs to pose as you or open loans in your name.",
      pattern: /\b(reply|send|provide|forward)\b[^.\n]{0,15}?\b(your )?(full name|home address|date of birth|account (number|details)|bank details|phone number and)\b/i,
    },
    {
      id: "id_issue_with_contact",
      severity: "medium",
      title: "Says there is a problem with your BVN or NIN and gives a number or link",
      why: "Real BVN and NIN issues are fixed at your bank's branch, its official app or an enrolment centre, never through a number or link in a text.",
      pattern: /\b(bvn|nin)\b/i,
      needs: ["phone", "unofficialLink"],
      unlessFound: "update_details",
    },
    {
      id: "pay_to_release",
      severity: "high",
      title: "Says something is held until you pay",
      why: "A parcel, gift, loan or prize 'held' until you pay a fee is the classic advance-fee trick.",
      pattern: /\b(need|needs|require[sd]?|demand(s|ing)?)\b[^.\n]{0,25}?(₦|ngn|n|\$)\s?[\d,]+k?\b[^.\n]{0,30}?\bto (release|unlock|clear|activate|deliver|process)\b|\b(unpaid|outstanding|pending) (customs|clearance|delivery|shipping|processing) fee\b|\bfee\b[^.\n]{0,40}?\bpay (it )?(now|today|immediately)\b/i,
    },
    {
      id: "chain_forward",
      severity: "medium",
      title: "Tells you to forward it to groups or contacts",
      why: "Fake grants, jobs and giveaways spread by making each victim forward them. Real offers do not need you to.",
      pattern: /\b(share|forward|send|post)\b[^.\n]{0,15}?\b(with|to|in) (\d+|five|ten|all (your )?)\s?(whatsapp )?(groups|contacts|people|friends)\b/i,
    },
    {
      id: "secrecy",
      severity: "medium",
      title: "Tells you to keep it secret",
      why: "Scammers want you not to ask your bank, family or friends, who would spot the trick.",
      pattern: /\b(don'?t|do not|no) (tell|inform|let)\b[^.\n]{0,20}?\b(anyone|anybody|your bank|family|police|nobody|daddy|mummy|dad|mum|mom|my (dad|mum|mom|father|mother))\b|\bkeep (this|it) (confidential|secret|private|between us)\b|\btop secret\b/i,
    },
    {
      id: "remote_access",
      severity: "high",
      title: "Asks you to install screen-sharing or remote-control software",
      why: "With remote access, a scammer can see your codes and move your money while you watch.",
      pattern: /\b(anydesk|teamviewer|quick ?support|rustdesk|airdroid|screen ?shar(e|ing)|share (your )?screen)\b/i,
    },
    {
      id: "generic_greeting",
      severity: "low",
      title: "Greets you as 'Dear customer' instead of by name",
      why: "Mass scam texts cannot use your name. On its own this means little: some real alerts do it too.",
      pattern: /\bdear (valued |esteemed |our |respected )?(customer|client|user|account holder|subscriber|beneficiary|sir\/madam|winner|applicant)\b/i,
    },
    {
      id: "credit_alert_text",
      severity: "info",
      title: "Looks like a bank credit alert",
      why: "Alert SMS and screenshots can be faked. Check the money in your bank app before you release goods or refund anyone.",
      pattern: /\b(credit alert|cr(edit)?\s*(amt|amount)|amt:?\s*(ngn|₦|n)\s?[\d,]|avail(able)?\.? ?bal|acct:?\s*\d|\bcr\b[^.\n]{0,15}(ngn|₦))/i,
    },
  ];

  /** Words that mean money, for rules that need it. */
  static MONEY = /(₦|\bngn\b|\bnaira\b|\bn\s?\d[\d,]{2,}|\b\d[\d,]*k\b|\$\s?\d|\bfee\b|\bpay\b|\bpayment\b|\btransfer\b)/i;

  /** Nigerian phone numbers, local or international. */
  static PHONE = /(?:\+?234[\s-]?|\b0)[789][01]\d[\s-]?\d{3}[\s-]?\d{4}\b/g;

  /** Ten-digit account numbers. */
  static ACCOUNT = /(?:^|[^\d+])(\d{10})(?!\d)/g;

  /**
   * Check a whole message: text rules, every link in it, and every account number.
   *
   * :param text: The message as the visitor received it.
   * :return: The verdict, the score, each finding with its quote, the links, accounts and
   *   phone numbers found, what the check cannot know, and what to do now.
   */
  static checkMessage(text) {
    const started = ScamChecks.now();
    const raw = String(text ?? "").slice(0, 6000);
    const body = ScamChecks.refang(raw);
    const urls = ScamChecks.extractUrls(body);
    const phones = Array.from(new Set((body.match(ScamChecks.PHONE) || []).map(function trim(p) { return p.trim(); })));
    if (/\[(phone|number)\]/i.test(body)) {
      phones.push("[PHONE]");
    }
    const banks = ScamChecks.banksMentioned(body);
    const authorities = ScamChecks.AUTHORITIES.filter(function named(a) { return a.pattern.test(body); });
    const context = {
      body: body,
      // Same text with the dot inside numbers such as 2.99 or 5,000.00 swapped for a
      // look-alike, same-length character, so rules that stop at a full stop do not stop
      // inside an amount. Quotes still come from body: the positions are the same.
      ruleBody: body.replace(/(\d)\.(?=\d)/g, "$1\u2024"),
      hasLink: urls.length > 0,
      hasUnofficialLink: urls.some(ScamChecks.isUnofficial),
      hasPhone: phones.length > 0,
      hasMoney: ScamChecks.MONEY.test(body),
      banks: banks,
      authorities: authorities,
      phones: phones,
      urls: urls,
    };
    const findings = [];
    for (const rule of ScamChecks.TEXT_RULES) {
      const finding = ScamChecks.applyRule(rule, context);
      const duplicate = rule.unlessFound && findings.some(function same(f) { return f.id === rule.unlessFound; });
      if (finding && !duplicate) {
        findings.push(finding);
      }
    }
    const links = urls.slice(0, 5).map(function check(url) { return ScamChecks.checkLink(url); });
    const accounts = ScamChecks.accountsIn(body, banks);
    for (const account of accounts) {
      if (account.claimedBank && account.matchesClaimedBank === false) {
        findings.push({
          id: "account_fails_bank_check",
          severity: "medium",
          title: `Account number cannot be a ${account.claimedBank} account`,
          why: `${account.number} fails the check digit that every ${account.claimedBank} account number has (the CBN's NUBAN rule). It may be a typo, or the message is not what it says.`,
          quote: account.number,
        });
      }
    }
    let score = 0;
    let anyHigh = false;
    for (const finding of findings) {
      score += ScamChecks.POINTS[finding.severity];
      anyHigh = anyHigh || finding.severity === "high";
    }
    for (const link of links) {
      score += link.points;
      anyHigh = anyHigh || link.verdict === "likely_scam";
    }
    const verdict = ScamChecks.verdictFor(score, anyHigh);
    if (verdict === "no_red_flags_found") {
      ScamChecks.softenSmallSigns(findings);
    }
    const flagged = findings.filter(function real(f) { return f.severity !== "info"; });
    const linkFlags = links.filter(function bad(l) { return l.verdict !== "no_red_flags_found"; });
    return {
      checker: `Shine Your Eye checks ${ScamChecks.VERSION}`,
      verdict: verdict,
      verdictLabel: ScamChecks.VERDICTS[verdict],
      score: score,
      summary: ScamChecks.summarize(verdict, flagged, linkFlags),
      findings: findings,
      links: links,
      accounts: accounts,
      phoneNumbers: phones,
      namesUsed: banks.map(function name(b) { return b.name; }).concat(authorities.map(function name(a) { return a.name; })),
      cannotKnow: [
        "Who really sent it: sender names and numbers can be faked.",
        "What a link's page shows: links are judged by how they are written, never opened.",
        "Whether an account number belongs to a real person or a scammer.",
      ],
      whatToDo: ScamChecks.advice(verdict, findings, links),
      ms: Math.round((ScamChecks.now() - started) * 10) / 10,
    };
  }

  /**
   * Check one link by how it is written. It is never opened.
   *
   * :param input: The link, with or without http://, defanged or not.
   * :return: The host, its owner's domain, each finding, a verdict and points.
   */
  static checkLink(input) {
    const raw = ScamChecks.refang(String(input ?? "").trim()).slice(0, 2000);
    const findings = [];
    let url = null;
    try {
      url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`);
    } catch (error) {
      return {
        link: ScamChecks.defang(raw),
        valid: false,
        verdict: "suspicious",
        verdictLabel: ScamChecks.VERDICTS.suspicious,
        points: 2,
        findings: [{ id: "unreadable_link", severity: "medium", title: "The link is not a normal web address", why: "It could not be read as a web address, which real organisations do not send.", quote: raw.slice(0, 120) }],
      };
    }
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    const owner = ScamChecks.ownerDomain(host);
    const ownerLabel = owner.split(".")[0];
    const tld = host.split(".").pop();
    const official = ScamChecks.officialFor(owner);
    const isGov = owner.endsWith(".gov.ng");
    const add = function add(id, severity, title, why) {
      findings.push({ id: id, severity: severity, title: title, why: why, quote: host.replace(/\./g, "[.]") });
    };
    const onFreeHost = ScamChecks.FREE_HOSTS.some(function hosted(h) { return host === h || host.endsWith(`.${h}`); });
    if (official && !onFreeHost) {
      add("official_domain", "info", `This is ${official.name}'s own website address`, "The address is right, but a real address in a message can still be part of a trick. Never type your PIN or OTP on a page you reached from a message: open the app yourself.");
    } else if (isGov) {
      add("government_domain", "info", "This is a Nigerian government website address (.gov.ng)", "The address is a real government domain. Still, do not pay fees or enter card details from a link someone sent you.");
    }
    if (url.protocol === "http:" && /^https?:\/\//i.test(raw)) {
      add("no_https", "low", "Not a secure (https) address", "Any page that asks for details must use https. This one does not.");
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[")) {
      add("ip_address", "high", "The link is a bare number, not a name", "Real organisations use their name in their web address. A raw IP address hides who owns the page.");
    }
    if (host.split(".").some(function puny(part) { return part.startsWith("xn--"); })) {
      add("lookalike_letters", "high", "The address uses look-alike letters", "It is written with special characters that can make a fake name look like a real one.");
    }
    if (url.username || url.password || /@/.test(raw.replace(/^[a-z]+:\/\//i, "").split("/")[0])) {
      add("at_sign_trick", "high", "The link hides its real address after an @", "Everything before the @ is ignored by the browser. It is a trick to show a trusted name.");
    }
    if (ScamChecks.SHORTENERS.includes(owner) || ScamChecks.SHORTENERS.includes(host)) {
      add("shortened_link", "medium", "Shortened link hides where it goes", "Banks and agencies do not send shortened links. You cannot see the real address until it is too late.");
    }
    if (["wa.me", "chat.whatsapp.com", "whatsapp.com", "t.me", "telegram.me"].includes(host) || owner === "whatsapp.com") {
      add("chat_link", "medium", "The link opens a WhatsApp or Telegram chat", "Moving you to a private chat lets a scammer talk to you away from your bank's real channels.");
    }
    const freeHost = ScamChecks.FREE_HOSTS.find(function hosted(h) { return host === h || host.endsWith(`.${h}`); });
    if (freeHost) {
      add("free_host", "medium", `The page is on a free website builder (${freeHost})`, "Anyone can make a page there in minutes. Banks and agencies use their own domain.");
    }
    if (ScamChecks.CHEAP_TLDS.includes(tld)) {
      add("cheap_ending", "low", `The address ends in .${tld}`, "This ending is cheap and common in scam links. Nigerian banks and agencies use .com, .ng or .gov.ng.");
    }
    if (!official && !isGov) {
      const brand = ScamChecks.brandInHost(host, owner);
      if (brand) {
        add("uses_brand_name", "high", `Uses the name "${brand.name}" but is not its website`, `${brand.name}'s real address is ${brand.domains.join(" or ")}. This one only borrows the name.`);
      } else {
        const twin = ScamChecks.lookalikeOf(ownerLabel);
        if (twin) {
          add("misspelled_name", "high", `Looks like ${twin.domain}, but is spelled differently`, `One or two letters are changed from ${twin.name}'s real address, ${twin.domain}. That is a trick.`);
        }
      }
    }
    const path = `${host} ${url.pathname} ${url.search}`.toLowerCase();
    if (!official && !isGov && /(login|log-in|signin|verify|verification|update|bvn|nin|secure|unblock|reactivat|confirm|account|kyc|wallet|claim|reward|promo|pay|payment|deliver|parcel|grant)/.test(path)) {
      add("bait_words", "medium", "The address is built around words like login, verify, BVN or claim", "Fake pages put these words in the address to look official.");
    }
    if (host.split(".").length >= 5) {
      add("many_parts", "low", "The address has many parts before the real name", "Long chains of names can hide the real owner, which is the part just before the ending.");
    }
    let points = 0;
    let anyHigh = false;
    for (const finding of findings) {
      points += ScamChecks.POINTS[finding.severity];
      anyHigh = anyHigh || finding.severity === "high";
    }
    const verdict = ScamChecks.verdictFor(points, anyHigh);
    if (verdict === "no_red_flags_found") {
      ScamChecks.softenSmallSigns(findings);
    }
    return {
      link: ScamChecks.defang(raw),
      valid: true,
      host: host,
      ownerDomain: owner,
      verdict: verdict,
      verdictLabel: ScamChecks.VERDICTS[verdict],
      points: points,
      findings: findings,
      opened: false,
    };
  }

  /**
   * The same result, trimmed for the agents: what they report (verdict, quoted red flags,
   * steps, limits) without the long explanations the page shows. Agents read every word
   * of a tool result on every later step, so this keeps each question cheap.
   *
   * :param result: A result from checkMessage, checkLink or checkAccount.
   * :returns: A smaller object with the same verdict and evidence.
   */
  static forAgents(result) {
    function flag(f) {
      return { title: f.title, quote: f.quote, severity: f.severity };
    }
    function split(findings) {
      const list = findings || [];
      return {
        redFlags: list.filter(function red(f) { return f.severity !== "info"; }).map(flag),
        goodToKnow: list.filter(function info(f) { return f.severity === "info"; }).map(function title(f) { return f.title; }),
      };
    }
    function account(a) {
      const out = { number: a.number, wellFormed: a.wellFormed };
      if (a.claimedBank) {
        out.claimedBank = a.claimedBank;
        out.matchesClaimedBank = a.matchesClaimedBank;
      }
      if (a.couldBeCommercialBanks) {
        out.couldBeCommercialBanks = a.couldBeCommercialBanks;
      }
      if (a.looksLikePhoneNumber) {
        out.looksLikePhoneNumber = true;
      }
      out.note = a.matchesClaimedBank === false
        ? `Fails the CBN check digit for ${a.claimedBank}: made up or mistyped. The check cannot show who owns an account.`
        : "Passing only means the number is well formed. The check cannot show who owns the account.";
      return out;
    }
    if (result && result.number !== undefined && result.wellFormed !== undefined) {
      return account(result);
    }
    const out = {
      verdict: result.verdict,
      verdictLabel: result.verdictLabel,
      summary: result.summary,
    };
    if (result.findings) {
      Object.assign(out, split(result.findings));
    }
    if (result.links && result.links.length) {
      out.links = result.links.map(function link(l) {
        return Object.assign({ link: l.link, verdictLabel: l.verdictLabel }, split(l.findings));
      });
    }
    if (result.link && !result.links) {
      out.link = result.link;
    }
    if (result.accounts && result.accounts.length) {
      out.accounts = result.accounts.map(account);
    }
    if (result.whatToDo) {
      out.whatToDo = result.whatToDo;
    }
    if (result.cannotKnow) {
      out.cannotKnow = result.cannotKnow.slice(0, 2);
    }
    return out;
  }

  /**
   * When the verdict is "no red flags found", a low sign on its own is not a red flag: show
   * it as "good to know" so the page and the agents never list a red flag under that
   * verdict. The score is unchanged.
   *
   * :param findings: The findings, changed in place.
   */
  static softenSmallSigns(findings) {
    for (const finding of findings) {
      if (finding.severity === "low") {
        finding.severity = "info";
        finding.smallSign = true;
      }
    }
  }

  /**
   * Check a ten-digit account number against the CBN NUBAN check digit.
   *
   * :param accountNumber: The account number.
   * :param bankId: Optional bank id from BANKS, for the bank it is said to belong to.
   * :return: Whether it is well formed, which commercial banks it could belong to, and
   *   whether it can belong to the named bank.
   */
  static checkAccount(accountNumber, bankId) {
    const number = String(accountNumber ?? "").replace(/\D/g, "");
    const bank = ScamChecks.BANKS.find(function same(b) { return b.id === bankId; }) || null;
    if (number.length !== 10) {
      return { number: number, wellFormed: false, note: "A Nigerian account number (NUBAN) has exactly 10 digits." };
    }
    const possible = ScamChecks.BANKS.filter(function valid(b) { return b.nuban && ScamChecks.nubanValid(b.nuban, number); }).map(function name(b) { return b.name; });
    const result = {
      number: number,
      wellFormed: true,
      couldBeCommercialBanks: possible,
      looksLikePhoneNumber: /^[789][01]\d{8}$/.test(number),
      notes: [
        "Passing this check only means the number is well formed. It does not show who owns the account.",
        "OPay, PalmPay, Moniepoint, Kuda and other fintechs use numbering this check does not cover; many of their account numbers are the owner's phone number without the first 0.",
      ],
    };
    if (bank) {
      result.claimedBank = bank.name;
      if (bank.nuban) {
        result.matchesClaimedBank = ScamChecks.nubanValid(bank.nuban, number);
      } else {
        result.matchesClaimedBank = null;
        result.notes.push(`${bank.name} numbers cannot be checked here.`);
      }
    }
    return result;
  }

  /**
   * The CBN NUBAN check digit: weights 3,7,3 over the bank code and the first nine
   * digits; the tenth digit must equal (10 - sum mod 10) mod 10.
   *
   * :param bankCode: The three-digit bank code.
   * :param number: The ten-digit account number.
   * :return: True when the last digit is the right check digit.
   */
  static nubanValid(bankCode, number) {
    const digits = `${bankCode}${number.slice(0, 9)}`;
    const weights = [3, 7, 3, 3, 7, 3, 3, 7, 3, 3, 7, 3];
    let sum = 0;
    for (let i = 0; i < 12; i += 1) {
      sum += Number(digits[i]) * weights[i];
    }
    return (10 - (sum % 10)) % 10 === Number(number[9]);
  }

  // ---------- helpers ----------

  /** Run one text rule on the message and return its finding, or null. */
  static applyRule(rule, ctx) {
    if (rule.code === "contact_number_for_bank") {
      const forBank = ctx.banks.length > 0 || ctx.authorities.length > 0 || /\b(customer (care|service)|help ?desk|support (team|desk))\b/i.test(ctx.body);
      const chat = /\b(whatsapp|wa\.me)\b/i.test(ctx.body) && (ctx.banks.length > 0 || ctx.authorities.length > 0);
      if ((ctx.hasPhone && forBank) || chat) {
        return ScamChecks.finding(rule, ctx.phones[0] || "WhatsApp");
      }
      return null;
    }
    if (rule.code === "money_multiplier") {
      const quote = ScamChecks.multiplierQuote(ctx.body);
      return quote ? ScamChecks.finding(rule, quote) : null;
    }
    if (rule.code === "impersonates_authority") {
      const authority = ctx.authorities[0];
      if (authority && (ctx.hasUnofficialLink || ctx.hasPhone || ctx.hasMoney)) {
        return ScamChecks.finding(rule, authority.name);
      }
      return null;
    }
    const flags = rule.pattern.flags.includes("g") ? rule.pattern.flags : `${rule.pattern.flags}g`;
    const pattern = new RegExp(rule.pattern.source, flags);
    const text = ctx.ruleBody || ctx.body;
    let match = pattern.exec(text);
    while (match) {
      const before = text.slice(Math.max(0, match.index - 40), match.index);
      if (!rule.notAfter || !rule.notAfter.test(before)) {
        break;
      }
      match = pattern.exec(text);
    }
    if (!match) {
      return null;
    }
    if (rule.also && !rule.also.test(text)) {
      return null;
    }
    if (rule.needs && !rule.needs.some(function present(n) { return (n === "link" && ctx.hasLink) || (n === "phone" && ctx.hasPhone) || (n === "money" && ctx.hasMoney) || (n === "unofficialLink" && ctx.hasUnofficialLink); })) {
      return null;
    }
    return ScamChecks.finding(rule, ScamChecks.quoteAround(ctx.body, match.index, match[0].length));
  }

  /**
   * Find "pay a small amount, get a bigger one" in any language: a later amount at least
   * twice an earlier one, close by, with a word about time or getting paid, and not a
   * price list or a bank balance.
   */
  static multiplierQuote(body) {
    const amounts = [];
    const pattern = /(₦|\bngn\s?|\bn(?=\d))\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|million)?\b|\b(\d+(?:\.\d+)?)\s?(k)\b/gi;
    let match = pattern.exec(body);
    while (match) {
      const number = Number((match[2] || match[4]).replace(/,/g, ""));
      const unit = (match[3] || match[5] || "").toLowerCase();
      const value = number * (unit === "k" ? 1e3 : unit === "m" || unit === "million" ? 1e6 : 1);
      if (value > 0) {
        amounts.push({ value: value, index: match.index, end: match.index + match[0].length });
      }
      match = pattern.exec(body);
    }
    const growth = /(week|weeks|days?|month|months|hours?|collect|get|receive|earn|returns?|profit|cash ?out|withdraw|ọjọ́|ọ̀sẹ̀|kwana|mako|wata|izu|ụbọchị|ọnwa|gba|samu|enweta|nweta)/i;
    const notOffer = /(avail|bal\b|balance|total|price|delivery|discount|was|instead of|remaining|change|fee)/i;
    for (let i = 0; i < amounts.length; i += 1) {
      for (let j = i + 1; j < amounts.length; j += 1) {
        const a = amounts[i];
        const b = amounts[j];
        if (b.index - a.end > 160 || b.value < 2 * a.value) {
          continue;
        }
        // The word about getting paid comes after the first amount: you put in the small
        // one and get the big one, not the other way round.
        const between = body.slice(a.end, b.index);
        const after = body.slice(a.end, Math.min(body.length, b.end + 40));
        if (growth.test(after) && !notOffer.test(between)) {
          return ScamChecks.quoteAround(body, a.index, b.end - a.index);
        }
      }
    }
    return null;
  }

  /** A finding in the shape every caller gets. */
  static finding(rule, quote) {
    return { id: rule.id, severity: rule.severity, title: rule.title, why: rule.why, quote: quote };
  }

  /** The matched words with a little context, at most 120 characters. */
  static quoteAround(body, index, length) {
    const start = Math.max(0, index - 25);
    const end = Math.min(body.length, index + length + 25);
    const text = body.slice(start, end).replace(/\s+/g, " ").trim();
    return `${start > 0 ? "…" : ""}${text.slice(0, 120)}${end < body.length ? "…" : ""}`;
  }

  /** Verdict from the points and whether any finding is high. */
  static verdictFor(score, anyHigh) {
    if (anyHigh || score >= 5) {
      return "likely_scam";
    }
    if (score >= 2) {
      return "suspicious";
    }
    return "no_red_flags_found";
  }

  /** One sentence in code, so no model has to decide the headline. */
  static summarize(verdict, flagged, linkFlags) {
    const lower = function lower(text) { return text.charAt(0).toLowerCase() + text.slice(1); };
    const reasons = flagged.map(function title(f) { return lower(f.title); });
    for (const link of linkFlags) {
      const worst = link.findings.filter(function real(f) { return f.severity !== "info"; })[0];
      if (worst) {
        reasons.push(`link ${link.link}: ${lower(worst.title)}`);
      }
    }
    if (verdict === "no_red_flags_found") {
      return "No red flags found. That is not a guarantee: if it asks for money or codes, check with the sender on a number you already have.";
    }
    const count = reasons.length;
    return `${ScamChecks.VERDICTS[verdict]}: ${count} red flag${count === 1 ? "" : "s"} (${reasons.slice(0, 4).join("; ")}${count > 4 ? "; …" : ""}).`;
  }

  /** What to do now, fixed text chosen by code. */
  static advice(verdict, findings, links) {
    const ids = new Set(findings.map(function id(f) { return f.id; }));
    const steps = [];
    if (verdict !== "no_red_flags_found") {
      steps.push("Do not click the link, reply, or call any number in the message.");
    }
    if (ids.has("asks_for_secret") || ids.has("asks_for_code_sent")) {
      steps.push("Never share your PIN, OTP, password, card number or BVN with anyone, even someone who says they are from your bank.");
    }
    if (ids.has("credit_alert_text") || ids.has("paid_alert_pressure") || ids.has("mistaken_transfer") || ids.has("overpayment")) {
      steps.push("Open your bank app and check your real balance. Do not trust the SMS or a screenshot.");
    }
    if (ids.has("mistaken_transfer")) {
      steps.push("If money really arrived by mistake, do not send it back yourself: ask your bank to reverse it through its own process.");
    }
    if (ids.has("new_number_money")) {
      steps.push("Call the person on the number you already have for them before you send anything.");
    }
    if (ids.has("call_forwarding_code")) {
      steps.push("If you already dialed it, dial ##002# to cancel call forwarding, then call your bank.");
    }
    if (verdict !== "no_red_flags_found" || links.length > 0) {
      steps.push("To check with your bank, use the number on the back of your card or inside its official app, not one from the message.");
    }
    steps.push("If you already paid or shared a code, call your bank's fraud line at once so it can try to stop the money.");
    return steps;
  }

  /** Banks named in the message. */
  static banksMentioned(body) {
    return ScamChecks.BANKS.filter(function named(bank) {
      return bank.aliases.some(function alias(a) {
        if (a === "access" || a === "sterling" || a === "fidelity" || a === "zenith" || a === "polaris" || a === "keystone" || a === "kuda" || a === "wema") {
          return new RegExp(`\\b${a}\\b(?=[^.\\n]{0,12}\\b(bank|plc|account|acct|alert|customer|app)\\b)`, "i").test(body) || new RegExp(`\\b${a} ?bank\\b`, "i").test(body);
        }
        return new RegExp(`\\b${a.replace(/ /g, "\\s?")}\\b`, "i").test(body);
      });
    });
  }

  /** Account numbers in the message, each checked against the bank the message names. */
  static accountsIn(body, banks) {
    const numbers = Array.from(new Set(Array.from(body.matchAll(ScamChecks.ACCOUNT), function digits(m) { return m[1]; }))).slice(0, 3);
    const claimed = banks.find(function commercial(b) { return b.nuban; }) || banks[0] || null;
    return numbers.map(function check(number) {
      return ScamChecks.checkAccount(number, claimed ? claimed.id : undefined);
    });
  }

  /** Links in the message, with or without http:// or www. */
  static extractUrls(body) {
    const found = [];
    const withScheme = /\b(?:https?:\/\/|www\.)[^\s<>"'()]+/gi;
    let match = withScheme.exec(body);
    while (match) {
      found.push(match[0].replace(/[.,;:!?)\]]+$/, ""));
      match = withScheme.exec(body);
    }
    const tlds = ScamChecks.BARE_TLDS.join("|");
    // No look-behind here: Safari before iOS 16.4 cannot parse it, and the whole page would stop.
    const bare = new RegExp(`(^|[^@\\w./-])((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:${tlds})(?:\\.ng)?\\b(?:\\/[^\\s<>"']*)?)`, "gi");
    let other = bare.exec(body);
    while (other) {
      const text = other[2].replace(/[.,;:!?)\]]+$/, "");
      const covered = found.some(function inside(f) { return f.toLowerCase().includes(text.toLowerCase()); });
      if (!covered && !/^\d+(\.\d+)+$/.test(text)) {
        found.push(text);
      }
      other = bare.exec(body);
    }
    return Array.from(new Set(found));
  }

  /** The part of a host its owner registered, such as gtbank.com or efcc.gov.ng. */
  static ownerDomain(host) {
    const parts = host.split(".");
    const lastTwo = parts.slice(-2).join(".");
    if (ScamChecks.TWO_PART_SUFFIXES.includes(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join(".");
    }
    return lastTwo;
  }

  /** True when a link is not on a bank's own domain or a .gov.ng domain. */
  static isUnofficial(url) {
    try {
      const host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `http://${url}`).hostname.toLowerCase();
      const owner = ScamChecks.ownerDomain(host);
      return !ScamChecks.officialFor(owner) && !owner.endsWith(".gov.ng");
    } catch (error) {
      return true;
    }
  }

  /** The bank whose own domain this is, or null. */
  static officialFor(owner) {
    return ScamChecks.BANKS.concat(ScamChecks.BRANDS).find(function own(b) { return b.domains.includes(owner); }) || null;
  }

  /** A bank or agency whose name the host borrows, or null. */
  static brandInHost(host, owner) {
    const words = host.split(/[.-]/);
    const flat = host.replace(/[.-]/g, "");
    for (const bank of ScamChecks.BANKS) {
      for (const token of bank.tokens) {
        const hit = token.length >= 5 ? flat.includes(token) : words.includes(token);
        if (hit && !bank.domains.includes(owner)) {
          return bank;
        }
      }
    }
    for (const brand of ScamChecks.BRANDS) {
      if (!brand.domains.includes(owner) && brand.tokens.some(function word(token) { return words.includes(token); })) {
        return brand;
      }
    }
    for (const authority of ScamChecks.AUTHORITIES) {
      for (const token of authority.tokens) {
        const hit = token.length >= 5 ? flat.includes(token) : words.includes(token);
        if (hit) {
          return { name: authority.name, domains: ["a .gov.ng address"] };
        }
      }
    }
    return null;
  }

  /** An official domain this label is one or two letters away from, or null. */
  static lookalikeOf(label) {
    if (label.length < 5) {
      return null;
    }
    for (const bank of ScamChecks.BANKS) {
      for (const domain of bank.domains) {
        const real = domain.split(".")[0];
        if (real !== label && Math.abs(real.length - label.length) <= 2 && ScamChecks.editDistance(real, label) <= 2) {
          return { name: bank.name, domain: domain };
        }
      }
    }
    return null;
  }

  /** Levenshtein distance. */
  static editDistance(a, b) {
    const row = Array.from({ length: b.length + 1 }, function index(_, i) { return i; });
    for (let i = 1; i <= a.length; i += 1) {
      let previous = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const saved = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
        previous = saved;
      }
    }
    return row[b.length];
  }

  /** Undo the usual ways of making a link safe to paste: hxxp, [.], (.) and [:]. */
  static refang(text) {
    return text.replace(/hxxp/gi, "http").replace(/\[\.\]|\(\.\)|\{\.\}/g, ".").replace(/\[:\]/g, ":");
  }

  /** Make a link safe to show: nobody can tap it by accident. */
  static defang(text) {
    return text.replace(/^http/i, "hxxp").replace(/\./g, "[.]");
  }

  /** A clock that works in browsers, workers and Node. */
  static now() {
    return typeof performance !== "undefined" ? performance.now() : Date.now();
  }
}
