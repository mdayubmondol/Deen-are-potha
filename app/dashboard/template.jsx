// Dashboard pages fade in when switching between them (the sidebar stays put)
export default function Template({ children }) {
  return <div className="animate-page-in">{children}</div>;
}
