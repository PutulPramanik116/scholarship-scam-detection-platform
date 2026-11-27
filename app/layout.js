import './globals.css';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export const metadata = {
  title: 'Scholarship Scam Detection Platform | CyberSafe Student Portal',
  description:
    'An intelligent cybersecurity and AI-powered platform for detecting fraudulent scholarships, upfront fee extortion, fake domains, and educational scams.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
