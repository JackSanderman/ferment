import type { Metadata } from 'next';
import { Yeseva_One, Figtree, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const yeseva = Yeseva_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-yeseva',
  display: 'swap',
});
const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ferment, a living cellar on GenLayer',
  description:
    'Pitch a culture, tend it in plain words, and let a Fermentarian read its chemistry under validator consensus. A living cellar of sourdough, wine, kombucha, kefir and compost, settled on-chain.',
  openGraph: {
    title: 'Ferment, a living cellar on GenLayer',
    description:
      'Tend living cultures with plain-word actions. An AI Fermentarian reads the chemistry, validators agree on the number, the stage gauge climbs.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${yeseva.variable} ${figtree.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
