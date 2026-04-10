import type { Metadata } from "next";
import { Inter, Siemreap } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siemreap = Siemreap({
  variable: "--font-siemreap",
  weight: ["400"],
  subsets: ["khmer"],
});

export const metadata: Metadata = {
  title: "ប្រព័ន្ធគ្រប់គ្រងការទិញស្រូវ",
  description: "ប្រព័ន្ធគ្រប់គ្រងការទិញស្រូវ​ សម្រាប់កម្ពុជា",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="km"
      className={`${inter.variable} ${siemreap.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-khmer">
        <LanguageProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
