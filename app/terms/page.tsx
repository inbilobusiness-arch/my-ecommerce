import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-5 text-gray-700">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">শর্তাবলি (Terms & Conditions)</h1>
      <div className="space-y-3 text-sm leading-relaxed">
        <p>
          <strong>Inbilo.com</strong> ওয়েবসাইটটি ব্যবহার ও অর্ডার করার মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মত হচ্ছেন:
        </p>

        <h2 className="text-lg font-semibold text-gray-900">১. অর্ডার ও কনফার্মেশন</h2>
        <p>অর্ডার করার পর আমাদের টিম ফোনে বা মেসেজে যোগাযোগ করে অর্ডারটি কনফার্ম করতে পারে। স্টক না থাকলে আমরা অর্ডার বাতিল করার অধিকার রাখি।</p>

        <h2 className="text-lg font-semibold text-gray-900">২. মূল্য ও ডেলিভারি চার্জ</h2>
        <p>ওয়েবসাইটে প্রদর্শিত পণ্যের দামের সাথে এলাকার ভিত্তিতে নির্ধারিত ডেলিভারি চার্জ যুক্ত হবে। বিশেষ অফার বা ক্যাম্পেইন অনুযায়ী দাম যেকোনো সময় পরিবর্তিত হতে পারে।</p>

        <h2 className="text-lg font-semibold text-gray-900">৩. ডেলিভারি সময়সীমা</h2>
        <p>সাধারণত ঢাকার ভেতরে ১–২ দিন এবং ঢাকার বাইরে ৩–৫ কর্মদিবসের মধ্যে ডেলিভারি সম্পন্ন হয়। তবে প্রাকৃতিক দুর্যোগ বা কুরিয়ার সংক্রান্ত জটিলতায় সময় কিছুটা বেশি লাগতে পারে।</p>
      </div>
      <div className="pt-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">← হোমপেজে ফিরে যান</Link>
      </div>
    </div>
  );
}
