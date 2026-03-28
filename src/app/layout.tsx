import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/lib/settingsContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    metadataBase: new URL('https://blueb.cloud'),
    title: {
        default: "BlueB - Professional Billing & Invoicing",
        template: "%s | BlueB"
    },
    description: "SAAS-ready billing ERP system for managing bills, quotations, challans, and topsheets. Streamline your business operations with BlueB.",
    keywords: ["billing", "invoicing", "ERP", "quotation", "challan", "invoice", "business management"],
    authors: [{ name: "BlueB" }],
    creator: "BlueB",
    publisher: "BlueB",
    icons: {
        icon: "/favicon.ico",
        apple: "/favicon.ico",
        shortcut: "/favicon.ico",
    },
    openGraph: {
        title: "BlueB - Professional Billing & Invoicing",
        description: "SAAS-ready billing ERP system for managing bills, quotations, challans, and topsheets. Streamline your business operations with BlueB.",
        url: "https://blueb.cloud",
        siteName: "BlueB",
        locale: "en_US",
        type: "website",
        images: [
            {
                url: "/images/BB_bg_remove/blueb_logo_1.png",
                width: 1200,
                height: 630,
                alt: "BlueB - Professional Billing & Invoicing",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "BlueB - Professional Billing & Invoicing",
        description: "SAAS-ready billing ERP system for managing bills, quotations, challans, and topsheets. Streamline your business operations with BlueB.",
        images: ["/images/BB_bg_remove/blueb_logo_1.png"],
        creator: "@blueb",
    },
    verification: {
        google: "google-site-verification-code",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            (function() {
                                try {
                                    var savedDarkMode = localStorage.getItem('darkMode');
                                    if (savedDarkMode === 'true') {
                                        document.documentElement.classList.add('dark');
                                    } else if (savedDarkMode === null) {
                                        // Check system preference only if no localStorage value
                                        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                                            document.documentElement.classList.add('dark');
                                        }
                                    }
                                } catch (e) {}
                            })();
                        `,
                    }}
                />
            </head>
            <body className={inter.className}>
                <SettingsProvider>
                    {children}
                </SettingsProvider>
            </body>
        </html>
    );
}
