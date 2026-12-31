export default function AppTabIcon({
  icon,
  isLit,
}: Readonly<{
  icon: "lamp" | "building" | "toolbox" | "speech-bubble";
  isLit: boolean;
}>) {
  const body = isLit ? "var(--color-lamp)" : "var(--color-line-strong)";
  const detail = isLit ? "var(--color-lamp-light)" : "var(--color-background)";

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      {icon === "lamp" && (
        <>
          <path d="M14 1.5V9" stroke={body} strokeWidth="2" />
          <path d="M3 20a11 11.5 0 0 1 22 0z" fill={body} />
          <path d="M10 22.5a4 4 0 0 0 8 0z" fill={detail} />
        </>
      )}
      {icon === "building" && (
        <>
          <path
            d="M17 11h6a2 2 0 0 1 2 2v12h-8z"
            fill={body}
            fillOpacity="0.6"
          />
          <path d="M5 3h10a2 2 0 0 1 2 2v20H3V5a2 2 0 0 1 2-2z" fill={body} />
          <path
            d="M6.5 7.5H9v3H6.5zM11.5 7.5H14v3h-2.5zM6.5 13.5H9v3H6.5zM11.5 13.5H14v3h-2.5zM8.5 20H12v5H8.5z"
            fill={detail}
          />
        </>
      )}
      {icon === "toolbox" && (
        <>
          <path
            d="M9.5 9V6.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V9"
            stroke={body}
            strokeWidth="2.2"
          />
          <path
            d="M5 8.5h18a2.5 2.5 0 0 1 2.5 2.5v11a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 22V11A2.5 2.5 0 0 1 5 8.5z"
            fill={body}
          />
          <path
            d="M2.5 15.5H11M17 15.5h8.5"
            stroke={detail}
            strokeWidth="1.8"
          />
          <path
            d="M12 13h4a.8.8 0 0 1 .8.8v3.4a.8.8 0 0 1-.8.8h-4a.8.8 0 0 1-.8-.8v-3.4a.8.8 0 0 1 .8-.8z"
            fill={detail}
          />
        </>
      )}
      {icon === "speech-bubble" && (
        <>
          <path
            d="M5.5 3.5h17a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H14L8 25v-5.5H5.5a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3z"
            fill={body}
          />
          <path
            d="M8 9.2h12M8 14h7"
            stroke={detail}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
