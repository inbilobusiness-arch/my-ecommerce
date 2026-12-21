import Link from "next/link";

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-5 text-gray-700">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">রিটার্ন ও রিফান্ড নীতি (Return & Refund Policy)</h1>
      <div className="space-y-3 text-sm leading-relaxed">
        <p>
          <strong>Inbilo.com</strong>-এ আমরা গ্রাহকের সন্তুষ্টিকে সর্বোচ্চ গুরুত্ব দিই। পণ্য হাতে পাওয়ার পর ডেলিভারি ম্যানের সামনেই পণ্যটি ভালোভাবে চেক করে নেওয়ার অনুরোধ করা হচ্ছে।
        </p>

        <h2 className="text-lg font-semibold text-gray-900">১. কখন পণ্য রিটার্ন করতে পারবেন</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>ভুল পণ্য বা ভুল সাইজ/রঙ ডেলিভারি হলে।</li>
          <li>পণ্য ভাঙা, ক্ষতিগ্রস্ত বা ত্রুটিপূর্ণ অবস্থায় পৌঁছালে।</li>
          <li>পণ্যের ছবির সাথে বাস্তব পণ্যের বড় ধরনের অমিল থাকলে।</li>
        </ul>

        <h2 className="text-lg font-semibold text-gray-900">২. রিটার্নের শর্তাবলি</h2>
        <p>
          পণ্য হাতে পাওয়ার <strong>৩ দিনের মধ্যে</strong> আমাদের কাস্টমার সাপোর্টে যোগাযোগ করে ছবি বা ভিডিও পাঠাতে হবে। পণ্যটি অবশ্যই অব্যবহৃত এবং মূল প্যাকেজিংসহ থাকতে হবে।
        </p>

        <h2 className="text-lg font-semibold text-gray-900">৩. রিফান্ড প্রক্রিয়া</h2>
        <p>
          রিটার্ন করা পণ্য আমরা যাচাই করার পর সাধারণত <strong>৩–৫ কর্মদিবসের</strong> মধ্যে আপনার প্রদত্ত বিকাশ/নগদ বা ব্যাংক অ্যাকাউন্টে রিফান্ড করা হয় অথবা নতুন পণ্য পাঠানো হয়।
        </p>
      </div>
      <div className="pt-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">← হোমপেজে ফিরে যান</Link>
      </div>
    </div>
  );
}
