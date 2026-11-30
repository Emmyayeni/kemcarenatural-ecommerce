import { relations } from "drizzle-orm";
import {
  users,
  categories,
  products,
  productImages,
  productVariants,
  productCategories,
  inventory,
  inventoryMovements,
  stockReservations,
  carts,
  cartItems,
  wishlists,
  wishlistItems,
  orders,
  orderItems,
  orderStatusHistory,
  orderNotes,
  payments,
  paymentEvents,
  refunds,
  customerProfiles,
  customerAddresses,
  articles,
  articleCategories,
  articleTags,
  articleViews,
  articleRevisions,
  notifications,
  emailDeliveryLogs,
  productReviews,
} from "./schema";

// Auth & Users
export const usersRelations = relations(users, ({ one, many }) => ({
  customerProfile: one(customerProfiles, {
    fields: [users.id],
    references: [customerProfiles.userId],
  }),
  orders: many(orders),
  carts: many(carts),
  wishlist: one(wishlists, {
    fields: [users.id],
    references: [wishlists.userId],
  }),
  articles: many(articles),
  reviews: many(productReviews),
}));

// Catalogue
export const productsRelations = relations(products, ({ many, one }) => ({
  images: many(productImages),
  variants: many(productVariants),
  productCategories: many(productCategories),
  inventory: one(inventory, {
    fields: [products.id],
    references: [inventory.productId],
  }),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
  reviews: many(productReviews),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "subcategories",
  }),
  children: many(categories, {
    relationName: "subcategories",
  }),
  productCategories: many(productCategories),
}));

export const productCategoriesRelations = relations(
  productCategories,
  ({ one }) => ({
    product: one(products, {
      fields: [productCategories.productId],
      references: [products.id],
    }),
    category: one(categories, {
      fields: [productCategories.categoryId],
      references: [categories.id],
    }),
  })
);

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
    inventory: one(inventory, {
      fields: [productVariants.id],
      references: [inventory.variantId],
    }),
    cartItems: many(cartItems),
    orderItems: many(orderItems),
  })
);

// Inventory
export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [inventory.variantId],
    references: [productVariants.id],
  }),
}));

export const inventoryMovementsRelations = relations(
  inventoryMovements,
  ({ one }) => ({
    product: one(products, {
      fields: [inventoryMovements.productId],
      references: [products.id],
    }),
    variant: one(productVariants, {
      fields: [inventoryMovements.variantId],
      references: [productVariants.id],
    }),
    actor: one(users, {
      fields: [inventoryMovements.adjustedBy],
      references: [users.id],
    }),
  })
);

// Shopping
export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id],
  }),
}));

export const wishlistsRelations = relations(wishlists, ({ one, many }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  items: many(wishlistItems),
}));

export const wishlistItemsRelations = relations(wishlistItems, ({ one }) => ({
  wishlist: one(wishlists, {
    fields: [wishlistItems.wishlistId],
    references: [wishlists.id],
  }),
  product: one(products, {
    fields: [wishlistItems.productId],
    references: [products.id],
  }),
}));

// Orders
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  payments: many(payments),
  statusHistory: many(orderStatusHistory),
  notes: many(orderNotes),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [orderItems.variantId],
    references: [productVariants.id],
  }),
}));

// Payments
export const paymentsRelations = relations(payments, ({ one, many }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
  events: many(paymentEvents),
  refunds: many(refunds),
}));

export const refundsRelations = relations(refunds, ({ one }) => ({
  order: one(orders, {
    fields: [refunds.orderId],
    references: [orders.id],
  }),
  payment: one(payments, {
    fields: [refunds.paymentId],
    references: [payments.id],
  }),
}));

// Customers
export const customerProfilesRelations = relations(
  customerProfiles,
  ({ one, many }) => ({
    user: one(users, {
      fields: [customerProfiles.userId],
      references: [users.id],
    }),
    addresses: many(customerAddresses),
  })
);

export const customerAddressesRelations = relations(
  customerAddresses,
  ({ one }) => ({
    profile: one(customerProfiles, {
      fields: [customerAddresses.profileId],
      references: [customerProfiles.id],
    }),
  })
);

// Articles / Journal
export const articlesRelations = relations(articles, ({ one, many }) => ({
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
  category: one(articleCategories, {
    fields: [articles.categoryId],
    references: [articleCategories.id],
  }),
  tags: many(articleTags),
  views: many(articleViews),
  revisions: many(articleRevisions),
}));

export const articleRevisionsRelations = relations(
  articleRevisions,
  ({ one }) => ({
    article: one(articles, {
      fields: [articleRevisions.articleId],
      references: [articles.id],
    }),
    savedByUser: one(users, {
      fields: [articleRevisions.savedBy],
      references: [users.id],
    }),
  })
);

// Notifications & Delivery logs
export const notificationsRelations = relations(
  notifications,
  ({ many }) => ({
    deliveryLogs: many(emailDeliveryLogs),
  })
);

export const emailDeliveryLogsRelations = relations(
  emailDeliveryLogs,
  ({ one }) => ({
    notification: one(notifications, {
      fields: [emailDeliveryLogs.notificationId],
      references: [notifications.id],
    }),
  })
);

export const productReviewsRelations = relations(
  productReviews,
  ({ one }) => ({
    product: one(products, {
      fields: [productReviews.productId],
      references: [products.id],
    }),
    user: one(users, {
      fields: [productReviews.userId],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [productReviews.orderId],
      references: [orders.id],
    }),
  })
);
