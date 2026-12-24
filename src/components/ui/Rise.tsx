/** A heading whose words rise into place one after another when it comes on screen (or straight away with `now`). */
export default function Rise({
  as: Tag = "h2",
  children,
  className = "",
  id,
  now = false,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  children: string;
  className?: string;
  id?: string;
  /** play on load, for titles at the top of a page: needs no script */
  now?: boolean;
}) {
  return (
    <Tag id={id} className={className} data-rise={now ? "now" : ""}>
      {children.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="g-w">
            <span style={{ "--i": i } as React.CSSProperties}>{w}</span>
          </span>
        </span>
      ))}
    </Tag>
  );
}
