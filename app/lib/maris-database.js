// Supabase contract boundary for the whole app.
//
// The implementation lives in ./maris-database/, split by domain. This file
// stays put as the single import path, so callers are unaffected and the
// public surface stays reviewable in one place.

export {
  MARIS_DATABASE_TABLES,
  createSupabaseAdminClient,
  getSupabaseAdminConfig,
  readAdminDatabaseStatus
} from "./maris-database/connection.js";
export {
  createAdminProduct,
  deleteAdminProduct,
  readAdminBestSellerSettings,
  readAdminCatalogueProduct,
  readAdminCatalogueProducts,
  readPublicBestSellerProducts,
  readPublicCatalogueProducts,
  readPublicProductBySlug,
  readReadyToShipProductBySlug,
  readReadyToShipProducts,
  readRelatedPublicProducts,
  updateAdminBestSellerSettings,
  updateAdminProduct
} from "./maris-database/catalogue.js";
export {
  createAdminInventoryLog,
  createAdminOrder,
  createAdminPayment,
  readAdminInventoryLogs,
  readAdminOrders,
  readAdminPayments,
  updateAdminOrder
} from "./maris-database/commerce.js";
export {
  readAdminCustomers
} from "./maris-database/customers.js";
export {
  readAdminCustomerList,
  readAdminNewsletterSubscribers
} from "./maris-database/admin-people.js";
export {
  ADMIN_CUSTOM_ORDER_STATUSES,
  AdminCustomOrderRequestError,
  normalizeCustomOrderRequest,
  readAdminCustomOrderRequests,
  updateAdminCustomOrderRequest
} from "./maris-database/custom-orders.js";
export {
  ADMIN_INQUIRY_STATUSES,
  normalizeCustomerInquiry,
  normalizeInquiry,
  readAdminInquiries,
  readAdminInquiryPhoto,
  readCustomerInquiries,
  updateAdminInquiryStatus
} from "./maris-database/inquiries.js";
export {
  AdminProductImageUploadError,
  deleteAdminProductImage,
  reorderAdminProductImages,
  updateAdminProductImageAltText,
  uploadAdminProductImage
} from "./maris-database/product-images.js";
export {
  AdminProductMediaError,
  CARD_IMAGE_KINDS,
  PRODUCT_MEDIA_KINDS,
  TURNTABLE_KINDS,
  createAdminProductMediaUploadUrl,
  updateAdminProductMedia
} from "./maris-database/product-media.js";
export { selectAllRows } from "./maris-database/shared.js";
export {
  createMediaStorage,
  createR2MediaStorage,
  createSupabaseMediaStorage,
  getR2MediaConfig,
  parseMediaUrl
} from "./maris-database/media-storage.js";
export {
  WholesaleError,
  customerUpdateWholesaleOrder,
  readAdminWholesaleAccounts,
  readAdminWholesaleOrders,
  readAdminWholesalePricing,
  readCustomerWholesaleOrders,
  readWholesaleAccountForCustomer,
  readWholesaleCatalogue,
  readWholesaleOrderById,
  setAdminProductWholesalePricing,
  submitWholesaleApplication,
  submitWholesaleOrder,
  updateAdminWholesaleAccount,
  updateAdminWholesaleOrder
} from "./maris-database/wholesale.js";
export { createReadyToShipOrder } from "./maris-database/ready-to-ship-orders.js";
