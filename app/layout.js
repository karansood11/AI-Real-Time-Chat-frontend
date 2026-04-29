import "./globals.css";
import Providers from "@/components/Providers";

export const metadata = {
  title: "AI Real-Time Chat",
  description: "AI-powered real-time chat with Google OAuth and Razorpay",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
