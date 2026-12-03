import type { Metadata, Viewport } from "next";
import ClientProvider from "@/components/store/client-provider";
import "./globals.css";
import LayoutWrapper from "@/components/ui/LayoutWrappers/LayoutWrapper";
import { Toaster } from "sonner";
import InstallButton from "@/components/ui/InstallButton";
import ClientFcmWrapper from "@/components/ClientFcmWrapper";
import AxiosInterceptor from "@/components/auth/AxiosInterceptor";
import GoogleOAuthWrapper from "@/components/auth/GoogleOAuthWrapper";
import MaintenanceGate from "@/components/ui/MaintenanceGate";


export const metadata: Metadata = {
  title: "market Africa",
  description:
    "Martaf is a pan-African e-commerce platform that connects buyers worldwide to authentic, locally crafted African products",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon/apple-icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon/apple-icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
    ],
    apple: [
      { url: "/icon/apple-icon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#6A0DAD",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#6A0DAD" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content="MARTAF" />

        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
      </head>
      <body>
        <ClientProvider>
          <GoogleOAuthWrapper>
            <AxiosInterceptor>
              <LayoutWrapper>
                {/* <InstallButton /> */}
                <Toaster richColors position="top-right" duration={2000} />
                <MaintenanceGate>{children}</MaintenanceGate>
                <ClientFcmWrapper />
              </LayoutWrapper>
            </AxiosInterceptor>
          </GoogleOAuthWrapper>
        </ClientProvider>
      </body>
    </html>
  );
}
