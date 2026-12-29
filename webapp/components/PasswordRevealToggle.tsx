"use client";

/**
 * Show/hide toggle for the product auth password fields (Inc275).
 * The gate surface already had a type-flip reveal; login, signup,
 * and reset-password had none, so a mistyped password could only
 * be found by submitting. One toggle per form flips every password
 * input it controls (password + confirm together) between
 * type="password" and type="text"; .field styles both types, so
 * the reveal paints identically. Default stays masked.
 */
export default function PasswordRevealToggle({
  shown,
  onToggle,
  controls,
}: {
  shown: boolean;
  onToggle: () => void;
  controls: string;
}) {
  return (
    <p style={{ margin: "8px 0 0" }}>
      <button
        type="button"
        className="btn alt"
        style={{ padding: "6px 14px", fontSize: "0.9rem" }}
        aria-pressed={shown}
        aria-controls={controls}
        onClick={onToggle}
      >
        {shown ? "Hide password" : "Show password"}
      </button>
    </p>
  );
}
