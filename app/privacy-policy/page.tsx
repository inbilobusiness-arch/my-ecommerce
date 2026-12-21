import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-5 text-gray-700">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">গোপনীয়তা নীতি (Privacy Policy)</h1>
      <p className="text-sm leading-relaxed">
        <strong>Inbilo.com</strong>-এ আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে অত্যন্ত গুরুত্বপূর্ণ। এই নীতিমালায় আমরা কীভাবে আপনার তথ্য সংগ্রহ, ব্যবহার ও সুরক্ষিত রাখি তা উল্লেখ করা হয়েছে।
      </p>
      <div className="space-y-3 text-sm leading-relaxed">
        <h2 className="text-lg font-semibold text-gray-900">১. আমরা কী তথ্য সংগ্রহ করি</h2>
        <p>অর্ডার সম্পন্ন করার জন্য আমরা আপনার নাম, মোবাইল নম্বর, ডেলিভারি ঠিকানা, জেলা এবং প্রযোজ্য ক্ষেত্রে ইমেইল ঠিকানা সংগ্রহ করি।</p>

        <h2 className="text-lg font-semibold text-gray-900">২. তথ্যের ব্যবহার</h2>
        <p>আপনার অর্ডার কনফার্ম করা, কুরিয়ারের মাধ্যমে পণ্য পৌঁছে দেওয়া, অর্ডার স্ট্যাটাস আপডেট জানানো এবং কাস্টমার সাপোর্ট দেওয়ার জন্যই কেবল এই তথ্য ব্যবহার করা হয়।</p>

        <h2 className="text-lg font-semibold text-gray-900">৩. তথ্যের নিরাপত্তা</h2>
        <p>আমরা আপনার ব্যক্তিগত তথ্য কোনো তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দিই না। কেবল ডেলিভারি পার্টনার বা সাপ্লায়ারের সাথে পণ্য পাঠানোর প্রয়োজনে প্রয়োজনীয় ঠিকানা ও ফোন নম্বর শেয়ার করা হয়।</p>
      </div>
      <div className="pt-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">← হোমপেজে ফিরে যান</Link>
      </div>
    </div>
  );
}
