import Nav from '../../components/frontend/common-components/headerEnhanced'
import HeroBanner from '../../components/frontend/common-components/HeroBanner'
import Footer from '../../components/frontend/common-components/FooterEnhanced'
import dynamic from 'next/dynamic';
const ClientStories = dynamic(() => import('@/app/components/frontend/common-components/ClientStories'));
import LeagacyPlans from '@/app/components/frontend/common-components/LeagacyPlans';
import AboutSectionEnhanced from '@/app/components/frontend/common-components/AboutSectionEnhanced';

async function getPageData() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/pages/public/about-us`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data?.page?.content || {};
  } catch {
    return {};
  }
}

export default async function Page() {
  const pageData = await getPageData();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
      <Nav />
      <HeroBanner
        headline={pageData?.heading}
        subheadline={pageData?.section1?.subHeading}
        buttonText={pageData?.btnText || "Get Started"}
        backgroundSrc={pageData?.section1?.bgImg}
      />
      <AboutSectionEnhanced data={pageData?.section2} section4={pageData?.section4} />
      <LeagacyPlans data={pageData?.section3} />
      <div className='pb-8'>
        <ClientStories />
      </div>
      <Footer />
    </div>
  )
}
