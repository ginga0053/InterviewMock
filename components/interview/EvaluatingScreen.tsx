export function EvaluatingScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: "40px 24px",
        textAlign: "center",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "relative",
          width: 110,
          height: 110,
          display: "grid",
          placeItems: "center",
        }}
      >
        {[0, 0.95].map((delay) => (
          <span
            key={delay}
            style={{
              position: "absolute",
              width: 100,
              height: 100,
              border: "2px solid var(--color-accent)",
              animation: `sqring 1.9s ease-out ${delay}s infinite`,
            }}
          />
        ))}
        <span
          style={{
            width: 44,
            height: 44,
            background: "var(--color-accent)",
            animation: "sqbreathe 1.9s ease-in-out infinite",
          }}
        />
      </div>

      <h2 style={{ margin: 0, fontSize: "clamp(24px,3.5vw,32px)" }}>
        面接内容を振り返っています
      </h2>
      <p
        className="text-muted"
        style={{ margin: 0, maxWidth: "44ch", fontSize: 15 }}
      >
        会話の内容は保存されています。フィードバックを作成していますので、少しだけお待ちください。
      </p>

      <div
        aria-hidden
        style={{
          width: "min(320px, 80%)",
          height: 4,
          background: "var(--color-neutral-200)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: "32%",
            background: "var(--color-accent)",
            animation: "track 1.4s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}
