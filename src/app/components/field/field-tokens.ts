/**
 * Giant Card Design System — Stack of paper cards.
 * No font below 18px. Huge CTAs. No tab bar. Centered text.
 */
export const DISPLAY = "'Figtree', -apple-system, sans-serif";
export const BODY = "'Figtree', -apple-system, sans-serif";
export const MONO = "'Figtree', -apple-system, sans-serif";

export const BG = "#EEEDF2";
export const CARD = "#FFFFFF";
export const DARK = "#1A1640";
export const CARD_SECONDARY = "#F5F4F8";

export const TEXT_PRIMARY = "#1A1640";
export const TEXT_SECONDARY = "#6B6980";
export const TEXT_MUTED = "#9896A8";
export const TEXT_ON_DARK = "#FFFFFF";
export const TEXT_ON_DARK_MUTED = "rgba(255,255,255,0.6)";
export const TEXT_ON_DARK_SUB = "rgba(255,255,255,0.7)";

export const ACCENT_GREEN = "#34C759";
export const ACCENT_ORANGE = "#FF9500";
export const ACCENT_RED = "#FF3B30";
export const ACCENT_BLUE = "#007AFF";
export const ACCENT_PURPLE = "#AF52DE";

/* Compat */
export const FG = BODY;
export const BORDER = "#D8D7DE";
export const SURFACE = BG;
export const TEAL = ACCENT_BLUE;
export const BLUE = ACCENT_BLUE;
export const ORANGE = ACCENT_ORANGE;
export const GREEN = ACCENT_GREEN;
export const AMBER = ACCENT_ORANGE;
export const RED = ACCENT_RED;
export const GRAY = TEXT_SECONDARY;
export const PURPLE = ACCENT_PURPLE;
export const NAVY = DARK;
export const BLACK = "#000000";
export const WHITE = "#FFFFFF";
export const GRAY_100 = CARD_SECONDARY;
export const GRAY_200 = BORDER;
export const GRAY_400 = TEXT_MUTED;
export const GRAY_600 = TEXT_SECONDARY;
export const GRAY_900 = TEXT_PRIMARY;
export const RED_ALERT = ACCENT_RED;
export const CYAN = ACCENT_GREEN;
export const DIVIDER = "#D8D7DE40";
export const SURFACE_1 = CARD;
export const SURFACE_2 = CARD_SECONDARY;
export const IOS_BLUE = ACCENT_BLUE;
export const IOS_GREEN = ACCENT_GREEN;
export const IOS_ORANGE = ACCENT_ORANGE;
export const IOS_RED = ACCENT_RED;
export const IOS_PURPLE = ACCENT_PURPLE;
export const IOS_TEAL = ACCENT_BLUE;
export const IOS_INDIGO = "#5856D6";
export const CAT_ORANGE = ACCENT_ORANGE;
export const CAT_BLUE = ACCENT_BLUE;
export const CAT_GREEN = ACCENT_GREEN;
export const CAT_RED = ACCENT_RED;
export const CAT_PURPLE = ACCENT_PURPLE;
export const CAT_TEAL = ACCENT_BLUE;
export const CAT_PINK = "#FF2D55";
export const AMBER_ORIG = ACCENT_ORANGE;

export const FONT = {
  micro: 14,
  label: 18,
  caption: 18,
  secondary: 18,
  body: 20,
  subtitle: 22,
  title: 28,
  cardTitle: 32,
  hero: 36,
  timer: 64,
  listTitle: 22,
  sectionHead: 20,
  cta: 20,
  heroValue: 36,
} as const;

export const SPACE = {
  cardPad: 0,
  cardGap: 12,
  pageX: 20,
  pageTop: 0,
  pageBottom: 32,
} as const;

export const cardStyle = (): React.CSSProperties => ({
  borderRadius: 4,
  backgroundColor: CARD,
  padding: 0,
  fontFamily: BODY,
});

export const darkCardStyle: React.CSSProperties = { borderRadius: 4, backgroundColor: DARK, fontFamily: BODY };
export const lightCardStyle: React.CSSProperties = { borderRadius: 4, backgroundColor: CARD, fontFamily: BODY };

export const labelStyle: React.CSSProperties = { fontSize: FONT.label, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: BODY, textTransform: "uppercase", letterSpacing: "0.04em" };
export const valueStyle = (color?: string): React.CSSProperties => ({ fontSize: FONT.cardTitle, fontWeight: 700, color: color || TEXT_PRIMARY, fontFamily: DISPLAY, letterSpacing: "-0.02em" });
export const secondaryStyle: React.CSSProperties = { fontSize: FONT.secondary, fontWeight: 400, color: TEXT_SECONDARY, fontFamily: BODY };

export const ctaStyle = (variant: "primary" | "outline" = "primary"): React.CSSProperties => ({
  height: 64,
  borderRadius: 4,
  width: "100%",
  border: variant === "outline" ? `2px solid ${BORDER}` : "none",
  backgroundColor: variant === "outline" ? CARD : DARK,
  color: variant === "outline" ? TEXT_PRIMARY : TEXT_ON_DARK,
  fontSize: FONT.cta,
  fontWeight: 600,
  fontFamily: DISPLAY,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
});

export const badgeStyle = (color: string): React.CSSProperties => ({ fontSize: 20, fontWeight: 600, color, fontFamily: BODY });
export const sectionHeadStyle: React.CSSProperties = { fontSize: FONT.sectionHead, fontWeight: 700, color: TEXT_PRIMARY, padding: "20px 0 8px", fontFamily: DISPLAY };
export const listTitleStyle: React.CSSProperties = { fontSize: FONT.listTitle, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: DISPLAY };
export const listSubStyle: React.CSSProperties = { fontSize: FONT.secondary, fontWeight: 400, color: TEXT_SECONDARY, marginTop: 4, fontFamily: BODY };
export const actionBtnStyle = (color: string): React.CSSProperties => ({ flex: 1, height: 64, borderRadius: 4, border: "none", backgroundColor: color === ACCENT_RED ? `${ACCENT_RED}15` : "#F2F2F7", color: color === ACCENT_RED ? ACCENT_RED : TEXT_PRIMARY, fontSize: FONT.body, fontWeight: 600, fontFamily: BODY, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 });

export const pageStyle: React.CSSProperties = {
  padding: `${SPACE.pageTop}px ${SPACE.pageX}px ${SPACE.pageBottom}px`,
  display: "flex",
  flexDirection: "column",
  gap: SPACE.cardGap,
  fontFamily: BODY,
  backgroundColor: BG,
  minHeight: "100%",
};
