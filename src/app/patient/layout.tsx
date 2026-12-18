import type { Metadata } from "next";

export const metadata: Metadata = { title: "Prescribe.site — Patient preview", robots: { index: false, follow: false } };
export default function PatientLayout({ children }: { children: React.ReactNode }) { return children; }
