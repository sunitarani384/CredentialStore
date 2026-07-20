// src/components/Layout.js
import Head from 'next/head'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout({ children, title = 'Digital Credentials' }) {
  return (
    <div className="layout-root">
      <Head>
        <title>{title} | CredentialStore</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Navbar />

      <main className="layout-main">
        {children}
      </main>

      <Footer />

      <style jsx>{`
        /* Added overflow-x: hidden; to strictly clip the 100vw bleed */
        .layout-root { display:flex; flex-direction:column; min-height:100vh; overflow-x:hidden; background:#f8fafc; font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
        .layout-main { flex:1; width:100%; max-width:1200px; margin:0 auto; padding:0px 24px; }
      `}</style>
    </div>
  )
}