// Brand marks for the accounts in app/lib/social-links.js, shared by the
// footer and the "chat with us" strip on contact forms.
export default function SocialIcon({ label }) {
  const commonProps = {
    "aria-hidden": "true",
    fill: "currentColor",
    viewBox: "0 0 24 24"
  };

  if (label === "LINE") {
    return (
      <svg {...commonProps}>
        <path d="M12 3.4c-5 0-9.1 3.3-9.1 7.3 0 3.6 3.2 6.6 7.5 7.2.3.1.7.2.8.4.1.2.1.6 0 .8l-.1.8c0 .2-.2.9.8.5 1-.4 5.4-3.2 7.4-5.4 1.4-1.5 2-3 2-4.6 0-4-4.1-7.3-9.1-7.3Z" />
      </svg>
    );
  }

  if (label === "Facebook") {
    return (
      <svg {...commonProps}>
        <path d="M14 8h2V5h-2c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.3l.7-3h-3V9c0-.6.4-1 1-1Z" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2Zm0 2A2.8 2.8 0 1 1 9.2 12 2.8 2.8 0 0 1 12 9.2Zm5.1-2.5a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1Z" />
    </svg>
  );
}
