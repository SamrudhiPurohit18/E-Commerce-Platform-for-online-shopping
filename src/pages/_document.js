import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content="SwapCart - Buy, Sell and Swap Items" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        {/* Script to force dark mode */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Force dark mode immediately to prevent flash of light theme
              document.documentElement.classList.add('dark');
              localStorage.setItem('theme', 'dark');
            `,
          }}
        />
      </Head>
      <body className="bg-slate-900 text-white">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
} 