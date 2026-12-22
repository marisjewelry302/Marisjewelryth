"use client";

import { useRef, useState } from "react";
import { RING_SIZE_TABLE } from "../lib/ring-size";
import styles from "./ready-to-ship-order.module.css";

const FIELDS = [
  { name: "name", th: "ชื่อและนามสกุลผู้รับ", en: "Recipient’s full name", autoComplete: "shipping name", maxLength: 120, required: true },
  { name: "phone", th: "เบอร์โทรศัพท์", en: "Phone number", type: "tel", autoComplete: "shipping tel", maxLength: 40, required: true },
  { name: "email", th: "อีเมล", en: "Email", type: "email", autoComplete: "shipping email", maxLength: 254, required: true, wide: true },
  { name: "address", th: "บ้านเลขที่ อาคาร ถนน และแขวง/ตำบล", en: "Street address, unit and neighborhood", autoComplete: "shipping street-address", maxLength: 500, required: true, wide: true },
  { name: "city", th: "เขต/อำเภอ หรือเมือง", en: "City or district", autoComplete: "shipping address-level2", maxLength: 100, required: true },
  { name: "region", th: "จังหวัด/รัฐ", en: "Province or state", autoComplete: "shipping address-level1", maxLength: 100 },
  { name: "postalCode", th: "รหัสไปรษณีย์", en: "Postal code", autoComplete: "shipping postal-code", maxLength: 24 },
  { name: "country", th: "ประเทศ", en: "Country", autoComplete: "shipping country-name", maxLength: 100, required: true }
];

const ERRORS = {
  invalid: ["โปรดตรวจสอบข้อมูลผู้รับและไซส์แหวน", "Please check the recipient details and ring size."],
  sold_out: ["สินค้าชิ้นนี้ไม่พร้อมให้สั่งซื้อแล้ว", "This piece is no longer available to order."],
  price_changed: ["ราคาสินค้ามีการเปลี่ยนแปลง โปรดกลับไปหน้าสินค้าเพื่อตรวจสอบราคา", "The price has changed. Please return to the product page to review it."],
  rate_limited: ["โปรดรอสักครู่แล้วลองส่งคำสั่งซื้ออีกครั้ง", "Please wait a moment and try again."],
  unavailable: ["ส่งคำสั่งซื้อไม่สำเร็จ โปรดลองอีกครั้ง", "We could not submit your order. Please try again."]
};

export default function ReadyToShipOrderForm({ slug, price, locale, isRing, initialSize, confirmCenterStone, shopHref }) {
  const thai = locale === "th";
  const submissionId = useRef(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const shipping = Object.fromEntries(FIELDS.map(({ name }) => [name, form.get(name)]));
    submitting.current = true;
    setPending(true);
    setError("");

    try {
      submissionId.current ||= window.crypto.randomUUID();
      const response = await fetch("/api/ready-to-ship/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug, price, shipping, currency: thai ? "THB" : "USD",
          ringSize: form.get("ringSize"), submissionId: submissionId.current
        })
      });
      const result = await response.json();
      if (response.ok && result.orderNumber) setOrderNumber(result.orderNumber);
      else setError(result.error || "unavailable");
    } catch {
      setError("unavailable");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (orderNumber) {
    return (
      <section className={styles.confirmation} role="status">
        <h2>{thai ? "ได้รับคำสั่งซื้อแล้ว" : "Order received"}</h2>
        <p>{thai ? "เลขที่คำสั่งซื้อ" : "Order number"} <strong>{orderNumber}</strong></p>
        <p>{thai ? "Maris จะติดต่อคุณเพื่อยืนยันรายละเอียดการจัดส่งและการชำระเงิน" : "Maris will contact you to confirm delivery and payment details."}</p>
        <a href={shopHref}>{thai ? "ดูสินค้าพร้อมส่ง" : "Browse ready-to-ship pieces"}</a>
      </section>
    );
  }

  return (
    <>
      <h2 className={styles.formHeading}>{thai ? "ที่อยู่จัดส่ง" : "Shipping address"}</h2>
      <form className="custom-order-form" onSubmit={submit}>
        {isRing && (
          <label className="custom-order-field">
            <span>{thai ? "ไซส์แหวน US" : "US ring size"}</span>
            <select name="ringSize" defaultValue={initialSize} required>
              <option value="">{thai ? "เลือกไซส์ US" : "Select US size"}</option>
              {RING_SIZE_TABLE.map(([size]) => <option key={size} value={size}>US {size}</option>)}
            </select>
          </label>
        )}
        {FIELDS.map(({ name, th, en, wide, ...attrs }) => (
          <label key={name} className={wide ? "custom-order-field custom-order-field--wide" : "custom-order-field"}>
            <span>{thai ? th : en}{!attrs.required && (thai ? " (ถ้ามี)" : " (optional)")}</span>
            {name === "address"
              ? <textarea name={name} {...attrs} rows={3} />
              : <input name={name} {...attrs} defaultValue={thai && name === "country" ? "ประเทศไทย" : undefined} />}
          </label>
        ))}
        <div className={styles.submit}>
          {confirmCenterStone && <p>{thai ? "Maris จะยืนยันกับคุณว่าราคานี้รวมเพชรเม็ดกลางหรือไม่" : "Maris will confirm whether this price includes the center stone."}</p>}
          <p>{thai ? "Maris จะยืนยันค่าจัดส่งและรายละเอียดการชำระเงินหลังได้รับคำสั่งซื้อ" : "Maris will confirm shipping charges and payment details after receiving your order."}</p>
          {error && <p role="alert">{(ERRORS[error] || ERRORS.unavailable)[thai ? 0 : 1]}</p>}
          <button className="product-action is-primary" type="submit" disabled={pending}>
            {pending ? (thai ? "กำลังส่งคำสั่งซื้อ…" : "Submitting…") : (thai ? "ยืนยันคำสั่งซื้อ" : "Place order")}
          </button>
        </div>
      </form>
    </>
  );
}
