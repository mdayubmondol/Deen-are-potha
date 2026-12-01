// Every page change fades the new page in (header and footer stay put). Respects reduced motion.
export default function Template({ children }) {
  return <div className="animate-page-in">{children}</div>;
}
