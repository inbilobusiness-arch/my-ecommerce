generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==========================================
// ENUMS (নির্দিষ্ট স্ট্যাটাস ও রোল)
// ==========================================

enum Role {
  CUSTOMER
  ADMIN
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
  RETURNED
}

enum PaymentMethod {
  COD         // Cash on Delivery
  SSLCOMMERZ  // bKash, Nagad, Cards (Bangladesh)
  STRIPE      // International Cards
}

enum PaymentStatus {
  UNPAID
  PAID
  FAILED
  REFUNDED
}

// ==========================================
// 1. USER & AUTHENTICATION
// ==========================================

model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  phone         String?   @unique
  password      String?   // OAuth (Google) লগইনের ক্ষেত্রে এটি null হতে পারে
  image         String?
  role          Role      @default(CUSTOMER)
  
  addresses     Address[]
  orders        Order[]
  reviews       Review[]
  cart          Cart?

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Address {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  fullName      String
  phone         String
  district      String   // যেমন: Dhaka, Rajshahi, Chattogram
  area          String   // থানা বা এলাকা
  streetAddress String   // বাসা ও রোড নম্বর
  isDefault     Boolean  @default(false)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// ==========================================
// 2. PRODUCT & CATEGORY
// ==========================================

model Category {
  id          String     @id @default(cuid())
  name        String     @unique
  slug        String     @unique // SEO ফ্রেন্ডলি URL-এর জন্য (যেমন: mens-tshirt)
  image       String?
  description String?
  
  // সাব-ক্যাটাগরি সাপোর্টের জন্য (Self-Relation)
  parentId    String?
  parent      Category?  @relation("SubCategories", fields: [parentId], references: [id])
  children    Category[] @relation("SubCategories")

  products    Product[]

  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model Product {
  id            String           @id @default(cuid())
  name          String
  slug          String           @unique
  description   String           @db.Text
  basePrice     Decimal          @db.Decimal(10, 2) // আসল দাম
  discountPrice Decimal?         @db.Decimal(10, 2) // ডিসকাউন্ট দাম (যদি থাকে)
  sku           String?          @unique            // স্টক কোড
  stock         Int              @default(0)
  images        String[]         // ছবির URL অ্যারে (Cloudinary/S3)
  
  isFeatured    Boolean          @default(false)
  isPublished   Boolean          @default(true)

  categoryId    String
  category      Category         @relation(fields: [categoryId], references: [id])

  variants      ProductVariant[] // সাইজ, কালার ভ্যারিয়েশন
  orderItems    OrderItem[]
  cartItems     CartItem[]
  reviews       Review[]

  createdAt     DateTime         @default(now())
  updatedAt     DateTime         @updatedAt

  @@index([categoryId])
  @@index([slug])
}

// পণ্যের সাইজ বা কালার ভ্যারিয়েশনের জন্য
model ProductVariant {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  size      String?  // যেমন: S, M, L, XL
  color     String?  // যেমন: Black, Red
  price     Decimal? @db.Decimal(10, 2) // ভ্যারিয়েশন অনুযায়ী আলাদা দাম হলে
  stock     Int      @default(0)
  sku       String?  @unique

  orderItems OrderItem[]
  cartItems  CartItem[]
}

// ==========================================
// 3. SHOPPING CART (ডাটাবেস-ভিত্তিক কার্ট)
// ==========================================

model Cart {
  id        String     @id @default(cuid())
  userId    String     @unique
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     CartItem[]
  updatedAt DateTime   @updatedAt
}

model CartItem {
  id        String          @id @default(cuid())
  cartId    String
  cart      Cart            @relation(fields: [cartId], references: [id], onDelete: Cascade)
  
  productId String
  product   Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  variantId String?
  variant   ProductVariant? @relation(fields: [variantId], references: [id])
  
  quantity  Int             @default(1)

  @@unique([cartId, productId, variantId])
}

// ==========================================
// 4. ORDER & PAYMENT (Guest Checkout সাপোর্টসহ)
// ==========================================

model Order {
  id              String        @id @default(cuid())
  orderNumber     String        @unique // কাস্টমারকে দেখানোর জন্য (যেমন: ORD-2026001)
  
  // Guest Checkout সাপোর্টের জন্য userId অপশনাল রাখা হয়েছে
  userId          String?
  user            User?         @relation(fields: [userId], references: [id], onDelete: SetNull)

  // ডেলিভারি তথ্য (অর্ডার করার সময়ের স্ন্যাপশট)
  customerName    String
  customerPhone   String
  customerEmail   String?
  shippingAddress String        @db.Text
  district        String
  orderNote       String?

  // হিসাব-নিকাশ
  subTotal        Decimal       @db.Decimal(10, 2)
  shippingCost    Decimal       @db.Decimal(10, 2)
  discountAmount  Decimal       @default(0) @db.Decimal(10, 2)
  totalAmount     Decimal       @db.Decimal(10, 2)

  // স্ট্যাটাস ও পেমেন্ট
  status          OrderStatus   @default(PENDING)
  paymentMethod   PaymentMethod @default(COD)
  paymentStatus   PaymentStatus @default(UNPAID)
  transactionId   String?       @unique // অনলাইন পেমেন্ট গেটওয়ের ট্রানজেকশন আইডি

  items           OrderItem[]

  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([orderNumber])
  @@index([customerPhone])
}

model OrderItem {
  id          String          @id @default(cuid())
  orderId     String
  order       Order           @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  productId   String
  product     Product         @relation(fields: [productId], references: [id])
  
  variantId   String?
  variant     ProductVariant? @relation(fields: [variantId], references: [id])

  productName String          // ভবিষ্যতে পণ্যের নাম বদলালেও যেন অর্ডারে আগের নাম থাকে
  quantity    Int
  price       Decimal         @db.Decimal(10, 2) // কেনার সময় পণ্যের দাম
}

// ==========================================
// 5. PRODUCT REVIEWS & RATINGS
// ==========================================

model Review {
  id        String   @id @default(cuid())
  rating    Int      // ১ থেকে ৫ স্টার
  comment   String?  @db.Text
  
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@unique([userId, productId]) // একজন ইউজার একটি প্রোডাক্টে একবারই রিভিউ দিতে পারবে
}