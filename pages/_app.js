import Layout from '@/components/Layout'
import { store } from '@/redux/store'
import '@/styles/globals.css'
import { DefaultSeo } from 'next-seo'
import NextNProgress from 'nextjs-progressbar'
import { Provider } from 'react-redux'
import Script from 'next/script'
import { getText } from '@/Translation/seo'
import { useRouter } from 'next/router'
import { SnackbarProvider } from 'notistack'
import { notificationComponents } from '@/components/Notification'

const site = 'https://muslimmatchmaker.life'

export default function App ({ Component, pageProps }) {
  const router = useRouter()
  const ln = router.locale
  const title = getText('title', ln)
  const description = getText('desc', ln)
  const imageUrl = `${site}/images/seo-share.png`
  const path = router.asPath.split('?')[0].split('#')[0]
  const localePrefix = ln === 'en-US' ? '/en-US' : ''
  const canonical = `${site}${localePrefix}${path === '/' ? '/' : path.replace(/\/$/, '') + '/'}`

  

  return (
    <>
      <link
        rel='apple-touch-icon'
        sizes='180x180'
        href='/apple-touch-icon.png'
      />
      <link
        rel='icon'
        type='image/png'
        sizes='32x32'
        href='/favicon-32x32.png'
      />
      <link
        rel='icon'
        type='image/png'
        sizes='16x16'
        href='/favicon-16x16.png'
      />
      <link rel='manifest' href='/site.webmanifest' />
      <link rel='mask-icon' href='/safari-pinned-tab.svg' color='#5bbad5' />
      <meta name='msapplication-TileColor' content='#da532c' />
      <meta name='theme-color' content='#ffffff'></meta>
      <Script
        async
        src='https://www.googletagmanager.com/gtag/js?id=G-WXSGJYN6W5'
      ></Script>
      <script
        dangerouslySetInnerHTML={{
          __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-WXSGJYN6W5');
              `
        }}
      />
      <DefaultSeo
        title={title}
        description={description}
        canonical={canonical}
        openGraph={{
          type: 'website',
          url: canonical,
          siteName: 'Muslim Match Maker',
          images: [
            {
              url: imageUrl,
              width: 1734,
              height: 907,
              alt: 'MuslimMatchMaker'
            }
          ]
        }}
        twitter={{
          cardType: 'summary_large_image'
        }}
      />
      <Provider store={store}>
        <SnackbarProvider maxSnack={3} autoHideDuration={6500} preventDuplicate anchorOrigin={{ vertical: 'top', horizontal: 'center' }} Components={notificationComponents} style={{ zIndex: 1500 }}>
          {' '}
          <Layout embedded={router.pathname === '/login' && router.query.embedded === '1'}>
            <>
              <NextNProgress />
              <Component {...pageProps} />
            </>
          </Layout>
        </SnackbarProvider>
      </Provider>
    </>
  )
}
