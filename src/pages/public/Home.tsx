import MainBanner from '@/common/banners/MainBanner'
import ShowCaseBanner1 from '@/common/banners/ShowcaseBanner1'
import ShowcaseBanner2 from '@/common/banners/ShowcaseBanner2'
import ShowcaseBanner3 from '@/common/banners/ShowcaseBanner3'
import SubBanner from '@/common/banners/SubBanner'
import Footer from '@/common/home/Footer'
import NavBar from '@/common/home/HomeNavbar'

const Home = () => {
  return (
    <div className="w-full">
      <NavBar />
      <main className="px-4 sm:px-6 md:px-8 max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto">
        <MainBanner />
        <SubBanner />
        <ShowCaseBanner1 />
        <ShowcaseBanner2 />
        <ShowcaseBanner3 />
      </main>
      <Footer />
    </div>
  )
}

export default Home

