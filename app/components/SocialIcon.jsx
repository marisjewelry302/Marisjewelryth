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

  if (label === "Pinterest") {
    return (
      <svg {...commonProps}>
        <path d="M12.2 3.2a8.4 8.4 0 0 0-3.1 16.2c-.1-.7-.2-1.8.1-2.6l1-4.1s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.7 1.3 1.5 0 .9-.6 2.3-.9 3.5-.2 1 .5 1.9 1.6 1.9 1.9 0 3.4-2 3.4-5 0-2.6-1.9-4.4-4.6-4.4-3.1 0-5 2.3-5 4.8 0 1 .4 2 1 2.6.1.1.1.2.1.4l-.4 1.5c-.1.2-.2.3-.5.2-1.4-.7-2.3-2.8-2.3-4.5 0-3.7 2.7-7.1 7.7-7.1 4 0 7.2 2.9 7.2 6.7 0 4-2.5 7.2-6 7.2-1.2 0-2.3-.6-2.7-1.3l-.7 2.8c-.3.9-1 2.1-1.5 2.8a8.4 8.4 0 1 0 2.8-19.3Z" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2Zm0 2A2.8 2.8 0 1 1 9.2 12 2.8 2.8 0 0 1 12 9.2Zm5.1-2.5a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1Z" />
    </svg>
  );
}
