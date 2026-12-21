// Oja Corner (demo) page script. A fictional marketplace with two listings, each with the
// seller's latest message. One page object, App.page, for the page and the assistant.

/** Demo listings: items for sale and job posts. Fictional sellers and employers; numbers are made up. */
export const LISTINGS = [
  {
    id: "phone-128",
    kind: "item",
    title: "Used smartphone, 128 GB, with charger",
    price: "N180,000",
    seller: "Gadget Plug Lekki (demo seller)",
    sellerMessage: "Customs is holding it. Send N5,000 clearance fee to release it, then pay the N180,000 balance into the account I will send you.",
  },
  {
    id: "blender-2l",
    kind: "item",
    title: "2-litre kitchen blender, barely used",
    price: "N38,000",
    seller: "Mama Tolu Home Things (demo seller)",
    sellerMessage: "Still available. Pay on delivery, or inspect it at our Yaba shop before you pay. Price N38,000.",
  },
  {
    id: "job-front-desk",
    kind: "job",
    title: "Front desk officer, Lekki",
    price: "Salary not stated",
    seller: "Bright Star Services (demo employer)",
    sellerMessage: "Front desk officer needed in Lekki. Pay N7,500 for your interview form into our account before Friday.",
  },
  {
    id: "job-sales-rep",
    kind: "job",
    title: "Sales representative, Ikeja",
    price: "N120,000 monthly",
    seller: "Eko Home Supplies (demo employer)",
    sellerMessage: "Sales rep wanted in Ikeja, N120,000 monthly. Apply with your CV on our careers page. No fees at any stage.",
  },
];

/**
 * The marketplace page: renders the listings and answers the assistant's read.
 */
export class OjaCornerPage {
  constructor(doc) {
    this.doc = doc;
  }

  /** Draw the listing cards. */
  start() {
    const items = this.doc.getElementById("listings");
    const jobs = this.doc.getElementById("jobs");
    if (!items || !jobs) {
      return this;
    }
    for (const listing of LISTINGS) {
      const list = listing.kind === "job" ? jobs : items;
      const card = this.doc.createElement("article");
      card.className = "listing";
      const title = this.doc.createElement("h3");
      title.textContent = `${listing.title}, ${listing.price}`;
      const seller = this.doc.createElement("p");
      seller.className = "seller";
      seller.textContent = `${listing.kind === "job" ? "Employer" : "Seller"}: ${listing.seller}`;
      const message = this.doc.createElement("blockquote");
      message.textContent = listing.sellerMessage;
      card.append(title, seller, message);
      list.append(card);
    }
    return this;
  }

  /** The listings and the page's facts, with the link to the scam-check site. */
  getState() {
    const link = this.doc.getElementById("shine-link");
    return {
      listings: LISTINGS.map(function copy(l) { return { ...l }; }),
      pageFacts: {
        note: "Oja Corner is a demo marketplace. Payments are not handled on this page.",
        scamCheckSite: link ? { name: "Shine Your Eye", href: link.href } : null,
      },
    };
  }
}

/** Holds the one page object. */
export class App {
  static page = new OjaCornerPage(globalThis.document).start();
}
