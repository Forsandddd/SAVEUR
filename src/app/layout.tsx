import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SAVEUR | Бронирование столика',
  description: 'Страница онлайн-бронирования столика в ресторане SAVEUR',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
