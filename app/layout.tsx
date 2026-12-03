import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Point at the Line - Seekho maths tutor",
  description: "An AI maths tutor for Class 10 that points at the exact line where your thinking broke - without giving the answer.",
};

export const viewport: Viewport = { themeColor: "#fbf7ee", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
