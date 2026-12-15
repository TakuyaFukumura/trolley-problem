import type {Metadata} from "next";
import "./globals.css";
import type {ReactNode} from "react";

export const metadata: Metadata = {
    title: "トロッコ問題 | 倫理的な問いを考える",
    description: "選択に応じて場面が変化する、トロッコ問題の3D体験です。",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: ReactNode;
}>) {
    return (
        <html lang="ja">
        <body className="antialiased">
            {children}
        </body>
        </html>
    );
}
