import Nav from '@/app/components/frontend/common-components/headerEnhanced';
import Footer from '@/app/components/frontend/common-components/FooterEnhanced';
import { sanitizeHtmlWithSecureLinks } from '@/app/utils/sanitize';

async function getPageData() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/pages/public/terms-and-conditions`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data?.page?.content || {};
  } catch {
    return {};
  }
}

export default async function TermsAndConditionsPage() {
  const pageData = await getPageData();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
      <Nav className='bg-[#4255860D]' menuColorClass='!text-[#0F1419]' />
      <div className='md:h-[134px] h-[85px]' />
      <div>
        <div className="bg-white md:py-16 py-10">
          <div className="w-full max-w-[1200px] px-[20px] md:px-[30px] mx-auto text-center">
            <p className="text-[#0F1419] font-medium mb-2 font-custom-sans">
              {pageData.section1?.subHeading || 'Legal Agreement'}
            </p>
            <h1 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] text-[#425586] text-center mb-4">
              {pageData.section1?.heading || 'Terms and Conditions'}
            </h1>
          </div>
        </div>

        <div className="w-full max-w-[1200px] px-[20px] md:px-[30px] mx-auto py-12">
          <div className="bg-white rounded-lg shadow-sm md:p-8 p-4">

            <div className="mb-8 pb-6 border-b border-gray-200">
              <div className="grid md:grid-cols-2 gap-4 text-[#0F1419] text-base md:text-[16px] font-custom-sans">
                <p><strong>Company:</strong> {pageData.section2?.companyName}</p>
                <p><strong>Contact:</strong> {pageData.section2?.contactEmail}</p>
                <p><strong>Last Updated:</strong> {pageData.section2?.lastUpdated}</p>
                <p><strong>Effective Date:</strong> {pageData.section2?.effectiveDate}</p>
              </div>
            </div>

            <div
              className="prose max-w-none text-[#0F1419] text-base md:text-[16px] font-custom-sans space-y-3"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtmlWithSecureLinks(pageData.section2?.content || '<p>Terms and conditions content not available.</p>')
              }}
            />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
