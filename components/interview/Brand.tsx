export function Brand({
  size = 18,
  fontSize = 15,
}: {
  size?: number;
  fontSize?: number;
}) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 11 }}>
      <span
        style={{
          width: size,
          height: size,
          background: "var(--color-accent)",
          display: "block",
          flex: "none",
        }}
      />
      <span
        style={{
          fontFamily: "var(--font-heading)",
          fontWeight: 800,
          fontSize,
          letterSpacing: ".02em",
        }}
      >
        面接リハーサル
      </span>
    </span>
  );
}
