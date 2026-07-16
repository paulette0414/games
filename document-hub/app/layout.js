import "./globals.css";

export const metadata = {
  title: "SMME Team Document Vault",
  description: "Team document and folder management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
