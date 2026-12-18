import type { Metadata } from "next";

export const metadata: Metadata = { title: "Prescribe.site — Clinical workspace", robots: { index: false, follow: false } };
export default function DashboardLayout({ children }: { children: React.ReactNode }) { return children; }
