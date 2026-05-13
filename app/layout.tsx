import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TRITON AI Model Probe",
  description: "Discover and test models on the UCSD TRITON AI hub.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
