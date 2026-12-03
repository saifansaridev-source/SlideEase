import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

const OFFICIAL_ADDRESS = 'Shop No. 1, Ground Floor, ENIDS Apartments, 48 Chapel Road, Opposite Kailash / Lovely Stores, Bandra West, Mumbai - 400050, Maharashtra, India';
const OFFICIAL_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Shop%20No.%201%2C%20Ground%20Floor%2C%20ENIDS%20Apartments%2C%2048%20Chapel%20Road%2C%20Opposite%20Kailash%20Lovely%20Stores%2C%20Bandra%20West%2C%20Mumbai%20400050';

const PUBLIC_DEFAULTS = {
  storeName: 'SlideEase',
  storeTagline: 'Step In. Stand Out. Effortless Hands-Free Footwear.',
  supportEmail: 'support@slideease.in',
  supportPhone: '+91 98200 12345',
  whatsappNumber: '919820012345',
  address: OFFICIAL_ADDRESS,
  googleMapsUrl: OFFICIAL_MAPS_URL,
  gstNumber: '27AABCS1429B1Z8',
  maintenanceMode: false,
  freeShippingThreshold: 999,
  shippingFlatRate: 79,
  codCharge: 49,
};

const isLegacyAddress = (addr) => /lower parel|400013|kopari|powai|400076|400001/i.test(addr || '');

export async function GET() {
  try {
    const db = await getDb();
    const generalDoc = await db.collection('settings').findOne({ key: 'general' });
    const shippingDoc = await db.collection('settings').findOne({ key: 'shipping_tax' });

    const generalData = generalDoc ? {
      storeName: generalDoc.storeName,
      storeTagline: generalDoc.storeTagline,
      supportEmail: generalDoc.supportEmail,
      supportPhone: generalDoc.supportPhone,
      whatsappNumber: generalDoc.whatsappNumber,
      address: (generalDoc.address && !isLegacyAddress(generalDoc.address)) ? generalDoc.address : PUBLIC_DEFAULTS.address,
      googleMapsUrl: generalDoc.googleMapsUrl || PUBLIC_DEFAULTS.googleMapsUrl,
      gstNumber: generalDoc.gstNumber || PUBLIC_DEFAULTS.gstNumber,
      maintenanceMode: generalDoc.maintenanceMode,
    } : {};

    const shippingData = shippingDoc ? {
      freeShippingThreshold: shippingDoc.freeShippingThreshold,
      shippingFlatRate: shippingDoc.shippingFlatRate,
      codCharge: shippingDoc.codCharge,
    } : {};

    return NextResponse.json({
      success: true,
      data: {
        ...PUBLIC_DEFAULTS,
        ...generalData,
        ...shippingData,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: true, data: PUBLIC_DEFAULTS });
  }
}
