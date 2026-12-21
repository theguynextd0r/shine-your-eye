// Nigerian Pidgin text for the results panel. The checks (checks.js) stay in English;
// this file only changes what the page shows when the visitor picks "Pidgin".
// DRAFT: have a native speaker read every line before the demo.

/** Words around the results. */
export const PIDGIN_UI = {
  verdicts: {
    likely_scam: "E BE LIKE SCAM",
    suspicious: "SHINE YOUR EYE",
    no_red_flags_found: "WE NO SEE WAHALA (but e no mean say e safe)",
  },
  redFlags: "Wetin show say e fit be scam",
  links: "Links (we no open dem)",
  accounts: "Account numbers",
  goodToKnow: "Make you know",
  whatToDo: "Wetin you go do now",
  cannotKnow: "Wetin this check no fit know",
  meta: function meta(ms) { return `E check am for your phone/computer for ${ms} ms. Nothing comot go anywhere.`; },
};

/** Each finding by id: [title, why]. A function gets the English finding for names in it. */
const FINDINGS = {
  asks_for_secret: ["E dey ask for your PIN, OTP, password, card or BVN", "No bank, network or government office go ever ask you to send these ones. Anybody wey get am fit clear your account."],
  asks_for_code_sent: ["E dey ask for code wey dem send to your phone", "That code na key to your account. Whoever dey ask you to send am wan use am."],
  block_threat: ["E dey threaten say dem go block your account", "Scammers dey use fear make you rush. Your bank go tell you any problem for their app or branch, no be by threat for text."],
  urgency: ["E dey rush you", "Dem give you short time so you no go fit ask anybody."],
  update_details: ["E dey tell you to update or verify your BVN, NIN or account", "Bank no dey collect BVN, NIN or account details through link or phone number wey dem send for message."],
  mistaken_transfer: ["E talk say dem send you money by mistake, make you send am back", "The 'money' fit be fake alert, or stolen money wey go reverse later. If you refund am, na your own money you go lose."],
  prize: ["E talk say you win something wey you no enter for", "You no fit win promo or giveaway wey you no enter. Na bait for fee or your details."],
  upfront_fee: ["E dey ask you to pay fee before you collect something", "Real prize, loan, job or parcel no dey require 'processing' or 'clearance' fee to personal account."],
  investment_returns: ["E dey promise say your money go grow too fast", "Double your money or percent every day/week na how Ponzi like CBEX take collect people money before e crash."],
  job_unasked_offer: ["Work wey you no apply for, wey dem dey pay big money per day, through WhatsApp", "If dem talk say dem 'select' you, your 'CV don pass' or 'HR recommend' you, with ₦20,000 to ₦70,000 per day for easy work, na task scam: dem go pay you small first, then dem go collect 'deposit' wey you no go see again."],
  loan_offer_link: ["Loan offer wey you no ask for, with link or number to register", "Loan wey come by text with link, or 'register with this your number', fit carry you go illegal loan app wey go charge you heavy and disgrace you for your contacts. Collect loan only from place wey you find yourself, wey dey FCCPC list."],
  money_waiting_claim: ["E talk say money dey wait for you, make you claim am through link", "'Reward', 'refund' or 'bonus' wey you no dey expect, wey you must claim through link, na bait to collect your login, card details or 'withdrawal fee'."],
  prize_claim_link: ["E talk say you win, make you claim am through link", "Prize wey you no enter for, wey you must claim through link wey no be the company own website, na trap to collect your card details, your login or 'delivery fee'."],
  callback_bait: ["E report payment or login wey you no do, then give number or link make you 'fix' am", "Fake 'payment approved' or 'new login' message dey make you call or click with fear. The 'support line' go then ask for your code or make you do 'refund' transfer. Check inside your bank or the company own app instead."],
  delivery_problem_link: ["Parcel 'wahala' wey you must fix through link", "Fake courier message (DHL, USPS, NIPOST and others) go talk say parcel hook or address no correct, then dem go collect your card details for small 'redelivery' or 'customs' fee."],
  loan_bait: ["E dey offer instant loan", "Fake loan apps dey use 'instant loan' catch people, then dem go charge fee or disgrace you for your contacts."],
  app_install: ["E dey tell you to install app from link", "App wey no come from Play Store or App Store fit read your messages and codes."],
  job_lure: ["E dey offer job or easy daily money from nowhere", "Job wey you no apply for wey promise easy money, e go later ask for fee or your details."],
  job_pay_to_apply: ["E dey ask you to pay before you apply, do interview or start work", "Real company no dey collect money for form, interview, training, uniform or medical. Na so fake job dey make money."],
  job_free_email: ["'Company' dey use free Gmail/Yahoo to hire", "Real company dey use their own email. Anybody fit open Gmail with company name."],
  job_odd_venue: ["Interview for hotel, junction or person house", "Fake interview for hotel or strange place fit be for fee, 'business' recruitment or worse. Real interview dey happen for office or online."],
  job_pay_too_good: ["Big salary but dem no need experience or certificate", "Big money for anybody without CV or interview na bait. Real job go ask wetin you sabi do."],
  contact_number_for_bank: ["E give mobile number to call or chat for bank or government office", "Bank and government office no dey use personal phone number or WhatsApp for customer care. Use the number wey dey back of your card or for the app."],
  impersonates_authority: ["E dey use government office name", "CBN, EFCC, NCC, NIMC, FIRS and police no dey send link, ask for fee or ask for your details by text."],
  paid_alert_pressure: ["E talk say dem don pay, make you release the goods", "Credit SMS or screenshot fit be fake for few seconds. Release goods only when the money show for your bank app."],
  reversal_threat: ["E talk say payment go 'reverse' unless you send money back", "POS or transfer 'reversal' story dey push you to send real money for payment wey fit no happen at all."],
  overpayment: ["E talk say dem pay you pass, make you send the balance back", "The extra payment na usually fake. The money wey you go 'send back' na your own real money."],
  call_forwarding_code: ["E dey tell you to dial code wey go forward your calls", "Codes like **21* or *401* go send your calls, plus your bank calls, go the scammer phone."],
  dial_code_to_fix: ["E dey tell you to dial USSD code to unblock, claim or verify", "Code wey person send you fit move money, change your PIN or forward your calls."],
  new_number_money: ["'New number' dey ask for money", "Scammers dey pretend to be your person with new line. Call the old number or ask question wey only dem fit answer."],
  odd_payment_method: ["E want make you pay with gift card, crypto or airtime pin", "Dem no fit reverse or trace these payments. Na why scammers like am."],
  money_multiplier: ["E dey promise to multiply your money", "'Put 20k, collect 60k' na how Ponzi and 'investment' scheme dey collect money before dem vanish."],
  pyramid_recruit: ["E dey pay you to bring people or 'upgrade' before you fit withdraw", "Scheme wey pay you to bring people or ask for more money before withdrawal go crash and chop everybody money."],
  huge_sum_offer: ["E dey offer you big money from stranger, dead person account or fund", "Next of kin money and secret transfer from stranger na advance-fee scam: fee no go finish, money no go come."],
  free_money_register: ["Free money wey dem say make you register or apply", "Fake grant and 'empowerment' for big man or company name dey collect your details or fee."],
  stranger_romance: ["Stranger dey start with love talk or foreign job story", "Love scam dey start with sweet talk from 'soldier', 'doctor' or 'offshore engineer', then gift go 'hang' for customs wey need fee."],
  asks_personal_details: ["E dey ask you to send your personal details", "Your name, address, birthday and account details na wetin scammer need to pretend to be you or collect loan for your name."],
  id_issue_with_contact: ["E talk say your BVN or NIN get problem, then give number or link", "Real BVN or NIN matter dey settle for bank branch, official app or enrolment centre, no be number or link for text."],
  pay_to_release: ["E talk say something dey hold until you pay", "Parcel, gift, loan or prize wey 'hold' until you pay fee na old advance-fee trick."],
  chain_forward: ["E tell you to forward am to groups or contacts", "Fake grant, job and giveaway dey spread because dem make each person forward am. Real offer no need that one."],
  secrecy: ["E tell you make you no tell anybody", "Scammers no want make you ask your bank, family or friends, wey go see the trick."],
  remote_access: ["E dey tell you to install screen-sharing or remote-control app", "With remote access, scammer fit see your codes and move your money while you dey look."],
  generic_greeting: ["E call you 'Dear customer', no be your name", "Mass scam text no know your name. This one alone no mean much: some real alerts dey do am too."],
  credit_alert_text: ["E resemble bank credit alert", "Alert SMS and screenshot fit be fake. Check the money for your bank app before you release goods or refund anybody."],
  official_domain: function official(f) { return [f.title.replace(/^This is (.+)'s own website address$/, "Na $1 real website address be this"), "The address correct, but real address for message fit still be part of trick. No ever type your PIN or OTP for page wey you open from message: open the app by yourself."]; },
  government_domain: ["Na Nigerian government website address (.gov.ng)", "The address na real government one. Still, no pay fee or put card details from link wey person send you."],
  no_https: ["The address no be secure (https)", "Any page wey dey ask for details must use https. This one no use am."],
  ip_address: ["The link na just numbers, no name", "Real company dey use their name for web address. Raw IP address dey hide who own the page."],
  lookalike_letters: ["The address use letters wey resemble others", "Dem write am with special characters wey fit make fake name look like real one."],
  at_sign_trick: ["The link dey hide the real address after @", "Browser go ignore everything before the @. Na trick to show name wey you trust."],
  shortened_link: ["Short link dey hide where e dey go", "Bank and government office no dey send short link. You no go see the real address until e don too late."],
  chat_link: ["The link go open WhatsApp or Telegram chat", "Dem wan carry you go private chat where dem fit talk to you far from your bank real channels."],
  free_host: function freeHost(f) { return [f.title.replace(/^The page is on a free website builder \((.+)\)$/, "The page dey for free website builder ($1)"), "Anybody fit make page there in few minutes. Bank and government office dey use their own domain."]; },
  cheap_ending: function cheap(f) { return [f.title.replace(/^The address ends in (.+)$/, "The address end with $1"), "This ending cheap and e common for scam links. Nigerian banks and agencies dey use .com, .ng or .gov.ng."]; },
  uses_brand_name: function brand(f) {
    const name = (/"(.+)"/.exec(f.title) || [])[1] || "";
    const real = (/real address is (.+)\. This/.exec(f.why) || [])[1] || "";
    return [`E dey use "${name}" name but no be their website`, `${name} real address na ${real}. This one just borrow the name.`];
  },
  misspelled_name: function misspelled(f) {
    const domain = (/^Looks like (.+), but is spelled differently$/.exec(f.title) || [])[1] || "";
    return [`E resemble ${domain}, but the spelling different`, `Dem change one or two letters from the real address, ${domain}. Na trick.`];
  },
  bait_words: ["The address get words like login, verify, BVN or claim", "Fake pages dey put these words for address make e look official."],
  many_parts: ["The address get many parts before the real name", "Long chain of names fit hide the real owner, wey be the part just before the ending."],
  unreadable_link: ["The link no be normal web address", "We no fit read am as web address, and real organisations no dey send that kind."],
  account_fails_bank_check: function account(f) {
    const bank = (/cannot be a (.+) account$/.exec(f.title) || [])[1] || "";
    return [`This account number no fit be ${bank} account`, `The number fail the check digit wey every ${bank} account number get (CBN NUBAN rule). E fit be typo, or the message no be wetin e claim.`];
  },
};

/** "What to do now" steps, by their English text. */
const STEPS = {
  "Do not click the link, reply, or call any number in the message.": "No click the link, no reply, no call any number wey dey the message.",
  "Never share your PIN, OTP, password, card number or BVN with anyone, even someone who says they are from your bank.": "No ever give anybody your PIN, OTP, password, card number or BVN, even person wey talk say e from your bank.",
  "Open your bank app and check your real balance. Do not trust the SMS or a screenshot.": "Open your bank app check your real balance. No trust SMS or screenshot.",
  "If money really arrived by mistake, do not send it back yourself: ask your bank to reverse it through its own process.": "If money really enter by mistake, no send am back by yourself: tell your bank make dem reverse am their own way.",
  "Call the person on the number you already have for them before you send anything.": "Call the person for the number wey you don get before before you send anything.",
  "If you already dialed it, dial ##002# to cancel call forwarding, then call your bank.": "If you don dial am, dial ##002# to cancel call forwarding, then call your bank.",
  "To check with your bank, use the number on the back of your card or inside its official app, not one from the message.": "To confirm with your bank, use the number wey dey back of your card or inside their official app, no be the one for the message.",
  "If you already paid or shared a code, call your bank's fraud line at once so it can try to stop the money.": "If you don pay or give code, call your bank fraud line sharp sharp make dem try stop the money.",
};

/** "What this check cannot know", by their English text. */
const UNKNOWNS = {
  "Who really sent it: sender names and numbers can be faked.": "Who really send am: sender name and number fit be fake.",
  "What a link's page shows: links are judged by how they are written, never opened.": "Wetin dey inside the link page: we dey judge link by how dem write am, we no dey open am.",
  "Whether an account number belongs to a real person or a scammer.": "Whether account number belong to real person or scammer.",
};

/**
 * A finding's title and reason in Pidgin, or the English ones if there is no translation.
 *
 * :param finding: A finding from checks.js.
 * :return: [title, why].
 */
export function pidginFinding(finding) {
  const entry = FINDINGS[finding.id];
  if (typeof entry === "function") {
    return entry(finding);
  }
  return entry || [finding.title, finding.why];
}

/** A step or an unknown in Pidgin, or the English text. */
export function pidginLine(text) {
  return STEPS[text] || UNKNOWNS[text] || text;
}

/** A Pidgin summary line built from the verdict and the number of red flags. */
export function pidginSummary(result) {
  const flags = result.findings.filter(function real(f) { return f.severity !== "info"; }).length
    + result.links.filter(function bad(l) { return l.verdict !== "no_red_flags_found"; }).length;
  if (result.verdict === "no_red_flags_found") {
    return "We no see any red flag. But e no be guarantee: if e dey ask for money or code, confirm with the person for number wey you don get before.";
  }
  return `${PIDGIN_UI.verdicts[result.verdict]}: we see ${flags} red flag${flags === 1 ? "" : "s"}. See dem below.`;
}

/** Every finding id that has a Pidgin translation, for the tests. */
export const PIDGIN_IDS = Object.keys(FINDINGS);
