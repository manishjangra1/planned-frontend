import Nav from "../../components/frontend/common-components/headerEnhanced";
import HeroBanner from "../../components/frontend/common-components/HeroBanner";
import Footer from "../../components/frontend/common-components/FooterEnhanced";
import dynamic from "next/dynamic";
const ClientStories = dynamic(() => import("@/app/components/frontend/common-components/ClientStories"));
import FAQsEnhanced from "@/app/components/frontend/common-components/FAQsEnhanced";

async function getPageData() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/pages/public/faq`,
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
        headline="Frequently Asked Questions"
        subheadline="Welcome to my life my story"
        buttonText={pageData?.section1?.btnText || "Start Your Journey"}
        backgroundSrc={pageData?.section1?.bgImg || "/img/old-photos.jpg"}
      />

      <FAQsEnhanced data={pageData} />

      <div className="pb-16 md:pb-20">
        <ClientStories />
      </div>
      <Footer />
    </div>
  );
}
