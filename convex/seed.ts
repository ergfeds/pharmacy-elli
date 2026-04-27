import { mutation } from "./_generated/server";

/** People-engaged-in-slim-course imagery used on the home page. */
const SLIM_COURSE_IMAGES = [
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1594737625785-a6cbdabd333c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1600&q=80",
];

/**
 * Seed demo medications inspired by foundayo.lilly.com, tirzepatide.lilly.com, zepbound.lilly.com.
 * Run with:  npx convex run seed:run
 * Idempotent: skips products whose slug already exists.
 */
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    const FOUNDAYO_SAFETY_BODY = `Warnings – Foundayo may cause tumors in the thyroid, including thyroid cancer. Watch for possible symptoms, such as a lump or swelling in the neck, hoarseness, trouble swallowing, or shortness of breath. If you have any of these symptoms, tell your healthcare provider.

• Do not use Foundayo if you or any of your family have ever had a type of thyroid cancer called medullary thyroid carcinoma (MTC).
• Do not use Foundayo if you have Multiple Endocrine Neoplasia syndrome type 2 (MEN 2).
• Do not use Foundayo if you have had a serious allergic reaction to orforglipron or any of the ingredients in Foundayo.`;

    const FOUNDAYO_INDICATION_BODY = `Foundayo™ (fown-DAY-oh) is a prescription medicine used with a reduced-calorie diet and increased physical activity to help adults with obesity, or some adults with overweight who also have weight-related medical problems, to lose excess body weight and keep the weight off.

Foundayo should not be used with other GLP-1 receptor agonist medicines. It is not known if Foundayo is safe and effective for use in children.`;

    const FOUNDAYO_SELECT_SAFETY = `Tell your healthcare provider if you get a lump or swelling in your neck, hoarseness, trouble swallowing, or shortness of breath. These may be symptoms of thyroid cancer. In studies with rodents, medicines that work like Foundayo caused thyroid tumors, including thyroid cancer. It is not known if Foundayo will cause thyroid tumors, or a type of thyroid cancer called medullary thyroid carcinoma (MTC) in people. Do not take Foundayo if you or any of your family have ever had MTC or if you have an endocrine system condition called Multiple Endocrine Neoplasia syndrome type 2 (MEN 2).`;

    const seeds = [
      {
        slug: "foundayo",
        name: "Foundayo",
        generic: "orforglipron",
        type: "tablet" as const,
        shortTagline: "Proven to help lose weight and keep it off",
        description:
          "Foundayo is a once-daily oral prescription medicine used with a reduced-calorie diet and increased physical activity to help adults with obesity, or some adults with overweight who also have weight-related medical problems, to lose excess body weight and keep the weight off.",

        // Lilly-style hero
        heroBgColor: "#4A1620",
        accentColor: "#FCA5A5",
        heroBackgroundImage:
          "https://cloudinary.forhims.com/image/upload/f_auto/q_auto/v1776718495/cms/hers/wl/storefront/pdps/foundayo/04-20-26/Hers-WL-Foundayo-Hero-03.jpg",
        heroImagePosition: "right",
        heroOverlayOpacity: 15,
        heroEyebrow:
          "For adults with obesity, or with excess weight and weight-related medical problems",
        heroKicker: "Now Approved:",
        heroTagline: "Proven to help lose weight and keep it off*",
        heroTaglineFootnote:
          "*Along with a reduced-calorie diet and increased physical activity.",
        trademark: true,
        heroCtas: [
          { label: "Foundayo Results", href: "#results", style: "primary" },
          { label: "Coverage & Savings", href: "#coverage", style: "secondary" },
        ],

        // Sticky safety bar
        safetySummaryTitle: "SAFETY SUMMARY WITH WARNINGS FOR FOUNDAYO™ (orforglipron)",
        safetySummaryBody: FOUNDAYO_SAFETY_BODY,
        indicationTitle: "INDICATION",
        indicationBody: FOUNDAYO_INDICATION_BODY,

        // Highlights accordion
        highlightsTitle: "Highlights about Foundayo",
        highlights: [
          {
            question: "What is Foundayo?",
            answer: `Foundayo is a prescription medicine used with a reduced-calorie diet and increased physical activity to help adults with obesity, or some adults with overweight who also have weight-related medical problems, to lose excess body weight and keep the weight off.\n\nFoundayo should not be used with other GLP-1 receptor agonist medicines. It is not known if Foundayo is safe and effective for use in children.`,
            calloutTitle: "Select Safety Information",
            calloutBody: `Warning:\n\n${FOUNDAYO_SELECT_SAFETY}`,
            defaultOpen: true,
          },
          {
            question: "What are the results with Foundayo?",
            answer:
              "In clinical studies, adults taking Foundayo along with a reduced-calorie diet and increased physical activity lost a meaningful percentage of their starting body weight and maintained that loss over time compared with placebo. Results may vary.",
          },
          {
            question: "Does Foundayo have food & water restrictions?",
            answer:
              "Foundayo is taken once daily and can be taken with or without food. Stay well hydrated — some users report dehydration-related side effects during the first weeks of treatment.",
          },
          {
            question: "How do I take Foundayo?",
            answer:
              "Take one tablet by mouth once a day at the same time each day. Swallow whole with water. Do not crush, chew, or split tablets. Follow your healthcare provider's dosing schedule exactly.",
          },
        ],

        selectSafetyTitle: "Select Safety Information",
        selectSafetyBody: FOUNDAYO_SELECT_SAFETY,

        indications: ["Adults with obesity (BMI ≥ 30)", "Adults with overweight (BMI ≥ 27) and at least one weight-related condition"],
        benefits: [
          { title: "Once-daily tablet", body: "No needles — simple oral dosing.", icon: "pill" },
          { title: "Clinically studied", body: "Evaluated in large phase-3 trials.", icon: "shield" },
          { title: "Pharmacist-reviewed", body: "Every order reviewed by a licensed pharmacist.", icon: "stethoscope" },
        ],
        howItWorks:
          "Foundayo is a non-peptide, orally bioavailable GLP-1 receptor agonist that helps regulate appetite and glucose metabolism.",
        sideEffects: ["Nausea", "Decreased appetite", "Headache", "Fatigue", "Diarrhea"],
        warnings:
          "Boxed warning: possible thyroid C-cell tumors. Do not use if you or any family member has had MTC or MEN 2.",
        importantSafety:
          "Consult a healthcare professional before starting. Not recommended during pregnancy or breastfeeding.",

        requiresPrescription: true,
        allowSubscription: true,
        subscriptionSavingsPct: 20,
        isActive: true,
        dosages: [
          { label: "3 mg starter · 30 tablets", strength: "3 mg", form: "tablet", quantity: "30 tablets (1 month)", oneTimePrice: 19900, subscriptionPrice: 15900, cycleLabel: "Monthly", inStock: true, sortOrder: 1 },
          { label: "12 mg · 30 tablets",        strength: "12 mg", form: "tablet", quantity: "30 tablets (1 month)", oneTimePrice: 29900, subscriptionPrice: 23900, cycleLabel: "Monthly", inStock: true, sortOrder: 2 },
          { label: "36 mg · 30 tablets",        strength: "36 mg", form: "tablet", quantity: "30 tablets (1 month)", oneTimePrice: 39900, subscriptionPrice: 31900, cycleLabel: "Monthly", inStock: true, sortOrder: 3 },
        ],
      },
      {
        slug: "zepbound",
        name: "Zepbound",
        generic: "tirzepatide",
        type: "injectable" as const,
        shortTagline: "Once-weekly weight management",
        description:
          "Once-weekly Zepbound has been proven to help adults with obesity, or some adults with overweight who also have weight-related medical problems, to lose excess body weight and keep it off, along with diet and exercise.",
        heroBgColor: "#4A1620",
        accentColor: "#FCA5A5",
        heroBackgroundImage:
          "https://www.reuters.com/resizer/v2/EO4M2DPAPNJHNDMZU3OSXFLUSE.jpg?auth=4e7dda8aea89d4ccbad111b19a54166eceff45c9d4596ba7ab1eb8bc954a57d3&width=1920&quality=80",
        heroImagePosition: "right",
        heroOverlayOpacity: 20,
        heroEyebrow: "For adults with obesity, or with excess weight and weight-related medical problems",
        heroKicker: "Now Available:",
        heroTagline: "A once-weekly shot that helps you lose more*",
        heroTaglineFootnote: "*Along with a reduced-calorie diet and increased physical activity.",
        trademark: true,
        heroCtas: [
          { label: "Zepbound Results", href: "#results", style: "primary" },
          { label: "Savings & Support", href: "#coverage", style: "secondary" },
        ],
        safetySummaryTitle: "SAFETY SUMMARY WITH WARNINGS FOR ZEPBOUND™ (tirzepatide)",
        safetySummaryBody: "Warnings – Zepbound may cause serious side effects including possible thyroid tumors. Do not use if you or anyone in your family has had medullary thyroid cancer (MTC) or Multiple Endocrine Neoplasia syndrome type 2 (MEN 2).",
        indicationTitle: "INDICATION",
        indicationBody: "Zepbound™ (tirzepatide) is a prescription medicine used with a reduced-calorie diet and increased physical activity to help adults with obesity or overweight with weight-related medical problems lose weight and keep it off.",
        highlightsTitle: "Highlights about Zepbound",
        highlights: [
          { question: "What is Zepbound?", answer: "Zepbound is a once-weekly self-administered injection for chronic weight management in adults.", defaultOpen: true },
          { question: "What are the results with Zepbound?", answer: "In clinical trials, adults on Zepbound achieved significant average body-weight reduction vs. placebo." },
          { question: "How do I take Zepbound?", answer: "Inject Zepbound subcutaneously once weekly, on the same day each week, at any time of day." },
        ],
        selectSafetyTitle: "Select Safety Information",
        selectSafetyBody: "Do not use Zepbound if you or anyone in your family has had medullary thyroid cancer (MTC) or Multiple Endocrine Neoplasia syndrome type 2 (MEN 2). Tell your healthcare provider if you experience a lump or swelling in your neck, hoarseness, trouble swallowing, or shortness of breath.",
        indications: ["Chronic weight management in adults with obesity (BMI ≥ 30)", "Adults with overweight (BMI ≥ 27) and at least one weight-related condition"],
        benefits: [
          { title: "Once-weekly dosing", body: "A single self-injection pen, used once per week.", icon: "calendar" },
          { title: "Clinically proven", body: "Significant average body-weight reduction in trials.", icon: "shield" },
          { title: "Pharmacist-reviewed", body: "Every order reviewed by a licensed pharmacist.", icon: "stethoscope" },
        ],
        howItWorks: "Zepbound (tirzepatide) activates two natural gut hormones (GIP and GLP-1) that regulate appetite and food intake.",
        sideEffects: ["Nausea", "Diarrhea", "Vomiting", "Constipation", "Stomach pain", "Fatigue"],
        warnings: "Boxed warning: possible thyroid C-cell tumors.",
        importantSafety: "Do not use if you or anyone in your family has had medullary thyroid cancer (MTC) or MEN 2.",
        requiresPrescription: true,
        allowSubscription: true,
        subscriptionSavingsPct: 15,
        isActive: true,
        dosages: [
          { label: "2.5 mg (starter)", strength: "2.5 mg", form: "single_dose_pen", quantity: "4 pens (1 month)", oneTimePrice: 34900, subscriptionPrice: 29900, cycleLabel: "Every 4 weeks", inStock: true, sortOrder: 1 },
          { label: "5 mg",             strength: "5 mg",   form: "single_dose_pen", quantity: "4 pens (1 month)", oneTimePrice: 54900, subscriptionPrice: 46900, cycleLabel: "Every 4 weeks", inStock: true, sortOrder: 2 },
          { label: "7.5 mg",           strength: "7.5 mg", form: "single_dose_pen", quantity: "4 pens (1 month)", oneTimePrice: 64900, subscriptionPrice: 55900, cycleLabel: "Every 4 weeks", inStock: true, sortOrder: 3 },
          { label: "10 mg",            strength: "10 mg",  form: "single_dose_pen", quantity: "4 pens (1 month)", oneTimePrice: 74900, subscriptionPrice: 63900, cycleLabel: "Every 4 weeks", inStock: true, sortOrder: 4 },
        ],
      },
      {
        slug: "tirzepatide",
        name: "Tirzepatide",
        generic: "tirzepatide",
        type: "injectable" as const,
        shortTagline: "Generic tirzepatide injection",
        description: "Tirzepatide is a once-weekly GIP and GLP-1 receptor agonist used for chronic weight management and type 2 diabetes support under pharmacist supervision.",
        heroBgColor: "#4A1620",
        accentColor: "#FCA5A5",
        heroBackgroundImage:
          "https://5.imimg.com/data5/SELLER/Default/2025/1/485101142/TZ/OY/JH/214713665/mounjaro-injection-tirzepatide-10mg-7-5-12-5-mg.jpg",
        heroImagePosition: "right",
        heroOverlayOpacity: 25,
        heroEyebrow: "For adults with type 2 diabetes or chronic weight-management needs",
        heroKicker: "",
        heroTagline: "Dual incretin action in one weekly injection*",
        heroTaglineFootnote: "*Under pharmacist supervision, with diet and exercise.",
        trademark: false,
        heroCtas: [
          { label: "See Results", href: "#results", style: "primary" },
          { label: "Pricing", href: "#coverage", style: "secondary" },
        ],
        safetySummaryTitle: "SAFETY SUMMARY — TIRZEPATIDE",
        safetySummaryBody: "Not for use in patients with a personal or family history of medullary thyroid carcinoma or MEN 2. Discuss pregnancy plans with your clinician.",
        indicationTitle: "INDICATION",
        indicationBody: "Tirzepatide supports glycemic control in adults with type 2 diabetes and chronic weight management (off-label programs) under pharmacist supervision.",
        highlightsTitle: "Highlights about Tirzepatide",
        highlights: [
          { question: "What is Tirzepatide?", answer: "Tirzepatide is a dual GIP + GLP-1 receptor agonist delivered as a once-weekly subcutaneous injection.", defaultOpen: true },
          { question: "Who should take it?", answer: "Adults seeking glycemic control in type 2 diabetes or participating in a supervised weight-management program." },
        ],
        selectSafetyTitle: "Select Safety Information",
        selectSafetyBody: "Do not use if you or anyone in your family has had medullary thyroid carcinoma or MEN 2. Report any neck lumps, hoarseness, or trouble swallowing immediately.",
        indications: ["Glycemic control in adults with type 2 diabetes", "Chronic weight management (off-label programs)"],
        benefits: [
          { title: "Dual-action peptide", body: "Targets both GIP and GLP-1 receptors.", icon: "zap" },
          { title: "Weekly injection", body: "Simple once-weekly self-administration.", icon: "calendar" },
          { title: "Flexible dosing", body: "Multiple strengths for gradual titration.", icon: "sliders" },
        ],
        howItWorks: "Enhances insulin secretion, slows gastric emptying, and reduces appetite through dual incretin receptor activation.",
        sideEffects: ["Nausea", "Diarrhea", "Decreased appetite", "Vomiting", "Dyspepsia"],
        warnings: "Boxed warning: thyroid C-cell tumors.",
        importantSafety: "Discuss pregnancy plans with your clinician before starting.",
        requiresPrescription: true,
        allowSubscription: true,
        subscriptionSavingsPct: 12,
        isActive: true,
        dosages: [
          { label: "2.5 mg", strength: "2.5 mg", form: "prefilled_pen", quantity: "4 pens", oneTimePrice: 29900, subscriptionPrice: 25900, cycleLabel: "Monthly", inStock: true, sortOrder: 1 },
          { label: "5 mg",   strength: "5 mg",   form: "prefilled_pen", quantity: "4 pens", oneTimePrice: 44900, subscriptionPrice: 38900, cycleLabel: "Monthly", inStock: true, sortOrder: 2 },
          { label: "10 mg",  strength: "10 mg",  form: "prefilled_pen", quantity: "4 pens", oneTimePrice: 64900, subscriptionPrice: 55900, cycleLabel: "Monthly", inStock: true, sortOrder: 3 },
        ],
      },
    ];

    const created: string[] = [];
    for (const s of seeds) {
      const existing = await ctx.db
        .query("products")
        .withIndex("by_slug", (q) => q.eq("slug", s.slug))
        .first();
      if (existing) continue;
      const { dosages, ...productFields } = s;
      const productId = await ctx.db.insert("products", {
        ...productFields,
        createdAt: now,
        updatedAt: now,
      });
      for (const d of dosages) {
        await ctx.db.insert("dosages", { ...d, productId });
      }
      created.push(s.slug);
    }
    return { created };
  },
});

/**
 * Re-theme existing products + pages to the reddish brand palette without
 * wiping data. Safe to run multiple times.
 * Run:  npx convex run seed:retheme
 */
export const retheme = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const RED_BG = "#4A1620";
    const RED_ACCENT = "#FCA5A5";
    const GREEN_HEX = ["#A3E635", "#84CC16", "#5EEAD4", "#7DD3FC"];
    const NAVY_HEX = ["#1E2A4A", "#131C36", "#3F4DB0", "#0F2A3A", "#2D1B3E"];

    const heroFor = (type?: string) =>
      type === "injectable"
        ? "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=2400&q=85"
        : "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=2400&q=85";

    const products = await ctx.db.query("products").collect();
    let updatedProducts = 0;
    for (const p of products) {
      const patch: Record<string, any> = {};
      if (!p.heroBgColor || NAVY_HEX.includes(p.heroBgColor)) patch.heroBgColor = RED_BG;
      if (!p.accentColor || GREEN_HEX.includes(p.accentColor)) patch.accentColor = RED_ACCENT;
      if (!p.heroBackgroundImage || p.heroBackgroundImage.trim() === "")
        patch.heroBackgroundImage = heroFor(p.type);
      if (Object.keys(patch).length > 0) {
        await ctx.db.patch(p._id, { ...patch, updatedAt: now });
        updatedProducts++;
      }
    }

    const pages = await ctx.db.query("pages").collect();
    let updatedPages = 0;
    for (const pg of pages) {
      const patch: Record<string, any> = {};
      if (!pg.heroBgColor || NAVY_HEX.includes(pg.heroBgColor)) patch.heroBgColor = RED_BG;
      if (!pg.heroAccentColor || GREEN_HEX.includes(pg.heroAccentColor))
        patch.heroAccentColor = RED_ACCENT;
      if (Object.keys(patch).length > 0) {
        await ctx.db.patch(pg._id, { ...patch, updatedAt: now });
        updatedPages++;
      }
    }

    return { updatedProducts, updatedPages };
  },
});

/**
 * Push branded hero photos onto live DB rows (products + home page) without
 * wiping data. Idempotent.
 * Run:  npx convex run seed:applyHeroImages
 */
export const applyHeroImages = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const productImages: Record<string, string> = {
      zepbound:
        "https://www.reuters.com/resizer/v2/EO4M2DPAPNJHNDMZU3OSXFLUSE.jpg?auth=4e7dda8aea89d4ccbad111b19a54166eceff45c9d4596ba7ab1eb8bc954a57d3&width=1920&quality=80",
      tirzepatide:
        "https://5.imimg.com/data5/SELLER/Default/2025/1/485101142/TZ/OY/JH/214713665/mounjaro-injection-tirzepatide-10mg-7-5-12-5-mg.jpg",
      foundayo:
        "https://cloudinary.forhims.com/image/upload/f_auto/q_auto/v1776718495/cms/hers/wl/storefront/pdps/foundayo/04-20-26/Hers-WL-Foundayo-Hero-03.jpg",
    };

    const updatedProducts: string[] = [];
    for (const [slug, url] of Object.entries(productImages)) {
      const p = await ctx.db
        .query("products")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .first();
      if (!p) continue;
      await ctx.db.patch(p._id, { heroBackgroundImage: url, updatedAt: now });
      updatedProducts.push(slug);
    }

    let homeUpdated = false;
    const home = await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", "home"))
      .first();
    if (home) {
      await ctx.db.patch(home._id, {
        heroImage: productImages.zepbound,
        heroOverlayOpacity: 45,
        updatedAt: now,
      });
      homeUpdated = true;
    }

    return { updatedProducts, homeUpdated };
  },
});

/**
 * Add or refresh the "Slim Course" image gallery section on the home page in
 * the live DB. Idempotent — replaces an existing gallery section's images,
 * or appends a new gallery section if none exists.
 * Run:  npx convex run seed:applySlimCourse
 */
export const applySlimCourse = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const home = await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", "home"))
      .first();
    if (!home) return { ok: false, reason: "no home page found" };

    const sections = (home.sections ?? []).slice();
    const gallery = {
      kind: "gallery",
      eyebrow: "Slim Course",
      title: "Real people, real progress.",
      body:
        "Our slim-course program pairs your medication with personalized coaching, light strength training, and balanced nutrition — so the weight you lose stays off.",
      images: SLIM_COURSE_IMAGES,
    };
    const existingIdx = sections.findIndex((s) => s.kind === "gallery");
    if (existingIdx >= 0) {
      sections[existingIdx] = gallery;
    } else {
      sections.push(gallery);
    }
    await ctx.db.patch(home._id, { sections, updatedAt: now });
    return { ok: true, sectionCount: sections.length };
  },
});

/**
 * Wipe all products + dosages. Use with care.
 * Run:  npx convex run seed:reset
 */
export const reset = mutation({
  args: {},
  handler: async (ctx) => {
    const prods = await ctx.db.query("products").collect();
    for (const p of prods) await ctx.db.delete(p._id);
    const dos = await ctx.db.query("dosages").collect();
    for (const d of dos) await ctx.db.delete(d._id);
    return { deletedProducts: prods.length, deletedDosages: dos.length };
  },
});

/**
 * Seed default CMS pages. Idempotent on `key`.
 * Run: npx convex run seed:pages
 */
export const pages = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const defaults = [
      {
        key: "home",
        title: "Home",
        isPublished: true,
        heroImage:
          "https://www.reuters.com/resizer/v2/EO4M2DPAPNJHNDMZU3OSXFLUSE.jpg?auth=4e7dda8aea89d4ccbad111b19a54166eceff45c9d4596ba7ab1eb8bc954a57d3&width=1920&quality=80",
        heroImagePosition: "right",
        heroOverlayOpacity: 45,
        heroBgColor: "#4A1620",
        heroAccentColor: "#FCA5A5",
        heroEyebrow: "Trusted pharmacy care, delivered.",
        heroKicker: "Introducing:",
        heroHeadline: "Medicine that meets you where you are.",
        heroSubheadline:
          "Browse Eli Lilly medications, get pharmacist-reviewed orders, and have them delivered — all in one place.",
        heroFootnote: "Prescription required for some medications. Pharmacist review available.",
        heroCtas: [
          { label: "Shop medications", href: "#catalog", style: "accent" },
          { label: "How it works", href: "#how", style: "ghost" },
        ],
        sections: [
          {
            kind: "image",
            eyebrow: "Pharmacy care online",
            title: "Clinical support with a modern, discreet experience.",
            image:
              "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=2200&q=85",
          },
          {
            kind: "features",
            eyebrow: "Why this pharmacy",
            title: "A care experience built around you.",
            items: [
              { title: "Licensed pharmacists", body: "Every order is reviewed by a licensed pharmacist before it ships.", icon: "shield" },
              { title: "Transparent pricing", body: "No hidden fees. See one-time and subscription prices up front.", icon: "sparkles" },
              { title: "Fast, discreet delivery", body: "Temperature-aware packaging and tracked shipping to your door.", icon: "truck" },
              { title: "Human support", body: "Talk to a real pharmacist about dosage, side effects, and interactions.", icon: "stethoscope" },
            ],
          },
          {
            kind: "gallery",
            eyebrow: "Slim Course",
            title: "Real people, real progress.",
            body: "Our slim-course program pairs your medication with personalized coaching, light strength training, and balanced nutrition — so the weight you lose stays off.",
            images: SLIM_COURSE_IMAGES,
          },
        ],
        metaTitle: "Pharmacy Eli Lilly — medication care delivered",
        metaDescription:
          "Order Eli Lilly medications with pharmacist review and home delivery.",
      },
      {
        key: "about",
        title: "About",
        isPublished: true,
        heroImage:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=2200&q=85",
        heroImagePosition: "right",
        heroOverlayOpacity: 55,
        heroBgColor: "#4A1620",
        heroAccentColor: "#FCA5A5",
        heroEyebrow: "About us",
        heroHeadline: "People first. Pharmacy, perfected.",
        heroSubheadline:
          "We combine clinical rigor with modern design so getting your medication feels calm, clear, and safe.",
        heroCtas: [{ label: "Browse medications", href: "/", style: "accent" }],
        sections: [
          {
            kind: "image",
            eyebrow: "Licensed care",
            title: "Real pharmacy expertise behind every order.",
            image:
              "https://images.unsplash.com/photo-1576765607924-4f7b8410a787?auto=format&fit=crop&w=2200&q=85",
          },
        ],
      },
      {
        key: "contact",
        title: "Contact",
        isPublished: true,
        heroImage:
          "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=2200&q=85",
        heroImagePosition: "center",
        heroOverlayOpacity: 58,
        heroBgColor: "#4A1620",
        heroAccentColor: "#FCA5A5",
        heroEyebrow: "Contact",
        heroHeadline: "We're here to help.",
        heroSubheadline:
          "Questions about a medication, order, or prescription? Reach out — a real person will get back to you.",
        heroCtas: [{ label: "Email support", href: "mailto:care@pharmacy.com", style: "accent" }],
        sections: [
          {
            kind: "image",
            eyebrow: "Support",
            title: "Questions, refills, order updates — we're here.",
            image:
              "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=2200&q=85",
          },
        ],
      },
    ];

    const created: string[] = [];
    for (const p of defaults) {
      const existing = await ctx.db
        .query("pages")
        .withIndex("by_key", (q) => q.eq("key", p.key))
        .unique();
      if (existing) continue;
      await ctx.db.insert("pages", { ...p, createdAt: now, updatedAt: now });
      created.push(p.key);
    }
    return { created };
  },
});
