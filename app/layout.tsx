import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'doces. | Brigadeiro Experience', description: 'Discover our gourmet Brazilian brigadeiros in an interactive 3D experience.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
