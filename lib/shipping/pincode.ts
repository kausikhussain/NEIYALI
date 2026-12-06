export interface PincodeValidationResult {
  valid: boolean;
  pincode: string;
  carrierChecked: boolean;
  serviceable: boolean | null;
  estimatedDays?: string | null;
  codAvailable?: boolean | null;
  message: string;
}

/**
 * Validates Indian 6-digit PIN format honestly.
 * Live courier serviceability (Shiprocket) runs when configured via SHIPROCKET_EMAIL + SHIPROCKET_PASSWORD;
 * never fabricates fixed carrier transit promises offline.
 */
export function validateDomesticPincodeFormat(pin: string): PincodeValidationResult {
  const clean = pin.trim().replace(/\D/g, "");
  if (clean.length !== 6) {
    return {
      valid: false,
      pincode: pin,
      carrierChecked: false,
      serviceable: false,
      estimatedDays: null,
      codAvailable: null,
      message: "Please enter a valid 6-digit Indian PIN code.",
    };
  }

  return {
    valid: true,
    pincode: clean,
    carrierChecked: false,
    serviceable: null,
    estimatedDays: null,
    codAvailable: null,
    message: `PIN ${clean} format valid. Exact courier options and transit times calculate at checkout once live logistics credentials are connected.`,
  };
}
