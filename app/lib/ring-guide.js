// Ring Style Finder: a guided set of questions for shoppers who do not yet know
// what ring they want. Every option is a real choice the atelier can make
// (shape, head style, prong, shank, band setting, metal), written in both
// languages. Options that match a catalogue facet carry its filter token so the
// result can open the matching catalogue view; tokens the catalogue does not
// offer simply fall back to "all" there.

export const RING_GUIDE_TYPES = [
  {
    id: "solitaire",
    icon: "type-solitaire",
    collection: "engagement-ring",
    label: { en: "Solitaire / engagement ring", th: "แหวนเม็ดเดี่ยว / แหวนหมั้น" },
    desc: {
      en: "One centre diamond is the hero of the ring.",
      th: "มีเพชรเม็ดกลางเป็นจุดเด่นของแหวน"
    }
  },
  {
    id: "band",
    icon: "type-band",
    collection: "wedding-bands",
    label: { en: "Diamond band / eternity", th: "แหวนแถว" },
    desc: {
      en: "A row of diamonds along the band, worn alone or stacked.",
      th: "เพชรเรียงเป็นแถวบนตัวเรือน ใส่เดี่ยวหรือใส่ซ้อนก็สวย"
    }
  },
  {
    id: "set",
    icon: "type-set",
    collection: "wedding-set",
    label: { en: "Bridal set", th: "เซ็ตแหวนคู่ (แหวนหมั้น + แหวนแถว)" },
    desc: {
      en: "An engagement ring and a matching band designed to sit together.",
      th: "แหวนหมั้นกับแหวนแถวที่ออกแบบให้ใส่คู่กันพอดี"
    }
  }
];

const SHAPES = [
  { id: "round", icon: "shape-round", filter: "shape:round", label: { en: "Round", th: "ทรงกลม (Round)" }, desc: { en: "The most sparkle and the most timeless.", th: "ประกายไฟมากที่สุด คลาสสิกไม่ตกยุค" } },
  { id: "oval", icon: "shape-oval", filter: "shape:oval", label: { en: "Oval", th: "ทรงไข่ (Oval)" }, desc: { en: "Looks larger than its carat and lengthens the finger.", th: "ดูเม็ดใหญ่กว่ากะรัตจริง ช่วยให้นิ้วดูเรียว" } },
  { id: "pear", icon: "shape-pear", filter: "shape:pear", label: { en: "Pear", th: "ทรงหยดน้ำ (Pear)" }, desc: { en: "Soft and romantic, with one elegant point.", th: "หวาน ละมุน มีปลายแหลมด้านเดียว" } },
  { id: "emerald", icon: "shape-emerald", filter: "shape:emerald", label: { en: "Emerald", th: "ทรงสี่เหลี่ยมผืนผ้า (Emerald)" }, desc: { en: "Long step facets with a clean, quiet glamour.", th: "เหลี่ยมขั้นบันได หรูแบบเรียบนิ่ง" } },
  { id: "princess", icon: "shape-princess", filter: "shape:princess", label: { en: "Princess", th: "ทรงสี่เหลี่ยมจัตุรัส (Princess)" }, desc: { en: "Modern and crisp, with bright sparkle.", th: "ทันสมัย คมชัด ประกายสดใส" } },
  { id: "cushion", icon: "shape-cushion", filter: "shape:cushion", label: { en: "Cushion", th: "ทรงหมอน (Cushion)" }, desc: { en: "Rounded corners and a soft, vintage glow.", th: "มุมมน ให้ฟีลวินเทจนุ่มนวล" } },
  { id: "marquise", icon: "shape-marquise", filter: "shape:marquise", label: { en: "Marquise", th: "ทรงมาร์คีส์ (Marquise)" }, desc: { en: "Long and dramatic, with two points.", th: "ยาวเรียว โดดเด่น ปลายแหลมสองด้าน" } },
  { id: "heart", icon: "shape-heart", filter: "shape:heart", label: { en: "Heart", th: "ทรงหัวใจ (Heart)" }, desc: { en: "A personal, romantic statement.", th: "สื่อความหมายความรักชัดเจน" } }
];

const UNSURE = {
  id: "unsure",
  icon: "unsure",
  label: { en: "Not sure yet", th: "ยังไม่แน่ใจ ให้ช่างแนะนำ" },
  desc: { en: "Our atelier will suggest what suits you.", th: "ให้ทีมช่าง Maris ช่วยแนะนำแบบที่เหมาะกับคุณ" }
};

const STEPS = {
  shape: {
    id: "shape",
    title: { en: "Which diamond shape do you like?", th: "ชอบเพชรทรงไหน" },
    hint: { en: "Shape sets the whole character of the ring.", th: "ทรงเพชรกำหนดบุคลิกของแหวนทั้งวง" },
    options: [...SHAPES, UNSURE]
  },
  bandShape: {
    id: "shape",
    title: { en: "Which diamond shape would you like along the band?", th: "เพชรในแถวเป็นทรงไหน" },
    hint: { en: "Round is the most common; fancy shapes make the band stand out.", th: "ทรงกลมนิยมที่สุด ทรงแฟนซีทำให้แถวดูโดดเด่นขึ้น" },
    options: [...SHAPES.filter((shape) => ["round", "oval", "emerald", "princess", "marquise", "pear"].includes(shape.id)), UNSURE]
  },
  style: {
    id: "style",
    title: { en: "Which setting style do you prefer?", th: "ชอบหัวแหวนสไตล์ไหน" },
    hint: { en: "The head is everything around the centre diamond.", th: "หัวแหวน = ส่วนที่ล้อมรอบเพชรเม็ดกลาง" },
    options: [
      { id: "solitaire", icon: "style-solitaire", filter: "style:solitaire", label: { en: "Classic solitaire", th: "เม็ดเดี่ยวคลาสสิก" }, desc: { en: "Just the centre diamond. Clean and timeless.", th: "มีแค่เพชรเม็ดกลาง เรียบหรูไม่ตกยุค" } },
      { id: "halo", icon: "style-halo", filter: "style:halo", label: { en: "Halo", th: "ล้อมเพชร (Halo)" }, desc: { en: "A ring of small diamonds makes the centre look bigger.", th: "มีเพชรเม็ดเล็กล้อมรอบ ทำให้เม็ดกลางดูใหญ่ขึ้น" } },
      { id: "hidden-halo", icon: "style-hidden-halo", filter: "style:halo", label: { en: "Hidden halo", th: "ล้อมเพชรซ่อนใต้หัว (Hidden halo)" }, desc: { en: "Looks like a solitaire from above, sparkles from the side.", th: "มองด้านบนเหมือนเม็ดเดี่ยว มองด้านข้างมีประกายซ่อนอยู่" } },
      { id: "three-stone", icon: "style-three-stone", filter: "style:three-stone", label: { en: "Three stone", th: "สามเม็ด (Three stone)" }, desc: { en: "Past, present and future side by side.", th: "สามเม็ดเรียงกัน แทนอดีต ปัจจุบัน อนาคต" } },
      { id: "cluster", icon: "style-cluster", filter: "style:cluster", label: { en: "Cluster", th: "เพชรรวมกลุ่ม (Cluster)" }, desc: { en: "Several stones gathered into one larger look.", th: "รวมเพชรหลายเม็ดให้ดูเป็นเม็ดใหญ่ ประหยัดงบกว่า" } },
      UNSURE
    ]
  },
  prong: {
    id: "prong",
    title: { en: "Which prong style do you prefer?", th: "ชอบเตยแบบไหน" },
    hint: { en: "Prongs decide how secure the stone is and how much of it shows.", th: "เตยคือขาที่จับเพชร มีผลทั้งความแน่นและการโชว์เนื้อเพชร" },
    options: [
      { id: "four-round", icon: "prong-four", label: { en: "4 round prongs", th: "4 เตยกลม" }, desc: { en: "Shows the most diamond; the classic choice.", th: "เห็นเนื้อเพชรมากที่สุด แบบคลาสสิกยอดนิยม" } },
      { id: "six-round", icon: "prong-six", label: { en: "6 prongs", th: "6 เตย" }, desc: { en: "Extra security and a rounder outline.", th: "จับเพชรแน่นขึ้น เม็ดดูกลมสวย" } },
      { id: "claw", icon: "prong-claw", label: { en: "Claw / eagle prongs", th: "เตยเล็บเหยี่ยว (Claw)" }, desc: { en: "Fine pointed tips that cover very little of the stone.", th: "ปลายเตยเรียวแหลม บังเพชรน้อย ดูพลิ้ว" } },
      { id: "double", icon: "prong-double", label: { en: "Double prongs", th: "เตยคู่" }, desc: { en: "Pairs of prongs: detailed and very secure.", th: "เตยจับเป็นคู่ ดูมีรายละเอียดและแน่นหนา" } },
      // Only offered for a marquise centre stone.
      { id: "v-prong", icon: "prong-v", when: (answers) => answers.shape === "marquise", label: { en: "V prongs", th: "เตยตัว V" }, desc: { en: "Cups both points of the marquise so they cannot chip.", th: "หุ้มปลายแหลมทั้งสองด้านของทรงมาร์คีส์ กันบิ่น" } },
      { id: "bezel", icon: "prong-bezel", label: { en: "Bezel (no prongs)", th: "ฝังหุ้ม (ไม่มีเตย)" }, desc: { en: "Metal wraps the edge: smooth, modern, snag-free.", th: "ขอบโลหะหุ้มรอบเม็ด เรียบ ทันสมัย ไม่เกี่ยวผ้า" } },
      UNSURE
    ]
  },
  shank: {
    id: "shank",
    title: { en: "Side diamonds on the shoulders?", th: "บ่าแหวน: มีเพชรข้างไหม" },
    hint: { en: "The shoulders are where the band meets the head.", th: "บ่าคือส่วนตัวเรือนที่ต่อขึ้นไปหาหัวแหวน จะเรียบหรือฝังเพชรข้างก็ได้" },
    options: [
      { id: "plain", icon: "shank-plain", label: { en: "Plain polished", th: "เรือนเกลี้ยง" }, desc: { en: "Lets the centre diamond do all the talking.", th: "ให้เพชรเม็ดกลางเด่นที่สุด" } },
      { id: "pave", icon: "shank-pave", filter: "style:pave", label: { en: "Pavé shoulders", th: "บ่าฝังเพชรไข่ปลา (Pavé)" }, desc: { en: "Tiny diamonds along the band for extra sparkle.", th: "ฝังเพชรเม็ดเล็กบนบ่า เพิ่มประกายรอบวง" } },
      { id: "split", icon: "shank-split", label: { en: "Split shank", th: "บ่าแยก (Split shank)" }, desc: { en: "The band splits near the head for a bolder look.", th: "บ่าแยกเป็นสองเส้นก่อนถึงหัว ดูหรูและแข็งแรง" } },
      { id: "twist", icon: "shank-twist", label: { en: "Twist", th: "บ่าเกลียว (Twist)" }, desc: { en: "Two strands twist together, romantic and playful.", th: "บ่าบิดเกลียวสองเส้น หวานและมีลูกเล่น" } },
      { id: "knife-edge", icon: "shank-knife", label: { en: "Knife edge", th: "บ่าสันคม (Knife edge)" }, desc: { en: "A fine ridge on top makes the band look slimmer.", th: "สันด้านบนคม ทำให้วงดูบางเฉียบ" } },
      UNSURE
    ]
  },
  setting: {
    id: "setting",
    title: { en: "How should the band's diamonds be set?", th: "แหวนแถวชอบแนวฝังแบบไหน" },
    hint: { en: "The setting changes the sparkle, the feel and the upkeep.", th: "แนวฝังมีผลกับประกาย ความรู้สึกเวลาใส่ และการดูแล" },
    options: [
      { id: "shared-prong", icon: "set-prong", label: { en: "Shared prong", th: "ฝังหนามเตย" }, desc: { en: "Thin prongs between stones: maximum sparkle.", th: "เตยเล็กคั่นระหว่างเม็ด เห็นเนื้อเพชรเต็มที่ ประกายสูงสุด" } },
      { id: "channel", icon: "set-channel", label: { en: "Channel", th: "ฝังราง" }, desc: { en: "Stones sit in a metal channel: smooth and secure.", th: "เพชรเรียงในร่องโลหะ ผิวเรียบ ไม่เกี่ยวผ้า เหมาะใส่ทุกวัน" } },
      { id: "pave", icon: "set-pave", filter: "style:pave", label: { en: "Pavé / micro pavé", th: "ฝังไข่ปลา (Pavé)" }, desc: { en: "Many tiny diamonds held by small beads of metal.", th: "เพชรเม็ดเล็กจำนวนมาก จับด้วยไข่ปลาเล็กๆ ระยิบระยับทั้งวง" } },
      { id: "bar", icon: "set-bar", label: { en: "Bar", th: "ฝังคั่นบาร์" }, desc: { en: "Metal bars between stones for a clean, graphic line.", th: "มีบาร์โลหะคั่นระหว่างเม็ด ดูเป็นระเบียบ ทันสมัย" } },
      { id: "bezel", icon: "set-bezel", label: { en: "Bezel", th: "ฝังหุ้มทีละเม็ด" }, desc: { en: "Each stone wrapped in metal: minimal and smooth.", th: "หุ้มขอบทีละเม็ด มินิมอล ผิวเรียบลื่น" } },
      { id: "plain", icon: "set-plain", label: { en: "Plain band (no diamonds)", th: "แหวนเกลี้ยง ไม่ฝังเพชร" }, desc: { en: "Pure polished or textured metal.", th: "ตัวเรือนเรียบหรือทำผิวลาย ไม่มีเพชร" } },
      UNSURE
    ]
  },
  coverage: {
    id: "coverage",
    title: { en: "How far around the band?", th: "ฝังเพชรยาวแค่ไหน" },
    hint: { en: "More coverage means more sparkle, but less room to resize.", th: "ยิ่งฝังยาว ยิ่งระยิบ แต่ขยายไซซ์ได้ยากขึ้น" },
    options: [
      { id: "half", icon: "cover-half", label: { en: "Half eternity", th: "ครึ่งวง" }, desc: { en: "Diamonds across the top; comfortable and resizable.", th: "เพชรเฉพาะด้านบน ใส่สบาย ขยายไซซ์ได้" } },
      { id: "three-quarter", icon: "cover-three-quarter", label: { en: "Three-quarter", th: "สามในสี่วง" }, desc: { en: "Sparkle from every angle you look at.", th: "เห็นประกายเกือบทุกมุม แต่ยังเหลือพื้นที่ปรับไซซ์" } },
      { id: "full", icon: "cover-full", filter: "style:eternity", label: { en: "Full eternity", th: "เต็มวง (Eternity)" }, desc: { en: "Diamonds all the way round; size must be exact.", th: "เพชรรอบวง หรูที่สุด แต่ต้องวัดไซซ์ให้แม่น เพราะขยายภายหลังไม่ได้" } },
      UNSURE
    ]
  },
  metal: {
    id: "metal",
    title: { en: "Which metal colour?", th: "ชอบสีตัวเรือนแบบไหน" },
    hint: { en: "Choose what you already wear most, or what suits your skin tone.", th: "เลือกตามเครื่องประดับที่ใส่บ่อย หรือสีที่เข้ากับโทนผิว" },
    options: [
      { id: "white-gold", icon: "metal-white", filter: "metal:white-gold", label: { en: "White gold", th: "ทองคำขาว" }, desc: { en: "Bright and icy; makes diamonds look whiter.", th: "สว่าง เย็นตา ทำให้เพชรดูขาวขึ้น" } },
      { id: "yellow-gold", icon: "metal-yellow", filter: "metal:yellow-gold", label: { en: "Yellow gold", th: "ทองเหลือง (Yellow gold)" }, desc: { en: "Warm and classic, lovely on warm skin tones.", th: "อบอุ่น คลาสสิก เข้ากับผิวโทนอุ่น" } },
      { id: "rose-gold", icon: "metal-rose", filter: "metal:rose-gold", label: { en: "Rose gold", th: "พิงค์โกลด์ (Rose gold)" }, desc: { en: "Soft pink, romantic and flattering.", th: "ชมพูอ่อน หวาน ละมุน" } },
      { id: "platinum", icon: "metal-platinum", filter: "metal:platinum", label: { en: "Platinum", th: "แพลทินัม" }, desc: { en: "Naturally white and very durable.", th: "สีขาวธรรมชาติ แข็งแรง ทนทานมาก" } },
      UNSURE
    ]
  }
};

export function getRingGuideAttributeOptions(key) {
  return (STEPS[key]?.options || []).filter(({ id }) => id !== "unsure");
}

const isPlainBand = (answers) => answers.setting === "plain";

// Each ring type asks only the questions that matter for it. `when` skips a
// step that the earlier answers made irrelevant (a plain band has no stones).
const FLOWS = {
  solitaire: [STEPS.shape, STEPS.style, STEPS.prong, STEPS.shank, STEPS.metal],
  band: [
    STEPS.setting,
    { ...STEPS.bandShape, when: (answers) => !isPlainBand(answers) },
    { ...STEPS.coverage, when: (answers) => !isPlainBand(answers) },
    STEPS.metal
  ],
  set: [STEPS.shape, STEPS.style, STEPS.prong, STEPS.setting, STEPS.metal]
};

export const RING_GUIDE_TYPE_STEP = {
  id: "type",
  title: { en: "What kind of ring are you dreaming of?", th: "อยากได้แหวนแบบไหน" },
  hint: { en: "Start here. You can change any answer later.", th: "เริ่มจากตรงนี้ เปลี่ยนคำตอบทีหลังได้ทุกข้อ" },
  options: RING_GUIDE_TYPES
};

// Steps and options can depend on earlier answers through `when`.
export function getRingGuideSteps(answers = {}) {
  const flow = FLOWS[answers.type] || [];
  return [RING_GUIDE_TYPE_STEP, ...flow.filter((step) => !step.when || step.when(answers))]
    .map((step) => (step.options.some((option) => option.when)
      ? { ...step, options: step.options.filter((option) => !option.when || option.when(answers)) }
      : step));
}

// Drop answers whose option is no longer offered, e.g. V prongs after the
// shape changes away from marquise, so that step is asked again.
export function pruneRingGuideAnswers(answers = {}) {
  const valid = { type: answers.type };
  for (const step of getRingGuideSteps(answers)) {
    if (step.id !== "type" && findRingGuideOption(step, answers[step.id])) valid[step.id] = answers[step.id];
  }
  return valid;
}

export function findRingGuideOption(step, optionId) {
  return step?.options.find((option) => option.id === optionId) || null;
}

// The catalogue view that best matches the answers: the type's collection,
// narrowed by the most defining answer the catalogue can filter on.
export function getRingGuideCatalogueLink(answers = {}) {
  const type = RING_GUIDE_TYPES.find((item) => item.id === answers.type);
  const collection = type?.collection || "engagement-ring";
  const steps = getRingGuideSteps(answers);
  const priority = ["shape", "style", "setting", "coverage", "metal", "shank"];

  for (const stepId of priority) {
    const step = steps.find((item) => item.id === stepId);
    const option = findRingGuideOption(step, answers[stepId]);

    if (option?.filter) {
      return `/category/${collection}?filter=${encodeURIComponent(option.filter)}`;
    }
  }

  return `/category/${collection}`;
}

// Which finder ring type a catalogue piece is. "rings" mixes both, so a piece
// there counts as a solitaire when it has a centre-stone style or prong.
function getProductRingType(collection, tags) {
  if (collection === "engagement-ring") return "solitaire";
  if (collection === "wedding-set") return "set";
  if (collection === "wedding-bands" || collection === "mens-wedding-bands") return "band";
  if (collection === "rings") return tags.style || tags.prong || tags.centerShape || tags.outlineShape ? "solitaire" : "band";
  return null;
}

// How much each matching answer counts. Shape and head style shape the look
// most; the band setting is the defining choice for a wedding band.
const MATCH_WEIGHTS = { shape: 4, style: 3, setting: 3, prong: 2, shank: 2, coverage: 1, metal: 2 };

export function hasRingGuideProductAttributes(product, tags = product.styleFinder) {
  return Boolean(tags && getProductRingType(product.collection, tags) &&
    [tags.centerShape, tags.outlineShape, tags.bandShape, tags.shape, tags.style,
      tags.prong, tags.shank, tags.setting, tags.coverage, tags.metals?.length].some(Boolean));
}

// The catalogue pieces closest to the answers: same ring type, ranked by the
// weighted answers they share. Ties keep the catalogue's own order (newest
// first). Unanswered and "unsure" steps add nothing, so with no preferences
// the newest pieces of that type come back.
export function rankRingGuideProducts(products = [], tagsBySlug = {}, answers = {}, limit = 4) {
  const ranked = [];

  products.forEach((product, index) => {
    const tags = product.styleFinder ?? tagsBySlug[product.slug];
    if (!hasRingGuideProductAttributes(product, tags) || getProductRingType(product.collection, tags) !== answers.type) return;

    let score = 0;
    const shape = answers.type === "band" ? tags.bandShape : tags.outlineShape || tags.centerShape;
    for (const [key, weight] of Object.entries(MATCH_WEIGHTS)) {
      const answer = answers[key];
      if (!answer || answer === "unsure") continue;
      // A wedding set's band is tagged by its shoulders, so a pavé or plain
      // band answer still recognises the set's own band.
      const value = key === "shape" ? shape || tags.shape
        : key === "setting" && !tags.setting ? tags.shank : tags[key];
      const matches = key === "metal" ? tags.metals?.includes(answer) : value === answer;
      if (matches) score += weight;
    }

    ranked.push({ product, score, index });
  });

  return ranked
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, limit)
    .map((item) => item.product);
}

// Plain-text summary for the contact form and LINE, in the shopper's language
// with the English term alongside so the atelier reads it either way.
export function buildRingGuideSummary(answers = {}, locale = "en") {
  const lang = locale === "th" ? "th" : "en";
  const heading = lang === "th" ? "แบบแหวนที่สนใจ (จาก Ring Style Finder):" : "My ring preferences (from the Ring Style Finder):";
  const lines = getRingGuideSteps(answers)
    .map((step) => {
      const option = findRingGuideOption(step, answers[step.id]);
      if (!option) return null;
      const label = lang === "th" && option.label.th !== option.label.en
        ? `${option.label.th} / ${option.label.en}`
        : option.label.en;
      return `- ${RING_GUIDE_STEP_NAMES[step.id][lang]}: ${label}`;
    })
    .filter(Boolean);

  return [heading, ...lines].join("\n");
}

export const RING_GUIDE_STEP_NAMES = {
  type: { en: "Ring type", th: "ประเภทแหวน" },
  shape: { en: "Diamond shape", th: "ทรงเพชร" },
  style: { en: "Head style", th: "หัวแหวน" },
  prong: { en: "Prongs", th: "เตย" },
  shank: { en: "Shoulders", th: "บ่าแหวน / เพชรข้าง" },
  setting: { en: "Band setting", th: "แนวฝังแหวนแถว" },
  coverage: { en: "Coverage", th: "ความยาวการฝัง" },
  metal: { en: "Metal", th: "สีตัวเรือน" }
};

export const RING_GUIDE_TEXT = {
  en: {
    metaTitle: "Ring Style Finder | Maris Jewelry",
    metaDescription: "Not sure what ring you want? Choose a ring type, diamond shape, head style, prongs and setting step by step, then send your ideas to the Maris atelier.",
    eyebrow: "Ring Style Finder",
    title: "Find the ring that feels like you",
    lead: "Not sure where to start? Answer a few visual questions about shape, prongs and setting. We will use your answers to create a brief so our atelier can suggest a design and estimate the price.",
    stepOf: "Step {current} of {total}",
    back: "Back",
    next: "Next",
    restart: "Start again",
    change: "Change",
    resultEyebrow: "Your ring brief",
    resultTitle: "Here is the ring you described",
    resultLead: "Send this brief to our atelier for a design suggestion and price, or browse pieces that already match.",
    browse: "See matching pieces",
    send: "Send to the atelier",
    line: "Chat on LINE",
    copy: "Copy my brief",
    copied: "Copied. Paste it into the chat.",
    copyFailed: "Could not copy. Please select the text above.",
    note: "Every answer is a starting point. Final details, stone sizes and prices are confirmed by the Maris atelier.",
    progress: "Progress",
    bannerTitle: "Not sure which style is you?",
    bannerText: "Pick a diamond shape, prongs and setting step by step, and our atelier will help design it.",
    bannerCta: "Help me choose",
    matchesTitle: "Closest pieces in our collection",
    matchesLead: "Chosen from your answers. Any of them can be adjusted to your brief."
  },
  th: {
    metaTitle: "ช่วยเลือกแบบแหวน | Maris Jewelry",
    metaDescription: "ยังไม่รู้ว่าจะทำแหวนแบบไหน? เลือกประเภทแหวน ทรงเพชร หัวแหวน เตย และแนวฝังทีละขั้น แล้วส่งให้ทีมช่าง Maris ประเมินแบบและราคา",
    eyebrow: "ช่วยเลือกแบบแหวน",
    title: "ค้นหาแหวนที่ใช่สำหรับคุณ",
    lead: "ยังไม่รู้จะเริ่มตรงไหน? เลือกคำตอบจากภาพประกอบ ทั้งทรงเพชร เตย และแนวฝัง แล้วเราจะสรุปเป็นบรีฟให้ทีมช่างช่วยออกแบบและประเมินราคา",
    stepOf: "ขั้นที่ {current} จาก {total}",
    back: "ย้อนกลับ",
    next: "ถัดไป",
    restart: "เริ่มใหม่",
    change: "แก้ไข",
    resultEyebrow: "บรีฟแหวนของคุณ",
    resultTitle: "นี่คือแหวนในแบบของคุณ",
    resultLead: "ส่งบรีฟนี้ให้ทีมช่าง Maris เพื่อรับคำแนะนำแบบและราคา หรือดูแหวนที่มีอยู่แล้วซึ่งใกล้เคียงกัน",
    browse: "ดูแหวนที่ใกล้เคียง",
    send: "ส่งให้ทีมช่างประเมิน",
    line: "คุยทาง LINE",
    copy: "คัดลอกบรีฟ",
    copied: "คัดลอกแล้ว นำไปวางในแชทได้เลย",
    copyFailed: "คัดลอกไม่สำเร็จ กรุณาเลือกข้อความด้านบนเอง",
    note: "ทุกคำตอบเป็นจุดเริ่มต้น รายละเอียดสุดท้าย ขนาดเพชร และราคา ทีมช่าง Maris จะยืนยันให้อีกครั้ง",
    progress: "ความคืบหน้า",
    bannerTitle: "ยังไม่แน่ใจว่าชอบแบบไหน?",
    bannerText: "เลือกทรงเพชร เตย และแนวฝังทีละขั้นแบบดูภาพ แล้วให้ทีมช่าง Maris ช่วยออกแบบให้",
    bannerCta: "ให้เราช่วยเลือก",
    matchesTitle: "แบบที่ใกล้เคียงในร้าน",
    matchesLead: "เลือกจากคำตอบของคุณ ทุกแบบปรับรายละเอียดตามบรีฟได้"
  }
};
