import type { Metadata, Viewport } from "next";
import "./globals.css";
import "swiper/css";
import "./original-landing.css";
import { WorkspaceProvider } from "@/components/workspace/provider";

export const metadata: Metadata = {
  title: "Prescribe — Professional healthcare workspace for doctors",
  description: "Explore Prescribe, the professional healthcare workspace for doctors. Try digital prescription authoring, patient history, templates and practice management in the clinical preview.",
};
export const viewport: Viewport = { themeColor: "#FFD80C" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><WorkspaceProvider><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-lg focus:bg-accent focus:p-4">Skip to content</a>{children}</WorkspaceProvider></body></html>;
}
