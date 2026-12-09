import ContactMethodFields from "./ContactMethodFields";
import LeadForm from "./LeadForm";
import RingCustomizationFields from "./RingCustomizationFields";
import { baseText } from "../lib/ui-text-base";
import { THAI_LOCALE, localizePath } from "../lib/i18n";

// Option values are what the atelier receives in the inquiry email, so they stay
// in English for both languages; only the visible labels are translated.
const copy = {
  en: {
    eyebrow: "Maris Service",
    title: "Let's plan your piece",
    lead: "Reach out for engagement rings, wedding bands, custom work, gifts, OEM development, or wholesale inquiries.",
    directTitle: "Direct contact",
    email: "Email",
    phone: "Phone",
    address: "Address",
    addressValue: "302/9-10 Surawong Road, Si Phraya, Bang Rak, Bangkok, Thailand 10500",
    tags: ["Private appointments", "Custom design", "OEM & Wholesale"],
    helpTitle: "How we usually help",
    help: [
      { title: "Product guidance", text: "Help choosing a design direction, comparing pieces, or narrowing down styles before you commit." },
      { title: "Custom development", text: "Discuss reference images, metal tone, stone options, proportions, and event timing for made-to-order work." },
      { title: "Business inquiries", text: "Start conversations about OEM production, selective retail, or wholesale support in a more structured way." }
    ],
    jumpToForm: "Send an inquiry ↓",
    formTitle: "Send an inquiry",
    customTitle: "Send your ring design",
    customLead: "Add your preferences, then tell the atelier how to reach you.",
    formLead: "Use the form below if you want a reply with product guidance, custom advice, or a business conversation starting point.",
    fullName: "Full name",
    emailField: "Email",
    phoneField: "Phone",
    interested: "Interested in",
    services: [
      ["Engagement Rings", "Engagement Rings"],
      ["Wedding Bands", "Wedding Bands"],
      ["Custom Design", "Custom Design"],
      ["OEM Jewelry Service", "OEM Jewelry Service"],
      ["Wholesale & Retail", "Wholesale & Retail"],
      ["General Inquiry", "General Inquiry"]
    ],
    preferred: "Preferred contact",
    contacts: [
      ["Email", "Email"],
      ["Phone", "Phone"],
      ["Line", "LINE"],
      ["WhatsApp", "WhatsApp"]
    ],
    timing: "Timing",
    timings: [
      ["As soon as possible", "As soon as possible"],
      ["Within 2 weeks", "Within 2 weeks"],
      ["Within this month", "Within this month"],
      ["Just researching", "Just researching"]
    ],
    notes: "Notes",
    notesPlaceholder: "Tell us what you are looking for, which collection you like, or what kind of support you need.",
    formNote: "If you already know a category, target date, or budget direction, adding it here will help Maris Jewelry reply more precisely.",
    requestPricing: "Ask about pricing",
    readArticles: "Read the Maris blog"
  },
  th: {
    eyebrow: "บริการ Maris",
    title: "มาวางแผนเครื่องประดับของคุณกัน",
    lead: "ติดต่อเราเรื่องแหวนหมั้น แหวนแถว งานสั่งทำ ของขวัญ การพัฒนา OEM หรือการขายส่ง",
    directTitle: "ติดต่อโดยตรง",
    email: "อีเมล",
    phone: "โทรศัพท์",
    address: "ที่อยู่",
    addressValue: "302/9-10 ถ. สุรวงศ์ แขวงสี่พระยา เขตบางรัก กรุงเทพมหานคร 10500",
    tags: ["นัดหมายส่วนตัว", "ออกแบบตามสั่ง", "OEM และขายส่ง"],
    helpTitle: "เราช่วยอะไรได้บ้าง",
    help: [
      { title: "คำแนะนำเรื่องสินค้า", text: "เราช่วยคุณเลือกแนวทางการออกแบบ เปรียบเทียบชิ้นงาน หรือคัดแบบที่ชอบก่อนตัดสินใจ" },
      { title: "พัฒนางานสั่งทำ", text: "พูดคุยเรื่องภาพอ้างอิง โทนโลหะ ตัวเลือกพลอย สัดส่วน และกำหนดเวลาของงานสั่งผลิต" },
      { title: "สอบถามบริการสำหรับธุรกิจ", text: "เริ่มต้นพูดคุยเรื่องการผลิต OEM ค้าปลีกแบบคัดสรร หรือการสนับสนุนการขายส่งอย่างเป็นระบบ" }
    ],
    jumpToForm: "ส่งข้อความสอบถาม ↓",
    formTitle: "ส่งข้อความสอบถาม",
    customTitle: "ส่งแบบแหวนให้ทีมช่าง",
    customLead: "เพิ่มรายละเอียดที่ต้องการ แล้วกรอกช่องทางให้ทีมช่างติดต่อกลับ",
    formLead: "ใช้แบบฟอร์มด้านล่างหากต้องการให้เราตอบกลับพร้อมคำแนะนำเรื่องสินค้า คำปรึกษางานสั่งทำ หรือจุดเริ่มต้นของการคุยเรื่องธุรกิจ",
    fullName: "ชื่อ-นามสกุล",
    emailField: "อีเมล",
    phoneField: "เบอร์โทรศัพท์",
    interested: "สนใจเรื่อง",
    services: [
      ["Engagement Rings", "แหวนหมั้น"],
      ["Wedding Bands", "แหวนแถว"],
      ["Custom Design", "ออกแบบตามสั่ง"],
      ["OEM Jewelry Service", "บริการผลิตเครื่องประดับ OEM"],
      ["Wholesale & Retail", "ขายส่งและขายปลีก"],
      ["General Inquiry", "สอบถามทั่วไป"]
    ],
    preferred: "ช่องทางติดต่อที่สะดวก",
    contacts: [
      ["Email", "อีเมล"],
      ["Phone", "โทรศัพท์"],
      ["Line", "LINE"],
      ["WhatsApp", "WhatsApp"]
    ],
    timing: "ช่วงเวลา",
    timings: [
      ["As soon as possible", "โดยเร็วที่สุด"],
      ["Within 2 weeks", "ภายใน 2 สัปดาห์"],
      ["Within this month", "ภายในเดือนนี้"],
      ["Just researching", "กำลังหาข้อมูล"]
    ],
    notes: "รายละเอียดเพิ่มเติม",
    notesPlaceholder: "บอกเราว่าคุณมองหาอะไร ชอบคอลเลกชันไหน หรือต้องการความช่วยเหลือแบบใด",
    formNote: "หากคุณทราบหมวดหมู่ วันที่ต้องการ หรือแนวงบประมาณแล้ว การใส่ไว้ที่นี่จะช่วยให้ Maris Jewelry ตอบได้ตรงจุดยิ่งขึ้น",
    requestPricing: "สอบถามราคา",
    readArticles: "อ่านบล็อกของ Maris"
  }
};

export default function ContactPageView({ locale = "en", defaultService, defaultMessage, ringType }) {
  const c = copy[locale === THAI_LOCALE ? "th" : "en"];
  const link = (path) => localizePath(path, locale);
  const optional = baseText[locale === THAI_LOCALE ? "th" : "en"].lead.optional;

  return (
    <main id="main-content" className="placeholder-main content-page site-main">
      <section className="placeholder-card placeholder-card--editorial">
        <div className="subpage-intro">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p className="lead">{c.lead}</p>
          {/* On phones the form sits below the contact cards, so offer a way straight to it. */}
          <a className="contact-jump" href="#inquiry-form">{c.jumpToForm}</a>
        </div>

        <div className="inquiry-layout">
          <div className="inquiry-column">
            <section className="inquiry-card inquiry-card--accent">
              <h2>{c.directTitle}</h2>
              <div className="inquiry-list">
                <article>
                  <strong>{c.email}</strong>
                  <p><a href="mailto:marisjewelryth@gmail.com">marisjewelryth@gmail.com</a></p>
                </article>
                <article>
                  <strong>{c.phone}</strong>
                  <p><a href="tel:+66958792659">095-879-2659</a></p>
                </article>
                <article>
                  <strong>{c.address}</strong>
                  <p>{c.addressValue}</p>
                </article>
              </div>

              <div className="inquiry-tags">
                {c.tags.map((tag) => (
                  <span className="inquiry-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </section>

            <section className="inquiry-card">
              <h2>{c.helpTitle}</h2>
              <div className="inquiry-list">
                {c.help.map((item) => (
                  <article key={item.title}>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <div className="inquiry-column">
            <section className="inquiry-card" id="inquiry-form">
              <h2>{ringType ? c.customTitle : c.formTitle}</h2>
              <p>{ringType ? c.customLead : c.formLead}</p>

              <LeadForm
                formName="maris-contact"
                sourcePage="contact-us"
                subject="Maris Website Contact Inquiry"
                type="contact"
                includeRingCustomization={Boolean(ringType)}
              >
                {ringType && <RingCustomizationFields locale={locale} ringType={ringType} />}
                <div className="inquiry-field-grid">
                  <label>
                    <span>{c.fullName}</span>
                    <input type="text" name="name" autoComplete="name" required />
                  </label>
                  <label>
                    <span>{c.emailField}</span>
                    <input type="email" name="email" autoComplete="email" required />
                  </label>
                  <ContactMethodFields phoneLabel={c.phoneField} preferredLabel={c.preferred} contacts={c.contacts} />
                  <label>
                    <span>{c.interested}</span>
                    <select name="service" defaultValue={c.services.some(([value]) => value === defaultService) ? defaultService : "Engagement Rings"}>
                      {c.services.map(([value, label]) => (
                        <option value={value} key={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>{c.timing}</span>
                    <select name="timeline" defaultValue="Just researching">
                      {c.timings.map(([value, label]) => (
                        <option value={value} key={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label>
                  <span>{c.notes} {optional}</span>
                  <textarea name="message" maxLength={4000} placeholder={c.notesPlaceholder} defaultValue={defaultMessage} rows={defaultMessage ? 8 : undefined} />
                </label>

                <p className="inquiry-form-note">{c.formNote}</p>
              </LeadForm>
            </section>
          </div>
        </div>

        <div className="page-actions">
          <a className="primary-link" href="#inquiry-form">{c.requestPricing}</a>
          <a href={link("/journal")}>{c.readArticles}</a>
        </div>
      </section>
    </main>
  );
}
