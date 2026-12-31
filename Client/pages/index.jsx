import Server from '@/Config/Server'
import ContentControl from '@/ContentControl/ContentControl'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import { Fragment, useContext, useState } from 'react'
import QuickView from '@/Component/User/QuickView/QuickView'
const Footer = dynamic(() => import('@/Component/User/Footer/Footer'))
const Header = dynamic(() => import('@/Component/User/Header/Header'))
const HomePost = dynamic(() => import('@/Component/User/HomePost/HomePost'))
const Slider = dynamic(() => import('@/Component/User/Slider/Slider'))

export async function getServerSideProps() {
  try {

    let layout = await Server.get('/users/getLayouts')

    if (layout.data.sliderOne === null) {
      layout.data.sliderOne = { items: [] }
    }

    if (layout.data.sliderTwo === null) {
      layout.data.sliderTwo = { items: [] }
    }

    if (layout.data.banner === null) {
      layout.data.banner = { file: [] }
    }

    return {
      props: {
        response: layout['data']
      }
    }
  } catch (err) {
    console.log(`Facing An Error ${err}`)
    return {
      redirect: {
        destination: '/404',
        permanent: false,
      },
    }
  }

}

export default function Home({ response }) {
  const { QuickVw } = useContext(ContentControl)

  const [layout, setLayout] = useState(response)
  return (
    <Fragment>
      <Head>
        <title>Meghna Bazaar - Beauty, Skincare and Cosmetics Online Shop in Bangladesh</title>
        <link rel="canonical" href="https://meghnabazaar.xyz/" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Meghna Bazaar" />
        <meta property="og:description" content="Beauty, skincare and cosmetics online shop in Bangladesh. Cash on delivery." />
        <meta property="og:url" content="https://meghnabazaar.xyz/" />
        <meta property="og:image" content="https://meghnabazaar.xyz/icon-512x512.png" />
        <meta name="description" content="Meghna Bazaar is an online shop in Bangladesh for beauty, cosmetics, skincare, hair care, body care, baby care and perfume. Cash on delivery and home delivery all over Bangladesh." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main>
        <Header />
        {QuickVw.active && <QuickView />}
        <Slider layout={layout} />
        <HomePost layout={layout} />
        <Footer />
      </main>
    </Fragment>
  )
}
