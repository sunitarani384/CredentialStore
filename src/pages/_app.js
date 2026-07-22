// src/pages/_app.js
import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  
  // Check if the current route is an admin route
  const isAdminRoute = router.pathname.startsWith('/admin')

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #0f172a; overflow-x: hidden; }
        a { text-decoration: none; }
        button { font-family: inherit; }
      `}</style>
      
      {/* Conditionally wrap pages based on the route */}
      {isAdminRoute ? (
        <Component {...pageProps} />
      ) : (
        <Layout>
          <Component {...pageProps} />
        </Layout>
      )}
    </>
  )
}