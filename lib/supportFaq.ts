export interface SupportLink {
  label: string;
  href: string;
}

export interface SupportAnswer {
  text: string;
  links?: SupportLink[];
}

export const SUPPORT_GREETING: SupportAnswer = {
  text: "Hello! Welcome to InternBD Support. Ask me how to apply, find internships, or post a job - English or Bangla, both are fine.",
  links: [{ label: "Browse internships", href: "/internships" }],
};

export const SUPPORT_QUICK_REPLIES: string[] = [
  "How to apply?",
  "Is InternBD free?",
  "Find Dhaka internships",
  "Post an internship",
  "Report a fake post",
];

export function getSupportAnswer(rawInput: string): SupportAnswer {
  const text = (rawInput ?? "").toLowerCase().trim();

  if (!text) {
    return {
      text: "I may not have understood that. You can browse internships or send us a message on the contact page.",
      links: [
        { label: "Browse internships", href: "/internships" },
        { label: "Contact us", href: "/contact" },
      ],
    };
  }

  // Greeting
  const greetingMatch = text.match(/^(hi|hello|hey|salam|assalamu alaikum|assalamualaikum|assalam|হ্যালো|সালাম|আসসালামু)(\b|(?![a-z]))/);
  const afterGreeting = greetingMatch ? text.slice(greetingMatch[0].length).replace(/^[\s,!.।]+/, "") : "";
  if (greetingMatch && !afterGreeting) {
    return SUPPORT_GREETING;
  }

  // Thanks
  if (/thank|thanks|ধন্যবাদ|dhonnobad|shukria|শুকরিয়া/.test(text)) {
    return { text: "You are welcome! Anything else I can help with?" };
  }

  // Report / scam (before vote, so "report a fake post" lands here, not vote)
  if (/report|scam|fraud|fake post|ভুয়া|প্রতারনা|প্রতারণা|pratarona|bhuwa|প্রতারণার|প্রতারক/.test(text)) {
    return {
      text: "Never pay anyone to apply - if a post asks for money, that is a scam. Open the post, use the Report form and tell us why it looks fake; we review every report.",
      links: [
        { label: "Report a post", href: "/report" },
        { label: "Safety tips", href: "/safety-tips" },
      ],
    };
  }

  // Boost / featured (before post, so "boost my post" lands here)
  if (/boost|featured|promote|promot|বুস্ট|feature kor|feature korun/.test(text)) {
    return {
      text: "Employers can feature a listing so it appears at the top of search results. Payment is manual via bKash or Nagad - the details are on the For Employers page.",
      links: [{ label: "For employers", href: "/for-employers" }],
    };
  }

  // Post / employer / hire
  if (/\bpost\b|posting|employer|hire|hiring|recruit|চাকরি দিতে|নিয়োগ|chakri dite|পোস্ট কর/.test(text)) {
    return {
      text: "Employers can post free using the form. Our admin reviews every post before it goes live, so please fill in the details carefully.",
      links: [
        { label: "Post an internship", href: "/post" },
        { label: "For employers", href: "/for-employers" },
      ],
    };
  }

  // Free / fee / cost (word-bounded "pay" so "paid" falls through to stipend)
  if (/\bfree\b|\bfee\b|\bcost\b|\bcharge\b|\bpay\b|taka lagbe|টাকা লাগবে|খরচ|ফ্রি|বিনামূল্যে|lagbe taka/.test(text)) {
    return {
      text: "For students, InternBD is always free - never pay anyone to apply, that is a scam. Only employers may optionally pay for a featured listing, separately.",
      links: [{ label: "Safety tips", href: "/safety-tips" }],
    };
  }

  // Apply
  if (/apply|আবেদন|abedon|apply korbo|kivabe apply|apply korte|apply kivabe|কীভাবে আবেদন|abedon korbo/.test(text)) {
    return {
      text: "Open a post and check the deadline, then tap the blue Apply button - it opens the company website, or their email. Apply before the last date and keep a copy of what you sent.",
      links: [{ label: "Browse internships", href: "/internships" }],
    };
  }

  // Stipend / salary / paid / unpaid
  if (/stipend|salary|paid|unpaid|বেতন|স্টাইপেন্ড|beton|ভাতা|allowance/.test(text)) {
    return {
      text: "Cards and detail pages show Paid with the stipend amount, or Unpaid. Use the Paid filter on the internships page to see only paid ones.",
      links: [{ label: "Browse internships", href: "/internships" }],
    };
  }

  // Save / bookmark
  if (/save|saved|bookmark|সেভ|সংরক্ষণ|sev\b/.test(text)) {
    return {
      text: "Tap the bookmark icon on any card to save it. Saved posts stay on this device in this browser - open your saved list anytime.",
      links: [{ label: "Saved internships", href: "/saved" }],
    };
  }

  // Search / find (with location + category deeplinks)
  if (/search|find|খুঁজ|khuj|dhaka|ঢাকা|chattogram|chittagong|চট্টগ্রাম|remote|রিমোট|software|সফটওয়্যার|looking for|browse|category/.test(text)) {
    if (/dhaka|ঢাকা/.test(text)) {
      return {
        text: "Here are internships in Dhaka. You can also narrow them down with Category, Work mode and Paid filters on that page.",
        links: [
          { label: "Dhaka internships", href: "/internships?location=Dhaka" },
          { label: "Browse all internships", href: "/internships" },
        ],
      };
    }
    if (/remote|রিমোট/.test(text)) {
      return {
        text: "Here are remote internships you can do from anywhere. Use the filters on that page to narrow by category or location.",
        links: [
          { label: "Remote internships", href: "/internships?mode=Remote" },
          { label: "Browse all internships", href: "/internships" },
        ],
      };
    }
    if (/chattogram|chittagong|চট্টগ্রাম|চিটাগং/.test(text)) {
      return {
        text: "Here are internships in Chattogram. Use the filters on that page to narrow by category or work mode.",
        links: [
          { label: "Chattogram internships", href: "/internships?location=Chattogram" },
          { label: "Browse all internships", href: "/internships" },
        ],
      };
    }
    if (/software|সফটওয়্যার|আইটি/.test(text)) {
      return {
        text: "Here are Software / IT internships. Try the filters there to narrow by location or work mode.",
        links: [
          { label: "Software / IT internships", href: "/internships?category=Software%2FIT" },
          { label: "Browse all internships", href: "/internships" },
        ],
      };
    }
    return {
      text: "Use the search bar and the filters - Category, Location, Work mode, Paid. Newest internships show first.",
      links: [
        { label: "Dhaka internships", href: "/internships?location=Dhaka" },
        { label: "Remote internships", href: "/internships?mode=Remote" },
        { label: "Software / IT internships", href: "/internships?category=Software%2FIT" },
      ],
    };
  }

  // Deadline
  if (/deadline|last date|শেষ তারিখ|sesh tarikh|closing date|মেয়াদ|ses tarikh/.test(text)) {
    return {
      text: "The deadline is shown on every card and detail page. Amber means less than 7 days left and red means less than 3 days, so apply early.",
      links: [{ label: "Browse internships", href: "/internships" }],
    };
  }

  // Vote / trust / badge
  if (/vote|real|fake|trust|badge|ভোট|আস্থা|বিশ্বাস|bishwas|verified|যাচাই/.test(text)) {
    return {
      text: "On a detail page you can vote Real or Fake, and badges show trust signals like Verified or Featured. Community votes help warn other students.",
      links: [{ label: "Safety tips", href: "/safety-tips" }],
    };
  }

  // Contact / human / support
  if (/contact|human|support|যোগাযোগ|সাহায্য|shahajjo|sahajjo|manush|কথা বলতে/.test(text)) {
    return {
      text: "You can reach our team with the contact form - we reply by email. Write in English or Bangla, whichever is easier.",
      links: [{ label: "Contact us", href: "/contact" }],
    };
  }

  // Account / login / signup
  if (/account|login|log in|signup|sign up|sign-up|register|একাউন্ট|create account/.test(text)) {
    return {
      text: "Students need no account - just browse and apply on the company website. Employers also post through the form, no login needed.",
      links: [{ label: "Browse internships", href: "/internships" }],
    };
  }

  // Language
  if (/\b(bangla|english|bhasha)\b|বাংলা(?![\u0980-\u09FF])|ইংরেজি(?![\u0980-\u09FF])|ভাষা/.test(text)) {
    return {
      text: "InternBD posts are mostly in English with some Bangla. I can answer in English or Bangla here - just ask your question.",
      links: [{ label: "Browse internships", href: "/internships" }],
    };
  }

  if (greetingMatch) {
    return SUPPORT_GREETING;
  }

  // Fallback
  return {
    text: "I may not have understood that. Try asking about applying, fees, or finding internships - or contact us and we will reply by email.",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Browse internships", href: "/internships" },
    ],
  };
}
