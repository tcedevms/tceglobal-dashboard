import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Sidebar from './../components/layaouts/sideBar';
import Header from './../components/layaouts/header';
import { Providers } from "./providers";
import { registerLicense } from '@syncfusion/ej2-base';


// Importation de la police Poppins
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  fallback: ['sans-serif'],
});
registerLicense('Ngo9BigBOggjHTQxAR8/V1NDaF1cX2hIYVZpR2Nbek52flFBalxQVAciSV9jS3pSdEVlWXlad3RWRGhZUw==');

export const metadata: Metadata = {
  title: "FONAREV 360",
  description: "Application de suivi des projets et des performances",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
<body className={`${poppins.variable} antialiased`}>
        <Providers>
          <Sidebar />
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
