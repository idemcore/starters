import { STRINGS } from "../lib/i18n.js";
import "./globals.css";

export const metadata = { title: STRINGS.en.title };

// The page sets lang="vi" on <html> when Vietnamese is selected.
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
