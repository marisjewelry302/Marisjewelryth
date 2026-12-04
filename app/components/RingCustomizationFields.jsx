"use client";

import { useState } from "react";
import { RING_SIZE_TABLE, THAI_MAX, THAI_MIN } from "../lib/ring-size";
import { localizePath } from "../lib/i18n";

const copy = {
  en: {
    title: "Customize your ring",
    hint: "Fill in what you know. The atelier can help with the rest.",
    fitTitle: "Ring size",
    metalTitle: "Band design, metal and engraving",
    stoneMore: "Color, grading and setting",
    ringSize: "Ring size",
    engagementSize: "Engagement ring size",
    weddingSize: "Matching band size",
    otherSize: "Other size or sizing notes",
    sizeGuide: "How to find your ring size",
    width: "Band width (mm)",
    thickness: "Band thickness (mm)",
    fit: "Band fit",
    finish: "Metal finish",
    purity: "Metal purity",
    metal: "Metal color or alloy",
    engraving: "Engraving text",
    conditions: "Budget, date and references",
    budget: "Target budget",
    currency: "Currency",
    date: "Date needed",
    reference: "Reference link",
    occasion: "Occasion or special requirements",
    stones: "Stone details",
    stoneHint: "Enter carats per stone and the number of stones in each group.",
    center: "Center stone",
    side: "Side stones",
    halo: "Halo stones",
    accent: "Shoulder or accent stones",
    band: "Band stones",
    add: "Add a stone group",
    remove: "Remove group",
    other: "Additional stone group",
    groupName: "Position or group name",
    stoneType: "Stone type",
    shape: "Shape",
    carat: "Carats per stone",
    count: "Number of stones",
    color: "Color or grade",
    clarity: "Clarity",
    cut: "Cut grade",
    dimensions: "Stone dimensions in mm",
    setting: "Stone setting preference",
    certificate: "Grading lab or report number",
    notes: "Stone notes",
    blank: "Select if known",
    choices: {
      fit: ["Standard", "Comfort fit"],
      finish: ["High polish", "Satin", "Brushed", "Matte", "Hammered", "Mixed finish"],
      stone: ["Natural diamond", "Lab-grown diamond", "Moissanite", "Sapphire", "Ruby", "Emerald", "Other gemstone", "Customer-supplied stone"],
      shape: ["Round", "Oval", "Pear", "Emerald", "Princess", "Cushion", "Marquise", "Heart", "Radiant", "Asscher", "Baguette", "Trillion", "Other"],
      cut: ["Excellent", "Very Good", "Good", "Fair", "Poor"]
    }
  },
  th: {
    title: "ปรับแต่งแหวนของคุณ",
    hint: "กรอกเฉพาะรายละเอียดที่ทราบ ทีมช่างช่วยแนะนำส่วนที่เหลือได้",
    fitTitle: "ไซส์แหวน",
    metalTitle: "ตัวเรือน โลหะ และการสลัก",
    stoneMore: "สี เกรด และวิธีฝัง",
    ringSize: "ไซส์แหวน",
    engagementSize: "ไซส์แหวนหมั้น",
    weddingSize: "ไซส์แหวนแถวในเซ็ต",
    otherSize: "ไซส์ระบบอื่นหรือรายละเอียดการวัด",
    sizeGuide: "วิธีวัดไซส์แหวน",
    width: "ความกว้างตัวเรือน (มม.)",
    thickness: "ความหนาตัวเรือน (มม.)",
    fit: "ลักษณะด้านในวงแหวน",
    finish: "ผิวโลหะ",
    purity: "ความบริสุทธิ์ของโลหะ",
    metal: "สีหรือชนิดโลหะของตัวเรือน",
    engraving: "ข้อความสลัก",
    conditions: "งบประมาณ วันที่ต้องการ และภาพอ้างอิง",
    budget: "งบประมาณที่ตั้งไว้",
    currency: "สกุลเงิน",
    date: "วันที่ต้องการใช้",
    reference: "ลิงก์ภาพหรือแบบอ้างอิง",
    occasion: "โอกาสหรือข้อกำหนดพิเศษ",
    stones: "รายละเอียดเพชรและพลอย",
    stoneHint: "ระบุกะรัตต่อเม็ดและจำนวนเม็ดแยกตามตำแหน่ง",
    center: "เม็ดกลาง",
    side: "เม็ดข้าง",
    halo: "เม็ดล้อมหัวแหวน",
    accent: "เม็ดแต่งบ่าหรือตัวเรือน",
    band: "เม็ดบนแหวนแถว",
    add: "เพิ่มกลุ่มเพชรหรือพลอย",
    remove: "ลบกลุ่มนี้",
    other: "กลุ่มเพชรหรือพลอยเพิ่มเติม",
    groupName: "ตำแหน่งหรือชื่อกลุ่ม",
    stoneType: "ชนิดเพชรหรือพลอย",
    shape: "ทรง",
    carat: "กะรัตต่อเม็ด",
    count: "จำนวนเม็ด",
    color: "สีหรือเกรดสี",
    clarity: "ความสะอาด",
    cut: "เกรดการเจียระไน",
    dimensions: "ขนาดเม็ด (มม.)",
    setting: "วิธีฝังที่ต้องการ",
    certificate: "สถาบันหรือเลขใบรับรอง",
    notes: "รายละเอียดเพิ่มเติมของกลุ่มนี้",
    blank: "เลือกหากทราบ",
    choices: {
      fit: ["ด้านในแบบมาตรฐาน", "ด้านในโค้งใส่สบาย"],
      finish: ["ขัดเงา", "ซาติน", "ปัดลาย", "ผิวด้าน", "ผิวตอก", "ผิวผสม"],
      stone: ["เพชรธรรมชาติ", "เพชรแล็บ", "มอยซาไนต์", "แซฟไฟร์", "ทับทิม", "มรกต", "พลอยชนิดอื่น", "เพชรหรือพลอยที่ลูกค้านำมา"],
      shape: ["กลม", "ไข่", "หยดน้ำ", "เอเมอรัลด์", "ปรินเซส", "ทรงหมอน", "มาร์คีส์", "หัวใจ", "เรเดียนต์", "แอสเชอร์", "บาแก็ต", "สามเหลี่ยม", "ทรงอื่น"],
      cut: ["ยอดเยี่ยม", "ดีมาก", "ดี", "พอใช้", "ต่ำ"]
    }
  }
};

const THAI_SIZES = Array.from({ length: THAI_MAX - THAI_MIN + 1 }, (_, index) => THAI_MIN + index);
const PURITIES = ["9K", "10K", "14K", "18K", "22K", "Pt950", "Pt900", "Ag925"];
const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1", "I2", "I3"];
const CURRENCIES = ["THB", "USD", "EUR", "GBP", "AUD", "SGD", "HKD", "JPY"];
const MAX_ADDITIONAL_GROUPS = 8;

function SelectField({ label, name, values, labels = values, blank }) {
  return (
    <label>
      <span>{label}</span>
      <select name={name} defaultValue="">
        <option value="">{blank}</option>
        {values.map((value, index) => <option key={value} value={value}>{labels[index]}</option>)}
      </select>
    </label>
  );
}

function TextField({ label, name, ...attributes }) {
  return (
    <label>
      <span>{label}</span>
      <input name={name} maxLength={200} {...attributes} />
    </label>
  );
}

function SizeField({ label, name, blank }) {
  return (
    <label>
      <span>{label}</span>
      <select name={name} defaultValue="">
        <option value="">{blank}</option>
        <optgroup label="TH / EU">
          {THAI_SIZES.map((size) => <option key={size} value={"TH/EU " + size}>TH/EU {size}</option>)}
        </optgroup>
        <optgroup label="US">
          {RING_SIZE_TABLE.map(([size]) => <option key={size} value={"US " + size}>US {size}</option>)}
        </optgroup>
      </select>
    </label>
  );
}

function StoneGroup({ id, label, c, defaultOpen, onRemove }) {
  const name = (field) => ["ring_stone", id, field].join(".");
  return (
    <details className="ring-customization__stone" open={defaultOpen}>
      <summary>{label}</summary>
      <div className="inquiry-field-grid">
        {onRemove && <TextField label={c.groupName} name={name("position")} />}
        <TextField label={c.carat} name={name("carats_per_stone")} type="number" min="0.001" step="any" inputMode="decimal" placeholder="0.50" />
        <TextField label={c.count} name={name("stone_count")} type="number" min="1" step="1" inputMode="numeric" />
        <SelectField label={c.stoneType} name={name("type")} values={copy.en.choices.stone} labels={c.choices.stone} blank={c.blank} />
        <SelectField label={c.shape} name={name("shape")} values={copy.en.choices.shape} labels={c.choices.shape} blank={c.blank} />
      </div>
      <details className="ring-customization__more">
        <summary>{c.stoneMore}</summary>
        <div className="inquiry-field-grid">
          <TextField label={c.color} name={name("color")} placeholder="D, G, blue…" />
          <SelectField label={c.clarity} name={name("clarity")} values={CLARITIES} blank={c.blank} />
          <SelectField label={c.cut} name={name("cut_grade")} values={copy.en.choices.cut} labels={c.choices.cut} blank={c.blank} />
          <TextField label={c.dimensions} name={name("dimensions_mm")} placeholder="5 × 3" />
          <TextField label={c.setting} name={name("setting")} />
          <TextField label={c.certificate} name={name("certificate")} />
          <TextField label={c.notes} name={name("notes")} />
        </div>
      </details>
      {onRemove && <button className="ring-customization__action" type="button" onClick={onRemove}>{c.remove}</button>}
    </details>
  );
}

export default function RingCustomizationFields({ locale, ringType }) {
  const c = copy[locale === "th" ? "th" : "en"];
  const [additionalGroups, setAdditionalGroups] = useState([]);
  const [nextId, setNextId] = useState(1);
  const groups = ringType === "band"
    ? ["band"]
    : ["center", "side", "halo", "accent", ...(ringType === "solitaire" ? [] : ["band"])];
  const hasMatchingBand = ringType === "set";

  function addGroup() {
    setAdditionalGroups((current) => [...current, nextId]);
    setNextId(nextId + 1);
  }

  return (
    <section className="ring-customization" aria-label={c.title} onInvalidCapture={(event) => {
      for (let details = event.target.closest("details"); details; details = details.parentElement.closest("details")) {
        details.open = true;
      }
    }}>
      <h3>{c.title}</h3>
      <p>{c.hint}</p>
      <fieldset>
        <legend>{c.fitTitle}</legend>
        <div className="inquiry-field-grid">
          <SizeField label={hasMatchingBand ? c.engagementSize : c.ringSize} name="ring_size" blank={c.blank} />
          {hasMatchingBand && <SizeField label={c.weddingSize} name="matching_band_size" blank={c.blank} />}
          <TextField label={c.otherSize} name="ring_sizing_notes" />
        </div>
        <a className="ring-customization__size-guide" href={localizePath("/journal/journal-ring-size-guide", locale)} target="_blank" rel="noopener noreferrer">{c.sizeGuide}</a>
      </fieldset>

      <fieldset className="ring-customization__stones">
        <legend>{c.stones}</legend>
        <p>{c.stoneHint}</p>
        {groups.map((group, index) => <StoneGroup key={group} id={group} label={c[group]} c={c} defaultOpen={index === 0} />)}
        {additionalGroups.map((id, index) => (
          <StoneGroup
            key={id}
            id={"additional_" + id}
            label={c.other + " " + (index + 1)}
            c={c}
            defaultOpen
            onRemove={() => setAdditionalGroups((current) => current.filter((item) => item !== id))}
          />
        ))}
        {additionalGroups.length < MAX_ADDITIONAL_GROUPS && <button className="ring-customization__action" type="button" onClick={addGroup}>{c.add}</button>}
      </fieldset>

      <details className="ring-customization__stone">
        <summary>{c.metalTitle}</summary>
        <div className="inquiry-field-grid">
          <TextField label={c.width} name="band_width_mm" type="number" min="0.1" step="any" inputMode="decimal" />
          <TextField label={c.thickness} name="band_thickness_mm" type="number" min="0.1" step="any" inputMode="decimal" />
          <SelectField label={c.fit} name="band_fit" values={copy.en.choices.fit} labels={c.choices.fit} blank={c.blank} />
          <SelectField label={c.finish} name="metal_finish" values={copy.en.choices.finish} labels={c.choices.finish} blank={c.blank} />
          <SelectField label={c.purity} name="metal_purity" values={PURITIES} blank={c.blank} />
          <TextField label={c.metal} name="metal_preference" />
          <TextField label={c.engraving} name="engraving" />
        </div>
      </details>

      <details className="ring-customization__stone">
        <summary>{c.conditions}</summary>
        <div className="inquiry-field-grid">
          <TextField label={c.budget} name="target_budget" type="number" min="0" step="any" inputMode="decimal" />
          <SelectField label={c.currency} name="budget_currency" values={CURRENCIES} blank={c.blank} />
          <TextField label={c.date} name="date_needed" type="date" />
          <TextField label={c.reference} name="design_reference_url" type="url" placeholder="https://" />
          <TextField label={c.occasion} name="special_requirements" />
        </div>
      </details>
    </section>
  );
}
