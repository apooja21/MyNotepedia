import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ReactNode } from "react";

export const metadata = {
  title: "Folio — your notebooks, anywhere",
  description: "Create notebooks, add pages, write and draw — synced to your account.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}