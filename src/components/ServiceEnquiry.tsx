import ContactForm from "@/components/ContactForm";

interface ServiceEnquiryProps {
  /** Service name as a visitor would say it. It is shown in the heading and sent with the enquiry. */
  topic: string;
}

/**
 * Enquiry form for service pages, so visitors can write to us without leaving the page.
 * Buttons on those pages link to #enquiry. Headings stay at h3: each page may have only one h2.
 */
export default function ServiceEnquiry({ topic }: ServiceEnquiryProps) {
  return (
    <section
      id="enquiry"
      aria-labelledby="enquiry-heading"
      className="scroll-mt-28 w-full bg-white border-t border-[#172228]/10 py-14 sm:py-20"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5">
          <h3
            id="enquiry-heading"
            className="text-[26px] sm:text-[34px] leading-[1.15] font-semibold tracking-tight text-[#172228]"
          >
            Ask a lawyer about {topic}
          </h3>
          <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#55636D]">
            Tell us what happened, who is involved, and where the property or money is. We reply
            within 24 hours on working days.
          </p>
          <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#55636D]">
            Living abroad? Pick your country code and use your own number.
          </p>
        </div>
        <div className="lg:col-span-7">
          <ContactForm topic={topic} idPrefix="enquiry-" showReviews={false} />
        </div>
      </div>
    </section>
  );
}
