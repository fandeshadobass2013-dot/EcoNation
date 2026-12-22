javascript
export const metadata = {
  title: 'EcoNation — Geopolitical & Economic Simulator',
  description: 'Multiplayer geopolitical, economic and diplomatic simulation game.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', background: '#0b1120', color: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
