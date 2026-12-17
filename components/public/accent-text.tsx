/** Renders *marked* words of a heading in the accent face. */
export function AccentText({ children }: Readonly<{ children: string }>) {
  return children
    .split("*")
    .map((part, index) => (index % 2 ? <em key={index}>{part}</em> : part));
}
