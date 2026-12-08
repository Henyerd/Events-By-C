// Business details shown in the footer, on the contact page and in metadata.
export const siteConfig = {
  name: "Events by C",
  tagline: "Event coordination in Calgary, Alberta",
  email: "Carter.EventsByC@gmail.com",
  phone: "403-975-9901",
  phoneTel: "+14039759901", // the same number in the form used by tel: links
  location: "Calgary, Alberta",
};

export const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Copy for the home page cards and the /services page. Edit freely: each
// service's `slug` is also the anchor on /services (e.g. /services#weddings),
// so changing a slug means updating any links that point to it.
//
// Positioning to keep in mind when editing: Events by C does not own a venue,
// cook the food or rent anything out, so it is not steering clients toward its
// own inventory. Clients pay it for coordination. Partner venues share their
// current pricing and availability and pay it a referral fee ONLY if the client
// books with them; the client is told which options are partners. Do not claim
// that vendors don't pay us, or that we are fully neutral: neither is true.
export const services = [
  {
    slug: "weddings",
    number: "01",
    title: "Wedding Coordination",
    summary:
      "From the first planning call to the last dance, we hold every detail so you can be fully present on the day.",
    description:
      "A wedding is a dozen separate businesses that all need to work as one. We find the right venue and suppliers for you, speak to them on your behalf, and make sure what each of them promised is what you get, so you can be present for your own day.",
    includes: [
      "A consultation to understand your vision, guest list and budget",
      "An honest read on what your budget can realistically cover",
      "Sourcing and comparing venues, caterers and suppliers, with proposals gathered for you",
      "All communication between you and your vendors, handled by us",
      "Contract follow-through: we track what every vendor has promised and check that it is delivered",
      "A shared timeline and run sheet, so every vendor knows the plan",
      "On-site coordination on the day, confirming that what was promised arrives and is set up as agreed",
    ],
    idealFor:
      "Couples planning anything from an intimate dinner to a full ballroom celebration.",
    // Home page card photo, and the photo beside this service on /services.
    image: {
      src: "/images/wedding-just-married-cart.jpg",
      alt: "A paper \u201cJust Married\u201d banner with a red heart hanging on the back of a golf cart",
    },
    sectionImage: {
      src: "/images/services-wedding-table-setting.jpg",
      alt: "A wedding table set with a cream pillar candle in a glass holder, eucalyptus greenery, sage napkins and woven placemats",
    },
  },
  {
    slug: "corporate",
    number: "02",
    title: "Corporate Events",
    summary:
      "Launches, galas and team gatherings, planned with polish and run with quiet precision.",
    description:
      "Launches, galas, client dinners and team celebrations need to run on time and look effortless. We source the venue and suppliers, manage them on your behalf, and make sure what was agreed is what shows up, so you can focus on your guests.",
    includes: [
      "A planning brief that sets goals, audience, format and budget up front",
      "Sourcing and comparing venues, caterers and suppliers, with proposals gathered for you",
      "One point of contact between your team and every vendor",
      "Coordination of the suppliers for AV, staging and signage",
      "Contract follow-through: we track what every vendor has promised and check that it is delivered",
      "A minute-by-minute run of show shared with every vendor",
      "On-site management, and a check at the end that each vendor delivered what was agreed",
    ],
    idealFor:
      "Companies and organizations hosting galas, product launches, client appreciation events and team celebrations.",
    image: {
      src: "/images/corporate-banquet-hall.jpg",
      alt: "A hotel banquet hall set with round tables in white linen and gold chairs beneath a crystal chandelier",
    },
    sectionImage: {
      src: "/images/services-corporate-event-space.jpg",
      alt: "A bright, modern event space with wooden tables, indoor trees and a concrete floor",
    },
  },
  {
    slug: "milestones",
    number: "03",
    title: "Milestone Celebrations",
    summary:
      "Anniversaries, birthdays and once-in-a-lifetime moments, designed around the people who matter.",
    description:
      "Anniversaries, milestone birthdays, retirements, graduations and family reunions only happen once. We take on the finding, the phone calls and the follow-up with the venue and suppliers, so you get to be a guest at your own celebration.",
    includes: [
      "A relaxed conversation about the occasion and the people coming",
      "An honest read on what your budget can realistically cover",
      "Sourcing and comparing venues and suppliers that fit your guest count and budget",
      "All communication between you and your vendors, handled by us",
      "Contract follow-through: we track what every vendor has promised and check that it is delivered",
      "On-site coordination, so the host can simply enjoy the party",
    ],
    idealFor:
      "Families and friends marking a once-in-a-lifetime occasion, large or small.",
    image: {
      src: "/images/milestone-champagne-toast.jpg",
      alt: "Two hands clinking champagne glasses against a softly lit, blurred background",
    },
    sectionImage: {
      src: "/images/services-milestone-birthday-candles.jpg",
      alt: "A hand lighting tall black candles on a small iced cake",
    },
  },
];

// The three points under "Transparent by design" (home, services and about).
// They describe how Events by C is paid, so keep them accurate: clients pay for
// coordination; partner venues pay a referral fee only if the client books.
export const transparencyPoints = [
  {
    title: "No inventory of our own",
    body: "We don't own a venue and we don't sell catering, so there's no inventory of our own that we're steering you toward.",
  },
  {
    title: "Real pricing, not guesses",
    body: "Our partner venues give us their current pricing and availability. That's how we can check a real fit against your budget instead of guessing.",
  },
  {
    title: "How we're paid, in the open",
    body: "You pay us for coordination. Partner venues pay us a referral fee only if you book with them, and we tell you which options are partners so you can weigh that yourself.",
  },
];

// The four steps shown on /services under "How it works".
export const processSteps = [
  {
    number: "01",
    title: "Tell us about your event",
    body: "Share a few details through our contact form: the occasion, guest count, date and budget. We review every request personally and reply within one business day.",
  },
  {
    number: "02",
    title: "Plan and budget",
    body: "We talk through your vision, give you an honest read on what your budget can do, and approach venues and suppliers for proposals on your behalf.",
  },
  {
    number: "03",
    title: "Choose and confirm",
    body: "We compare the proposals with you, handle every conversation with your vendors, and make sure each promise is in writing.",
  },
  {
    number: "04",
    title: "Enjoy the day",
    body: "We're on site to check that what was promised actually shows up, and to solve problems before anyone notices them.",
  },
];

// Photos that aren't tied to a service. Alt text describes what is in the image.
export const photos = {
  hero: {
    src: "/images/hero-ballroom-set.jpg",
    alt: "A ballroom set for a wedding reception, with draped white fabric and string lights overhead and round tables dressed in white chair covers",
  },
  story: {
    src: "/images/about-bartender-pouring.jpg",
    alt: "A bartender in a white shirt and black apron pouring a drink behind a warmly lit bar",
  },
};
