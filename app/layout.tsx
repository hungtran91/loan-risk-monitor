import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loan Risk Monitor",
  description:
    "How US small business loans backed by the SBA 7(a) programme performed: charge-offs by approval year, state, industry and lender.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
