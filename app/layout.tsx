import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FullscreenExperienceProvider } from "@/components/FullscreenExperienceProvider";
import FullscreenEntryOverlay from "@/components/FullscreenEntryOverlay";
import FullscreenExitOverlay from "@/components/FullscreenExitOverlay";

export const metadata: Metadata = {
  title: "Pranav Krishnaa – 1st Birthday Cinematic Invitation",
  description: "A magical cinematic birthday invitation celebrating Baby Pranav Krishnaa with divine blessings and grandparents' love.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#170D29",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Montserrat:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full h-full bg-[#170D29] text-[#FFF8E7] overflow-x-hidden selection:bg-[#542879] selection:text-[#FFD700]">
        <FullscreenExperienceProvider>
          {children}
          <FullscreenEntryOverlay />
          <FullscreenExitOverlay />
        </FullscreenExperienceProvider>
      </body>
    </html>
  );
}
