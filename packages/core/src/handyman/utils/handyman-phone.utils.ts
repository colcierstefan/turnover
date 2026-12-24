import { parsePhoneNumber } from "libphonenumber-js";

export const formatPhoneNumber = (phone: string) =>
  parsePhoneNumber(phone).formatInternational();
