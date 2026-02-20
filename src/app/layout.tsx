import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "FixIt Local — Community Fix Reports",
    description:
        "Report broken things in your neighborhood, get AI-powered fix suggestions, and help your community.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className="min-h-screen bg-surface-950 text-surface-100 antialiased">
                {children}
            </body>
        </html>
    );
}
