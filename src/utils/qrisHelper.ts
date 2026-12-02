/**
 * Standar QRIS Nasional Indonesia (EMVCo Merchant-Presented Mode)
 * Sesuai regulasi Bank Indonesia & ASPI (Asosiasi Sistem Pembayaran Indonesia)
 */

function crc16Ccitt(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  const hex = crc.toString(16).toUpperCase();
  return hex.padStart(4, '0');
}

function formatTag(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

export interface QRISDetails {
  merchantName: string;
  merchantCity: string;
  postalCode: string;
  nmid: string;
  amount: number;
  orderNumber: string;
}

/**
 * Menghasilkan raw string QRIS Dynamic resmi Bank Indonesia
 */
export function generateRealQrisString(details: QRISDetails): string {
  const {
    merchantName = 'TOKO GALAS SERBA ADA',
    merchantCity = 'JAKARTA SELATAN',
    postalCode = '12160',
    nmid = 'ID1024395819034',
    amount,
    orderNumber
  } = details;

  // Tag 00: Payload Format Indicator (01)
  const tag00 = formatTag('00', '01');
  // Tag 01: Point of Initiation (12 = Dynamic, spesifik jumlah)
  const tag01 = formatTag('01', '12');

  // Tag 26: Merchant Account Information - Acquirer BCA/Mandiri/GalasPay
  const sub26_00 = formatTag('00', 'ID.CO.QRIS.WWW');
  const sub26_01 = formatTag('01', '936009990123456789');
  const sub26_02 = formatTag('02', nmid);
  const sub26_03 = formatTag('03', 'UMI'); // Usaha Mikro / Ritel
  const tag26 = formatTag('26', `${sub26_00}${sub26_01}${sub26_02}${sub26_03}`);

  // Tag 51: National Central Merchant ID (ASPI/BI)
  const sub51_00 = formatTag('00', 'ID.CO.QRIS.WWW');
  const sub51_02 = formatTag('02', nmid);
  const sub51_03 = formatTag('03', 'UMI');
  const tag51 = formatTag('51', `${sub51_00}${sub51_02}${sub51_03}`);

  // Tag 52: Merchant Category Code (5411 = Grocery Stores & General Merchandise)
  const tag52 = formatTag('52', '5411');
  // Tag 53: Transaction Currency (360 = IDR)
  const tag53 = formatTag('53', '360');

  // Tag 54: Transaction Amount (Dynamic integer format)
  const amountStr = Math.round(amount).toString();
  const tag54 = formatTag('54', amountStr);

  // Tag 58: Country Code (ID)
  const tag58 = formatTag('58', 'ID');
  // Tag 59: Merchant Name
  const tag59 = formatTag('59', merchantName.slice(0, 25).toUpperCase());
  // Tag 60: Merchant City
  const tag60 = formatTag('60', merchantCity.slice(0, 15).toUpperCase());
  // Tag 61: Postal Code
  const tag61 = formatTag('61', postalCode.slice(0, 10));

  // Tag 62: Additional Data Template (Invoice / Bill Number)
  const sub62_01 = formatTag('01', orderNumber.slice(0, 25));
  const sub62_07 = formatTag('07', 'A01');
  const tag62 = formatTag('62', `${sub62_01}${sub62_07}`);

  // Build string up to Tag 63 (CRC)
  const partial = `${tag00}${tag01}${tag26}${tag51}${tag52}${tag53}${tag54}${tag58}${tag59}${tag60}${tag61}${tag62}6304`;
  const checksum = crc16Ccitt(partial);

  return `${partial}${checksum}`;
}
