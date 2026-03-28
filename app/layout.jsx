import "./globals.css";

export const metadata = {
  title: "Abdullayev Rahmadjon | Full-Stack Developer",
  description: "Modern premium portfolio website built with Next.js and Tailwind CSS.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body className="antialiased">{children}</body>
    </html>
  );
}
