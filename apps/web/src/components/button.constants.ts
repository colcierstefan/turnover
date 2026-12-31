const BASE_CLASSES =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-[14px] px-5 py-2 text-center text-base leading-5 font-semibold disabled:opacity-50";

export const BUTTON_CLASSES = {
  primary: `${BASE_CLASSES} bg-accent text-white`,
  secondary: `${BASE_CLASSES} bg-accent-tint`,
  lamp: `${BASE_CLASSES} bg-lamp-light text-foreground`,
  raised: `${BASE_CLASSES} bg-accent-raised text-white`,
  danger: `${BASE_CLASSES} bg-attention-tint text-attention-text`,
};
