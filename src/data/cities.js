// Preset places for the location picker. Prayer times for these use Aladhan's timingsByCity;
// coordinates are used for the weather.
export const CITY_PRESETS = [
  { city: 'Dhaka', country: 'Bangladesh', label: 'ঢাকা', lat: 23.8103, lng: 90.4125 },
  { city: 'Chittagong', country: 'Bangladesh', label: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  { city: 'Sylhet', country: 'Bangladesh', label: 'সিলেট', lat: 24.899, lng: 91.872 },
  { city: 'Rajshahi', country: 'Bangladesh', label: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  { city: 'Khulna', country: 'Bangladesh', label: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  { city: 'Barisal', country: 'Bangladesh', label: 'বরিশাল', lat: 22.701, lng: 90.3535 },
  { city: 'Rangpur', country: 'Bangladesh', label: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  { city: 'Mymensingh', country: 'Bangladesh', label: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
  { city: 'Comilla', country: 'Bangladesh', label: 'কুমিল্লা', lat: 23.4607, lng: 91.1809 },
  { city: 'Gazipur', country: 'Bangladesh', label: 'গাজীপুর', lat: 23.9999, lng: 90.4203 },
  { city: 'Narayanganj', country: 'Bangladesh', label: 'নারায়ণগঞ্জ', lat: 23.6238, lng: 90.5 },
  { city: "Cox's Bazar", country: 'Bangladesh', label: 'কক্সবাজার', lat: 21.4272, lng: 92.0058 },
].map((c) => ({ ...c, source: 'city' }));

export const DEFAULT_LOCATION = CITY_PRESETS[0];
