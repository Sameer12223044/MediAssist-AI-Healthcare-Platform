/**
 * Shared Input / Textarea component used across Profile and other forms.
 *
 * Layout: flex row  →  [icon column 40px fixed]  [input flex-1]
 * The icon column is a fixed-width flex child so it NEVER overlaps text.
 * No absolute positioning is used — no clipping, no overlap possible.
 */
function Input({
  id,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  icon,
  editing = true,
  multiline = false,
  rows = 3,
}) {
  const wrapperStyle = {
    display: "flex",
    alignItems: multiline ? "flex-start" : "center",
    borderRadius: "0.75rem",          /* rounded-xl */
    width: "100%",
    minWidth: 0,
    background: editing ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.03)",
    border: editing
      ? "1px solid rgba(6,182,212,0.4)"
      : "1px solid rgba(255,255,255,0.06)",
    cursor: editing ? "text" : "default",
    pointerEvents: editing ? "auto" : "none",
    transition: "border-color 0.2s ease",
    overflow: "hidden",               /* keeps children clipped to border-radius */
  };

  /* Icon column — fixed 40px, never shrinks, never grows */
  const iconStyle = {
    flexShrink: 0,
    width: "2.5rem",                  /* 40px */
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748b",                 /* text-slate-500 */
    fontSize: "0.875rem",
    pointerEvents: "none",
    userSelect: "none",
    paddingTop: multiline ? "0.8rem" : 0,
    alignSelf: multiline ? "flex-start" : "center",
  };

  /* Field — flex-1, no left padding needed because icon column provides gap */
  const fieldStyle = {
    flex: 1,
    minWidth: 0,
    background: "transparent",
    border: "none",
    outline: "none",
    fontSize: "0.875rem",
    color: "#f1f5f9",                 /* text-white */
    paddingTop: "0.75rem",
    paddingBottom: "0.75rem",
    paddingRight: "1rem",
    paddingLeft: icon ? "0.25rem" : "1rem",  /* tiny gap after icon; full padding without icon */
    resize: "none",
    colorScheme: "dark",
    width: "100%",
  };

  /* ── Focus border glow applied on the wrapper ── */
  const handleFocus = (e) => {
    if (!editing) return;
    const wrapper = e.currentTarget.closest("[data-input-wrapper]");
    if (wrapper) wrapper.style.borderColor = "#06b6d4";
  };
  const handleBlur = (e) => {
    if (!editing) return;
    const wrapper = e.currentTarget.closest("[data-input-wrapper]");
    if (wrapper) wrapper.style.borderColor = "rgba(6,182,212,0.4)";
  };

  if (multiline) {
    return (
      <div style={wrapperStyle} data-input-wrapper>
        {icon && (
          <span style={iconStyle} aria-hidden="true">
            {icon}
          </span>
        )}
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          readOnly={!editing}
          rows={rows}
          placeholder={editing ? placeholder : ""}
          style={fieldStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      </div>
    );
  }

  return (
    <div style={wrapperStyle} data-input-wrapper>
      {icon && (
        <span style={iconStyle} aria-hidden="true">
          {icon}
        </span>
      )}
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        readOnly={!editing}
        placeholder={editing ? placeholder : ""}
        style={{
          ...fieldStyle,
          paddingRight: type === "date" ? "0.5rem" : "1rem",
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
    </div>
  );
}

export default Input;
