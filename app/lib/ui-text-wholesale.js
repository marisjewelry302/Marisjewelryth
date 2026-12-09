// Wholesale portal copy (English and Thai). Kept out of ui-text-shop.js so the
// retail storefront bundle does not carry B2B strings.

export const wholesaleEn = {
  eyebrow: "Maris Wholesale",
  title: "Wholesale portal",
  lead: "Our Bangkok atelier crafts fine jewelry with genuine gold, diamonds, and gemstones for retailers, brands, and boutiques.",
  inquiry: {
    title: "Start with an inquiry",
    text: "Tell us about your store or brand, the pieces you need, your estimated quantities, and your timeline. The atelier will reply with terms and next steps.",
    action: "Send an inquiry",
    emailLabel: "Or email us directly",
    email: "marisjewelryth@gmail.com",
    channelsLabel: "Prefer to chat? Message us on",
    portalNote: "Already have an approved wholesale account?",
    signIn: "Sign in"
  },
  about: {
    title: "How wholesale works",
    audience: "Maris wholesale is for jewelry stores and boutiques, online sellers, private-label brands, distributors, and corporate gifting buyers who want fine jewelry made in our Bangkok atelier.",
    steps: [
      { title: "1. Send an inquiry", text: "Tell us whether you need pieces for wholesale, retail, a private label, an event, or a specific collection. Include the product categories, estimated quantities, and timeline." },
      { title: "2. The atelier replies", text: "We narrow down product type, material, finish, and quantity, and share terms and next steps before anything is ordered." },
      { title: "3. Apply for a wholesale account", text: "Sign in with your Maris account (or create one) and apply on this page. The atelier reviews every application and sets your wholesale terms." },
      { title: "4. Order online", text: "Approved partners can view wholesale prices and minimum quantities and submit purchase orders here. Wholesale pieces are made to order." }
    ]
  },
  highlights: {
    title: "What we supply wholesale",
    items: [
      { title: "Fine jewelry", text: "Rings, wedding bands, earrings, necklaces, and bracelets, designed with care for selective retail and boutique collections." },
      { title: "Real gold", text: "Pieces in genuine gold. Tell us the karat and tone you need and we will confirm what we can make for you." },
      { title: "Genuine diamonds", text: "Genuine diamond jewelry, from classic solitaires to delicate accents. Tell us your preferred diamond size and quality so we can prepare a quote." },
      { title: "Genuine gemstones", text: "Genuine gemstones in the colors your customers love. Share your preferred stones and budget and we will advise on options." }
    ]
  },
  loading: "Loading your wholesale account…",
  unavailable: "The wholesale portal is not available right now. Please try again later or contact the atelier.",
  signedOut: {
    title: "Step 3: sign in to apply",
    text: "Once the atelier has replied to your inquiry, sign in or create a Maris account to apply for a wholesale account. It is linked to your Maris account.",
    action: "Sign in or create an account"
  },
  form: {
    title: "Apply for a wholesale account",
    intro: "Tell us about your business. The atelier reviews every application and sets your wholesale terms before prices are shown.",
    companyName: "Company / store name",
    businessType: "Business type",
    taxId: "Tax ID (optional)",
    businessAddress: "Business address",
    country: "Country",
    website: "Website or social page (optional)",
    contactName: "Contact person",
    contactPhone: "Phone",
    lineId: "LINE ID (optional)",
    expectedMonthlyVolume: "Expected order volume (optional)",
    expectedMonthlyVolumeHint: "For example: 20–50 pieces per month",
    interestedCategories: "Categories you are interested in",
    applicantNote: "Anything else we should know (optional)",
    submit: "Submit application",
    resubmit: "Update application",
    submitting: "Sending…",
    cancelEdit: "Cancel",
    invalid: "Please check the highlighted fields.",
    saved: "Application sent. The atelier will review it shortly."
  },
  businessTypes: {
    retailer: "Jewelry store / retailer",
    online_store: "Online store",
    private_label: "Private label / own brand",
    distributor: "Distributor",
    corporate_gifting: "Corporate gifting",
    other: "Other"
  },
  categories: {
    "fine-jewelry": "Fine jewelry",
    "real-gold": "Real gold",
    "real-diamond": "Genuine diamonds",
    "real-gemstone": "Genuine gemstones"
  },
  status: {
    pending: { title: "Application under review", text: "Thank you, {company}. The atelier is reviewing your application and will contact you to confirm your wholesale terms." },
    rejected: { title: "Application not approved", text: "We could not approve this application as submitted. You can update the details and send it again, or contact the atelier." },
    suspended: { title: "Account on hold", text: "Your wholesale account is currently on hold. Please contact the atelier to continue ordering." },
    edit: "Edit application",
    contact: "Contact the atelier"
  },
  terms: {
    discount: "Account discount",
    paymentTerms: "Payment terms",
    company: "Account"
  },
  paymentTerms: {
    prepaid: "Full payment before production",
    deposit_50: "50% deposit, balance before shipping",
    net_15: "Net 15 days",
    net_30: "Net 30 days"
  },
  tabs: {
    catalogue: "Catalogue",
    cart: "Purchase order",
    orders: "My orders",
    label: "Wholesale sections"
  },
  catalogue: {
    search: "Search by name or code",
    category: "Category",
    allCategories: "All categories",
    empty: "No wholesale pieces are listed yet. The atelier can still quote any piece — send a note with your purchase order.",
    noMatch: "No pieces match this search.",
    moq: "Minimum {qty} pcs",
    casePack: "In multiples of {qty}",
    leadTime: "Lead time ~{days} days",
    priceBreaks: "Price per piece",
    fromQty: "{qty}+ pcs",
    basePrice: "Any quantity",
    priceOnRequest: "Price on request",
    quantity: "Quantity",
    add: "Add to PO",
    update: "Update PO",
    added: "Added to purchase order.",
    inCart: "{qty} in PO",
    discountNote: "Prices include your {discount}% account discount."
  },
  cart: {
    empty: "Your purchase order is empty. Add pieces from the catalogue.",
    item: "Piece",
    unitPrice: "Unit price",
    lineTotal: "Line total",
    remove: "Remove",
    unavailable: "No longer offered — remove this line.",
    errors: {
      invalid_quantity: "Enter a valid quantity.",
      below_moq: "Minimum is {qty} pcs.",
      case_pack: "Order in multiples of {qty}."
    },
    shippingAddress: "Ship to",
    customerReference: "Your PO number (optional)",
    requestedShipDate: "Requested ship date (optional)",
    customerNote: "Note to the atelier (optional)",
    pieces: "Pieces",
    subtotal: "Estimated subtotal",
    unpricedNote: "{count} line(s) are price on request; the atelier will quote them.",
    finalNote: "Submitting sends a purchase order for review. Nothing is charged online: the atelier confirms prices, shipping, and timing before production.",
    submit: "Submit purchase order",
    submitting: "Submitting…",
    fixErrors: "Fix the highlighted lines before submitting.",
    submitted: "Purchase order {number} sent. You can follow it under My orders."
  },
  orders: {
    empty: "No purchase orders yet.",
    number: "Order",
    submitted: "Submitted",
    status: "Status",
    total: "Total",
    view: "View",
    hide: "Hide",
    customerReference: "Your PO",
    shipTo: "Ship to",
    requestedShipDate: "Requested ship date",
    quoteValidUntil: "Quote valid until",
    tracking: "Tracking number",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    totalLabel: "Total",
    pendingPrice: "To be quoted",
    history: "Timeline",
    accept: "Accept quote",
    cancel: "Cancel order",
    confirmCancel: "Cancel this purchase order?",
    acceptNote: "Accepting confirms this order at the quoted total. The atelier will contact you about payment.",
    actor: { customer: "You", atelier: "Maris atelier" }
  },
  orderStatus: {
    submitted: "Submitted",
    quoted: "Quote ready",
    confirmed: "Confirmed",
    in_production: "In production",
    ready: "Ready to ship",
    shipped: "Shipped",
    completed: "Completed",
    cancelled: "Cancelled"
  },
  currency: "THB",
  genericError: "Something went wrong. Please try again."
};

export const wholesaleTh = {
  eyebrow: "Maris Wholesale",
  title: "พอร์ทัลขายส่ง",
  lead: "เราผลิตเครื่องประดับทองแท้ เพชรแท้ และพลอยแท้อย่างประณีตในเวิร์กช็อปของเราที่กรุงเทพฯ สำหรับร้านเครื่องประดับ แบรนด์ และร้านบูติก",
  inquiry: {
    title: "เริ่มต้นด้วยการส่งคำสอบถาม",
    text: "บอกเราเกี่ยวกับร้านหรือแบรนด์ของคุณ และชิ้นงานที่ต้องการ พร้อมจำนวนและระยะเวลาที่คาดไว้ ทีมงานจะตอบกลับพร้อมเงื่อนไขและขั้นตอนถัดไป",
    action: "ส่งคำสอบถาม",
    emailLabel: "หรืออีเมลถึงเราโดยตรง",
    email: "marisjewelryth@gmail.com",
    channelsLabel: "สะดวกคุยแชต? ทักเราได้ที่",
    portalNote: "มีบัญชีขายส่งที่ได้รับอนุมัติแล้ว?",
    signIn: "เข้าสู่ระบบ"
  },
  about: {
    title: "การขายส่งทำงานอย่างไร",
    audience: "การขายส่งของ Maris เหมาะกับร้านเครื่องประดับและบูติก ผู้ขายออนไลน์ แบรนด์ private label ตัวแทนจำหน่าย และผู้ซื้อของพรีเมียมองค์กร ที่ต้องการเครื่องประดับ Fine Jewelry ผลิตจากอะเทลิเยร์ของเราในกรุงเทพฯ",
    steps: [
      { title: "1. ส่งคำสอบถาม", text: "บอกเราว่าคุณวางแผนขายส่ง ขายปลีก private label ชิ้นงานสำหรับอีเวนต์ หรือคอลเลกชันเฉพาะ พร้อมหมวดสินค้า จำนวน และระยะเวลาที่คาดไว้" },
      { title: "2. ทีมงานตอบกลับ", text: "เราช่วยจำกัดประเภทสินค้า วัสดุ การตกแต่งผิว และจำนวน พร้อมแจ้งเงื่อนไขและขั้นตอนถัดไปก่อนมีการสั่งซื้อ" },
      { title: "3. สมัครบัญชีขายส่ง", text: "เข้าสู่ระบบด้วยบัญชี Maris (หรือสร้างบัญชีใหม่) แล้วสมัครที่หน้านี้ ทีมงานจะตรวจสอบใบสมัครทุกใบและกำหนดเงื่อนไขขายส่งให้" },
      { title: "4. สั่งซื้อออนไลน์", text: "คู่ค้าที่ได้รับอนุมัติดูราคาส่งและจำนวนขั้นต่ำ และส่งใบสั่งซื้อได้ที่นี่ ชิ้นงานขายส่งผลิตตามคำสั่ง" }
    ]
  },
  highlights: {
    title: "สินค้าที่เรารับจำหน่ายขายส่ง",
    items: [
      { title: "Fine Jewelry", text: "แหวน แหวนแถว ต่างหู สร้อยคอ และสร้อยข้อมือ ออกแบบอย่างพิถีพิถันสำหรับร้านค้าและคอลเลกชันบูติก" },
      { title: "ทองแท้", text: "ชิ้นงานทองแท้ บอกเราถึงเปอร์เซ็นต์ทองและโทนสีที่ต้องการ แล้วเราจะยืนยันสิ่งที่ผลิตให้ได้" },
      { title: "เพชรแท้", text: "เครื่องประดับเพชรแท้ ตั้งแต่โซลิแทร์คลาสสิกจนถึงเพชรประดับเล็ก ๆ บอกขนาดและระดับคุณภาพที่ต้องการเพื่อขอใบเสนอราคา" },
      { title: "พลอยแท้", text: "พลอยแท้ในสีที่ลูกค้าของคุณชื่นชอบ บอกชนิดพลอยและงบประมาณ แล้วเราจะแนะนำตัวเลือกให้" }
    ]
  },
  loading: "กำลังโหลดบัญชีขายส่งของคุณ…",
  unavailable: "ขณะนี้พอร์ทัลขายส่งยังใช้งานไม่ได้ กรุณาลองใหม่ภายหลังหรือติดต่อทีมงาน",
  signedOut: {
    title: "ขั้นที่ 3: เข้าสู่ระบบเพื่อสมัคร",
    text: "เมื่อทีมงานตอบกลับคำสอบถามของคุณแล้ว ให้เข้าสู่ระบบหรือสร้างบัญชี Maris เพื่อสมัครบัญชีขายส่ง ซึ่งผูกกับบัญชี Maris ของคุณ",
    action: "เข้าสู่ระบบหรือสร้างบัญชี"
  },
  form: {
    title: "สมัครบัญชีขายส่ง",
    intro: "แนะนำธุรกิจของคุณ ทีมงานจะตรวจสอบใบสมัครทุกใบและกำหนดเงื่อนไขขายส่งก่อนแสดงราคา",
    companyName: "ชื่อบริษัท / ร้าน",
    businessType: "ประเภทธุรกิจ",
    taxId: "เลขประจำตัวผู้เสียภาษี (ไม่บังคับ)",
    businessAddress: "ที่อยู่ธุรกิจ",
    country: "ประเทศ",
    website: "เว็บไซต์หรือเพจโซเชียล (ไม่บังคับ)",
    contactName: "ผู้ติดต่อ",
    contactPhone: "เบอร์โทร",
    lineId: "LINE ID (ไม่บังคับ)",
    expectedMonthlyVolume: "ปริมาณสั่งซื้อโดยประมาณ (ไม่บังคับ)",
    expectedMonthlyVolumeHint: "เช่น 20–50 ชิ้นต่อเดือน",
    interestedCategories: "หมวดสินค้าที่สนใจ",
    applicantNote: "ข้อมูลเพิ่มเติม (ไม่บังคับ)",
    submit: "ส่งใบสมัคร",
    resubmit: "อัปเดตใบสมัคร",
    submitting: "กำลังส่ง…",
    cancelEdit: "ยกเลิก",
    invalid: "กรุณาตรวจสอบช่องที่ไฮไลต์",
    saved: "ส่งใบสมัครแล้ว ทีมงานจะตรวจสอบโดยเร็ว"
  },
  businessTypes: {
    retailer: "ร้านเครื่องประดับ / ค้าปลีก",
    online_store: "ร้านออนไลน์",
    private_label: "รับผลิตแบรนด์ตัวเอง",
    distributor: "ตัวแทนจำหน่าย",
    corporate_gifting: "ของขวัญองค์กร",
    other: "อื่น ๆ"
  },
  categories: {
    "fine-jewelry": "เครื่องประดับ Fine Jewelry",
    "real-gold": "ทองแท้",
    "real-diamond": "เพชรแท้",
    "real-gemstone": "พลอยแท้"
  },
  status: {
    pending: { title: "กำลังตรวจสอบใบสมัคร", text: "ขอบคุณ {company} ทีมงานกำลังตรวจสอบใบสมัคร และจะติดต่อกลับเพื่อยืนยันเงื่อนไขขายส่ง" },
    rejected: { title: "ใบสมัครยังไม่ผ่านการอนุมัติ", text: "เรายังอนุมัติใบสมัครนี้ไม่ได้ คุณแก้ไขข้อมูลแล้วส่งใหม่ หรือติดต่อทีมงานได้" },
    suspended: { title: "บัญชีถูกพักไว้", text: "บัญชีขายส่งของคุณถูกพักไว้ชั่วคราว กรุณาติดต่อทีมงานเพื่อสั่งซื้อต่อ" },
    edit: "แก้ไขใบสมัคร",
    contact: "ติดต่อทีมงาน"
  },
  terms: {
    discount: "ส่วนลดบัญชี",
    paymentTerms: "เงื่อนไขการชำระเงิน",
    company: "บัญชี"
  },
  paymentTerms: {
    prepaid: "ชำระเต็มจำนวนก่อนผลิต",
    deposit_50: "มัดจำ 50% ส่วนที่เหลือก่อนจัดส่ง",
    net_15: "เครดิต 15 วัน",
    net_30: "เครดิต 30 วัน"
  },
  tabs: {
    catalogue: "แคตตาล็อก",
    cart: "ใบสั่งซื้อ",
    orders: "คำสั่งซื้อของฉัน",
    label: "ส่วนของพอร์ทัลขายส่ง"
  },
  catalogue: {
    search: "ค้นหาด้วยชื่อหรือรหัส",
    category: "หมวดสินค้า",
    allCategories: "ทุกหมวด",
    empty: "ยังไม่มีสินค้าขายส่งในรายการ ทีมงานยังเสนอราคาสินค้าชิ้นอื่นได้ — ระบุไว้ในหมายเหตุของใบสั่งซื้อ",
    noMatch: "ไม่พบสินค้าที่ค้นหา",
    moq: "ขั้นต่ำ {qty} ชิ้น",
    casePack: "สั่งทีละ {qty} ชิ้น",
    leadTime: "ผลิตประมาณ {days} วัน",
    priceBreaks: "ราคาต่อชิ้น",
    fromQty: "{qty} ชิ้นขึ้นไป",
    basePrice: "ทุกจำนวน",
    priceOnRequest: "สอบถามราคา",
    quantity: "จำนวน",
    add: "เพิ่มลงใบสั่งซื้อ",
    update: "อัปเดตใบสั่งซื้อ",
    added: "เพิ่มลงใบสั่งซื้อแล้ว",
    inCart: "ในใบสั่งซื้อ {qty} ชิ้น",
    discountNote: "ราคานี้รวมส่วนลดบัญชี {discount}% แล้ว"
  },
  cart: {
    empty: "ใบสั่งซื้อยังว่างอยู่ เลือกสินค้าจากแคตตาล็อก",
    item: "สินค้า",
    unitPrice: "ราคาต่อชิ้น",
    lineTotal: "รวม",
    remove: "ลบ",
    unavailable: "สินค้านี้ไม่เปิดขายส่งแล้ว — กรุณาลบรายการนี้",
    errors: {
      invalid_quantity: "กรุณาใส่จำนวนที่ถูกต้อง",
      below_moq: "ขั้นต่ำ {qty} ชิ้น",
      case_pack: "สั่งเป็นจำนวนทีละ {qty} ชิ้น"
    },
    shippingAddress: "ที่อยู่จัดส่ง",
    customerReference: "เลขที่ PO ของคุณ (ไม่บังคับ)",
    requestedShipDate: "วันที่ต้องการให้จัดส่ง (ไม่บังคับ)",
    customerNote: "หมายเหตุถึงทีมงาน (ไม่บังคับ)",
    pieces: "จำนวนชิ้น",
    subtotal: "ยอดรวมโดยประมาณ",
    unpricedNote: "มี {count} รายการที่ต้องสอบถามราคา ทีมงานจะเสนอราคาให้",
    finalNote: "การส่งจะเป็นการส่งใบสั่งซื้อให้ทีมงานตรวจสอบ ไม่มีการตัดเงินออนไลน์ ทีมงานจะยืนยันราคา ค่าส่ง และระยะเวลาก่อนผลิต",
    submit: "ส่งใบสั่งซื้อ",
    submitting: "กำลังส่ง…",
    fixErrors: "กรุณาแก้ไขรายการที่ไฮไลต์ก่อนส่ง",
    submitted: "ส่งใบสั่งซื้อ {number} แล้ว ติดตามสถานะได้ที่ คำสั่งซื้อของฉัน"
  },
  orders: {
    empty: "ยังไม่มีใบสั่งซื้อ",
    number: "เลขที่",
    submitted: "วันที่ส่ง",
    status: "สถานะ",
    total: "ยอดรวม",
    view: "ดู",
    hide: "ซ่อน",
    customerReference: "PO ของคุณ",
    shipTo: "จัดส่งที่",
    requestedShipDate: "วันที่ต้องการให้จัดส่ง",
    quoteValidUntil: "ใบเสนอราคาใช้ได้ถึง",
    tracking: "เลขพัสดุ",
    subtotal: "รวมสินค้า",
    discount: "ส่วนลด",
    shipping: "ค่าจัดส่ง",
    totalLabel: "ยอดรวมทั้งสิ้น",
    pendingPrice: "รอเสนอราคา",
    history: "ไทม์ไลน์",
    accept: "ยอมรับใบเสนอราคา",
    cancel: "ยกเลิกคำสั่งซื้อ",
    confirmCancel: "ยืนยันยกเลิกใบสั่งซื้อนี้?",
    acceptNote: "เมื่อยอมรับ คำสั่งซื้อจะยืนยันตามยอดที่เสนอ ทีมงานจะติดต่อเรื่องการชำระเงิน",
    actor: { customer: "คุณ", atelier: "ทีมงาน Maris" }
  },
  orderStatus: {
    submitted: "ส่งแล้ว",
    quoted: "เสนอราคาแล้ว",
    confirmed: "ยืนยันแล้ว",
    in_production: "กำลังผลิต",
    ready: "พร้อมจัดส่ง",
    shipped: "จัดส่งแล้ว",
    completed: "เสร็จสมบูรณ์",
    cancelled: "ยกเลิก"
  },
  currency: "บาท",
  genericError: "เกิดข้อผิดพลาด กรุณาลองใหม่"
};
