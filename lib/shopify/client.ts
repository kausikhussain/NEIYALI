import {
  ShopifyProduct,
  ShopifyCollection,
  ShopifyCart,
  ShopifyCustomerProfile,
} from "@/types/shopify";
import {
  GET_PRODUCTS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
  GET_COLLECTIONS_QUERY,
  GET_COLLECTION_PRODUCTS_QUERY,
  GET_CART_QUERY,
  GET_LOCALIZATION_QUERY,
  GET_SHOP_POLICIES_QUERY,
  GET_CUSTOMER_QUERY,
} from "./queries";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_DISCOUNT_CODES_UPDATE_MUTATION,
  CART_NOTE_UPDATE_MUTATION,
  CART_BUYER_IDENTITY_UPDATE_MUTATION,
  CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
  CUSTOMER_CREATE_MUTATION,
  CUSTOMER_ACCESS_TOKEN_DELETE_MUTATION,
  CUSTOMER_RECOVER_MUTATION,
  CUSTOMER_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_CREATE_MUTATION,
  CUSTOMER_ADDRESS_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_DELETE_MUTATION,
  CUSTOMER_DEFAULT_ADDRESS_UPDATE_MUTATION,
} from "./mutations";
import { MarketCurrencyOption, DEFAULT_MARKET } from "@/lib/currency";

export const CART_COOKIE = "neiyali_cart_id";
export const CUSTOMER_COOKIE = "neiyali_customer_token";

const domain = (process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "").trim();
const storefrontAccessToken = (
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN || ""
).trim();
const apiVersion = (process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2025-10").trim();

export const isShopifyConfigured = Boolean(domain && storefrontAccessToken);

export interface ShopifyUserError {
  field?: string[];
  message: string;
  code?: string;
}

export async function shopifyFetch<T>({
  query,
  variables = {},
  cache = "no-store",
  tags = [],
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  tags?: string[];
}): Promise<{ status: number; body: { data?: T; errors?: { message: string }[] } }> {
  if (!isShopifyConfigured) {
    return {
      status: 503,
      body: { errors: [{ message: "Shopify Storefront credentials are not configured." }] },
    };
  }

  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

  try {
    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
      cache,
      ...(tags.length > 0 ? { next: { tags } } : {}),
    });

    const body = await result.json();
    return {
      status: result.status,
      body,
    };
  } catch (error) {
    return {
      status: 500,
      body: {
        errors: [
          {
            message:
              error instanceof Error ? error.message : "Network error connecting to Shopify",
          },
        ],
      },
    };
  }
}

export async function fetchShopifyProducts({
  first = 50,
  sortKey = "BEST_SELLING",
  reverse = false,
  query,
  country = "IN",
}: {
  first?: number;
  sortKey?: string;
  reverse?: boolean;
  query?: string;
  country?: string;
} = {}): Promise<ShopifyProduct[]> {
  if (!isShopifyConfigured) return [];
  const res = await shopifyFetch<{ products: { edges: { node: ShopifyProduct }[] } }>({
    query: GET_PRODUCTS_QUERY,
    variables: { first, sortKey, reverse, query, country },
    cache: "no-store",
    tags: ["products"],
  });
  return res.body.data?.products?.edges?.map((e) => e.node) ?? [];
}

export async function fetchShopifyProductByHandle(
  handle: string,
  country = "IN"
): Promise<ShopifyProduct | null> {
  if (!isShopifyConfigured) return null;
  const res = await shopifyFetch<{ product: ShopifyProduct | null }>({
    query: GET_PRODUCT_BY_HANDLE_QUERY,
    variables: { handle, country },
    cache: "no-store",
    tags: [`product-${handle}`],
  });
  return res.body.data?.product ?? null;
}

export async function fetchShopifyCollections(
  first = 20,
  country = "IN"
): Promise<ShopifyCollection[]> {
  if (!isShopifyConfigured) return [];
  const res = await shopifyFetch<{ collections: { edges: { node: ShopifyCollection }[] } }>({
    query: GET_COLLECTIONS_QUERY,
    variables: { first, country },
    cache: "no-store",
    tags: ["collections"],
  });
  return res.body.data?.collections?.edges?.map((e) => e.node) ?? [];
}

export async function fetchShopifyCollectionByHandle(
  handle: string,
  first = 36,
  country = "IN"
): Promise<ShopifyCollection | null> {
  if (!isShopifyConfigured) return null;
  const res = await shopifyFetch<{ collection: ShopifyCollection | null }>({
    query: GET_COLLECTION_PRODUCTS_QUERY,
    variables: { handle, first, country },
    cache: "no-store",
    tags: [`collection-${handle}`],
  });
  return res.body.data?.collection ?? null;
}

export async function fetchShopifyMarkets(): Promise<MarketCurrencyOption[]> {
  if (!isShopifyConfigured) return [DEFAULT_MARKET];
  const res = await shopifyFetch<{
    localization: {
      availableCountries: {
        isoCode: string;
        name: string;
        currency: { isoCode: string; name: string; symbol: string };
      }[];
    };
  }>({
    query: GET_LOCALIZATION_QUERY,
    cache: "no-store",
  });

  const countries = res.body.data?.localization?.availableCountries;
  if (!countries || countries.length === 0) return [DEFAULT_MARKET];

  return countries.map((c) => ({
    countryCode: c.isoCode,
    countryName: c.name,
    currencyCode: c.currency.isoCode,
    symbol: c.currency.symbol,
  }));
}

export async function fetchShopifyPolicies() {
  if (!isShopifyConfigured) return null;
  const res = await shopifyFetch<{
    shop: {
      name: string;
      paymentSettings: {
        currencyCode: string;
        acceptedCardBrands: string[];
        supportedDigitalWallets: string[];
      };
      privacyPolicy: { title: string; body: string; url: string } | null;
      refundPolicy: { title: string; body: string; url: string } | null;
      shippingPolicy: { title: string; body: string; url: string } | null;
      termsOfService: { title: string; body: string; url: string } | null;
    };
  }>({
    query: GET_SHOP_POLICIES_QUERY,
    cache: "no-store",
  });

  return res.body.data?.shop ?? null;
}

/* ---------------- Cart Operations ---------------- */

export async function createShopifyCart(
  lines: { merchandiseId: string; quantity: number; attributes?: { key: string; value: string }[] }[] = [],
  countryCode = "IN"
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  const res = await shopifyFetch<{
    cartCreate: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_CREATE_MUTATION,
    variables: {
      input: {
        lines,
        buyerIdentity: { countryCode },
      },
    },
    cache: "no-store",
  });

  return {
    cart: res.body.data?.cartCreate?.cart ?? null,
    errors: res.body.data?.cartCreate?.userErrors ?? (res.body.errors as ShopifyUserError[] | undefined) ?? [],
  };
}

export async function getShopifyCart(cartId: string, country = "IN"): Promise<ShopifyCart | null> {
  if (!isShopifyConfigured || !cartId) return null;
  const res = await shopifyFetch<{ cart: ShopifyCart | null }>({
    query: GET_CART_QUERY,
    variables: { cartId, country },
    cache: "no-store",
  });
  return res.body.data?.cart ?? null;
}

export async function addLinesToShopifyCart(
  cartId: string,
  lines: { merchandiseId: string; quantity: number; attributes?: { key: string; value: string }[] }[]
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  const res = await shopifyFetch<{
    cartLinesAdd: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_LINES_ADD_MUTATION,
    variables: { cartId, lines },
    cache: "no-store",
  });
  return {
    cart: res.body.data?.cartLinesAdd?.cart ?? null,
    errors: res.body.data?.cartLinesAdd?.userErrors ?? [],
  };
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[]
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  const res = await shopifyFetch<{
    cartLinesUpdate: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_LINES_UPDATE_MUTATION,
    variables: { cartId, lines },
    cache: "no-store",
  });
  return {
    cart: res.body.data?.cartLinesUpdate?.cart ?? null,
    errors: res.body.data?.cartLinesUpdate?.userErrors ?? [],
  };
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  const res = await shopifyFetch<{
    cartLinesRemove: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_LINES_REMOVE_MUTATION,
    variables: { cartId, lineIds },
    cache: "no-store",
  });
  return {
    cart: res.body.data?.cartLinesRemove?.cart ?? null,
    errors: res.body.data?.cartLinesRemove?.userErrors ?? [],
  };
}

export async function applyShopifyDiscountCode(
  cartId: string,
  discountCodes: string[]
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  const res = await shopifyFetch<{
    cartDiscountCodesUpdate: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_DISCOUNT_CODES_UPDATE_MUTATION,
    variables: { cartId, discountCodes },
    cache: "no-store",
  });
  return {
    cart: res.body.data?.cartDiscountCodesUpdate?.cart ?? null,
    errors: res.body.data?.cartDiscountCodesUpdate?.userErrors ?? [],
  };
}

export async function updateShopifyCartCheckoutContext(
  cartId: string,
  {
    email,
    countryCode,
    note,
    deliveryAddress,
  }: {
    email?: string;
    countryCode?: string;
    note?: string;
    deliveryAddress?: {
      firstName?: string;
      lastName?: string;
      address1: string;
      city: string;
      province?: string;
      zip: string;
      country: string;
      phone?: string;
    };
  }
): Promise<{ cart: ShopifyCart | null; errors: ShopifyUserError[] }> {
  if (note) {
    await shopifyFetch({
      query: CART_NOTE_UPDATE_MUTATION,
      variables: { cartId, note },
      cache: "no-store",
    });
  }
  const buyerIdentity: Record<string, unknown> = {
    ...(email ? { email } : {}),
    ...(countryCode ? { countryCode } : {}),
  };
  if (deliveryAddress?.address1 && deliveryAddress?.city && deliveryAddress?.country) {
    buyerIdentity.deliveryAddressPreferences = [
      {
        deliveryAddress: {
          firstName: deliveryAddress.firstName,
          lastName: deliveryAddress.lastName,
          address1: deliveryAddress.address1,
          city: deliveryAddress.city,
          province: deliveryAddress.province,
          zip: deliveryAddress.zip,
          country: deliveryAddress.country,
          phone: deliveryAddress.phone,
        },
      },
    ];
  }
  const res = await shopifyFetch<{
    cartBuyerIdentityUpdate: { cart: ShopifyCart | null; userErrors: ShopifyUserError[] };
  }>({
    query: CART_BUYER_IDENTITY_UPDATE_MUTATION,
    variables: {
      cartId,
      buyerIdentity,
    },
    cache: "no-store",
  });
  return {
    cart: res.body.data?.cartBuyerIdentityUpdate?.cart ?? null,
    errors: res.body.data?.cartBuyerIdentityUpdate?.userErrors ?? [],
  };
}

/* ---------------- Customer Account Operations ---------------- */

export async function loginShopifyCustomer(email: string, password: string) {
  const res = await shopifyFetch<{
    customerAccessTokenCreate: {
      customerAccessToken: { accessToken: string; expiresAt: string } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
    variables: { input: { email, password } },
    cache: "no-store",
  });

  return {
    token: res.body.data?.customerAccessTokenCreate?.customerAccessToken ?? null,
    errors: res.body.data?.customerAccessTokenCreate?.customerUserErrors ?? [],
  };
}

export async function registerShopifyCustomer({
  email,
  password,
  firstName,
  lastName,
}: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}) {
  const res = await shopifyFetch<{
    customerCreate: {
      customer: { id: string; email: string; firstName?: string; lastName?: string } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_CREATE_MUTATION,
    variables: { input: { email, password, firstName, lastName } },
    cache: "no-store",
  });

  return {
    customer: res.body.data?.customerCreate?.customer ?? null,
    errors: res.body.data?.customerCreate?.customerUserErrors ?? [],
  };
}

export async function fetchShopifyCustomer(
  customerAccessToken: string
): Promise<ShopifyCustomerProfile | null> {
  if (!isShopifyConfigured || !customerAccessToken) return null;
  const res = await shopifyFetch<{ customer: ShopifyCustomerProfile | null }>({
    query: GET_CUSTOMER_QUERY,
    variables: { customerAccessToken },
    cache: "no-store",
  });
  return res.body.data?.customer ?? null;
}

export async function revokeShopifyCustomerToken(customerAccessToken: string) {
  if (!isShopifyConfigured || !customerAccessToken) return;
  await shopifyFetch({
    query: CUSTOMER_ACCESS_TOKEN_DELETE_MUTATION,
    variables: { customerAccessToken },
    cache: "no-store",
  });
}

export async function recoverShopifyCustomer(email: string) {
  const res = await shopifyFetch<{
    customerRecover: { customerUserErrors: ShopifyUserError[] };
  }>({
    query: CUSTOMER_RECOVER_MUTATION,
    variables: { email },
    cache: "no-store",
  });
  return {
    errors: res.body.data?.customerRecover?.customerUserErrors ?? [],
  };
}

export async function updateShopifyCustomer(
  customerAccessToken: string,
  customer: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    acceptsMarketing?: boolean;
  }
) {
  const res = await shopifyFetch<{
    customerUpdate: {
      customer: { id: string; firstName: string | null; lastName: string | null; email: string; phone: string | null; acceptsMarketing?: boolean } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_UPDATE_MUTATION,
    variables: { customerAccessToken, customer },
    cache: "no-store",
  });
  return {
    customer: res.body.data?.customerUpdate?.customer ?? null,
    errors: res.body.data?.customerUpdate?.customerUserErrors ?? [],
  };
}

export interface MailingAddressPayload {
  firstName?: string;
  lastName?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  zip: string;
  country: string;
  phone?: string;
}

export async function createShopifyCustomerAddress(
  customerAccessToken: string,
  address: MailingAddressPayload
) {
  const res = await shopifyFetch<{
    customerAddressCreate: {
      customerAddress: { id: string } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_ADDRESS_CREATE_MUTATION,
    variables: { customerAccessToken, address },
    cache: "no-store",
  });
  return {
    address: res.body.data?.customerAddressCreate?.customerAddress ?? null,
    errors: res.body.data?.customerAddressCreate?.customerUserErrors ?? [],
  };
}

export async function updateShopifyCustomerAddress(
  customerAccessToken: string,
  id: string,
  address: MailingAddressPayload
) {
  const res = await shopifyFetch<{
    customerAddressUpdate: {
      customerAddress: { id: string } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_ADDRESS_UPDATE_MUTATION,
    variables: { customerAccessToken, id, address },
    cache: "no-store",
  });
  return {
    address: res.body.data?.customerAddressUpdate?.customerAddress ?? null,
    errors: res.body.data?.customerAddressUpdate?.customerUserErrors ?? [],
  };
}

export async function deleteShopifyCustomerAddress(
  customerAccessToken: string,
  id: string
) {
  const res = await shopifyFetch<{
    customerAddressDelete: {
      deletedCustomerAddressId: string | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_ADDRESS_DELETE_MUTATION,
    variables: { customerAccessToken, id },
    cache: "no-store",
  });
  return {
    deletedId: res.body.data?.customerAddressDelete?.deletedCustomerAddressId ?? null,
    errors: res.body.data?.customerAddressDelete?.customerUserErrors ?? [],
  };
}

export async function setDefaultShopifyCustomerAddress(
  customerAccessToken: string,
  addressId: string
) {
  const res = await shopifyFetch<{
    customerDefaultAddressUpdate: {
      customer: { id: string } | null;
      customerUserErrors: ShopifyUserError[];
    };
  }>({
    query: CUSTOMER_DEFAULT_ADDRESS_UPDATE_MUTATION,
    variables: { customerAccessToken, addressId },
    cache: "no-store",
  });
  return {
    customer: res.body.data?.customerDefaultAddressUpdate?.customer ?? null,
    errors: res.body.data?.customerDefaultAddressUpdate?.customerUserErrors ?? [],
  };
}
