import './globals.css';
import Header from '../components/Header';

export const metadata = {
  title: 'Finances App',
  description: 'Track your expenses and income',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
} 