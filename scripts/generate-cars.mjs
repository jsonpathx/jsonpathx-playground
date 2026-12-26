// Writes public/cars.json: synthetic car listings for the playground.
// Brand and model names are real car names; every other value (prices, years,
// mileage, locations, colours, features, dates, descriptions) is invented from
// the tables below with a seeded random generator, so the output is the same on
// every run. Then run scripts/make-cars-sample.mjs to refresh the 500-car sample.
//   node scripts/generate-cars.mjs [count] [seed]
import { writeFileSync } from 'node:fs';

const COUNT = Number(process.argv[2] ?? 28_488);
const SEED = Number(process.argv[3] ?? 20261226);

// mulberry32: small, fast, deterministic.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);
const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
const pick = (list) => list[Math.floor(rand() * list.length)];
const chance = (p) => rand() < p;
function weighted(entries) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [value, w] of entries) {
    r -= w;
    if (r < 0) return value;
  }
  return entries[entries.length - 1][0];
}
function sample(list, n) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

// model: [name, bodyType, engine sizes (cc), fuel types, base price, first year, assembly]
const BRANDS = [
  ['Toyota', 35, [
    ['Corolla', 'Sedan', [1300, 1600, 1800], ['Petrol'], 3_200_000, 1995, 'Local'],
    ['Vitz', 'Hatchback', [1000, 1300], ['Petrol'], 2_400_000, 2005, 'Imported'],
    ['Aqua', 'Hatchback', [1500], ['Hybrid'], 3_300_000, 2012, 'Imported'],
    ['Prius', 'Hatchback', [1800], ['Hybrid'], 4_100_000, 2010, 'Imported'],
    ['Yaris', 'Sedan', [1300, 1500], ['Petrol'], 3_600_000, 2020, 'Local'],
    ['Passo', 'Hatchback', [1000], ['Petrol'], 2_200_000, 2006, 'Imported'],
    ['Hilux', 'Double Cabin', [2800, 3000], ['Diesel'], 7_500_000, 2000, 'Local'],
    ['Fortuner', 'SUV', [2700, 2800], ['Petrol', 'Diesel'], 9_800_000, 2008, 'Local'],
    ['Prado', 'SUV', [2700, 3000], ['Petrol', 'Diesel'], 14_000_000, 1998, 'Imported'],
    ['Land Cruiser', 'SUV', [4500, 4600], ['Petrol', 'Diesel'], 25_000_000, 1995, 'Imported'],
    ['Hiace', 'Van', [2700, 3000], ['Petrol', 'Diesel'], 6_500_000, 2000, 'Imported'],
    ['C-HR', 'Crossover', [1200, 1800], ['Petrol', 'Hybrid'], 6_200_000, 2017, 'Imported'],
  ]],
  ['Suzuki', 27, [
    ['Mehran', 'Hatchback', [800], ['Petrol', 'CNG'], 900_000, 1990, 'Local'],
    ['Cultus', 'Hatchback', [1000], ['Petrol'], 1_800_000, 2000, 'Local'],
    ['Alto', 'Hatchback', [660, 1000], ['Petrol'], 1_700_000, 2000, 'Local'],
    ['Bolan', 'Micro Van', [800], ['Petrol', 'CNG'], 1_000_000, 1990, 'Local'],
    ['Wagon R', 'Hatchback', [1000], ['Petrol'], 2_000_000, 2014, 'Local'],
    ['Swift', 'Hatchback', [1300], ['Petrol'], 2_800_000, 2010, 'Local'],
    ['Khyber', 'Hatchback', [1000], ['Petrol'], 600_000, 1990, 'Local'],
    ['Every', 'Mini Van', [660], ['Petrol'], 1_900_000, 2008, 'Imported'],
    ['Baleno', 'Sedan', [1300], ['Petrol'], 1_200_000, 1999, 'Local'],
  ]],
  ['Honda', 21, [
    ['Civic', 'Sedan', [1500, 1800], ['Petrol'], 4_200_000, 1995, 'Local'],
    ['City', 'Sedan', [1300, 1500], ['Petrol'], 2_900_000, 2000, 'Local'],
    ['Vezel', 'Crossover', [1500], ['Hybrid', 'Petrol'], 4_800_000, 2014, 'Imported'],
    ['BR-V', 'SUV', [1500], ['Petrol'], 3_900_000, 2017, 'Local'],
    ['Accord', 'Sedan', [2000, 2400], ['Petrol'], 5_500_000, 2003, 'Imported'],
    ['Fit', 'Hatchback', [1300, 1500], ['Petrol', 'Hybrid'], 3_000_000, 2008, 'Imported'],
  ]],
  ['Daihatsu', 4, [
    ['Cuore', 'Hatchback', [850], ['Petrol', 'CNG'], 1_100_000, 2000, 'Local'],
    ['Mira', 'Hatchback', [660], ['Petrol'], 2_100_000, 2010, 'Imported'],
    ['Move', 'Hatchback', [660], ['Petrol'], 2_300_000, 2012, 'Imported'],
    ['Hijet', 'Mini Van', [660], ['Petrol'], 1_800_000, 2010, 'Imported'],
  ]],
  ['Nissan', 2, [
    ['Sunny', 'Sedan', [1300, 1500], ['Petrol'], 1_500_000, 1995, 'Local'],
    ['Note', 'Hatchback', [1200], ['Petrol', 'Hybrid'], 2_900_000, 2014, 'Imported'],
    ['Dayz', 'Hatchback', [660], ['Petrol'], 2_400_000, 2014, 'Imported'],
  ]],
  ['Hyundai', 1.5, [
    ['Santro', 'Hatchback', [1000], ['Petrol'], 1_300_000, 2003, 'Local'],
    ['Tucson', 'SUV', [2000], ['Petrol'], 7_000_000, 2020, 'Local'],
    ['Elantra', 'Sedan', [1600, 2000], ['Petrol'], 5_600_000, 2021, 'Local'],
  ]],
  ['KIA', 1.3, [
    ['Sportage', 'SUV', [2000], ['Petrol'], 6_800_000, 2019, 'Local'],
    ['Picanto', 'Hatchback', [1000], ['Petrol'], 2_700_000, 2019, 'Local'],
    ['Sorento', 'SUV', [2400, 3500], ['Petrol'], 9_000_000, 2021, 'Local'],
  ]],
  ['Mitsubishi', 1.2, [
    ['Lancer', 'Sedan', [1300, 1600], ['Petrol'], 1_900_000, 1998, 'Local'],
    ['Pajero', 'SUV', [2800, 3200], ['Diesel', 'Petrol'], 5_000_000, 1995, 'Imported'],
    ['Ek Wagon', 'Hatchback', [660], ['Petrol'], 2_300_000, 2013, 'Imported'],
  ]],
  ['MG', 1.2, [
    ['HS', 'Crossover', [1500], ['Petrol'], 7_800_000, 2021, 'Imported'],
    ['ZS', 'SUV', [1500], ['Petrol', 'Electric'], 5_900_000, 2021, 'Imported'],
  ]],
  ['Mercedes Benz', 0.8, [
    ['C Class', 'Sedan', [1800, 2000], ['Petrol'], 9_500_000, 2005, 'Imported'],
    ['E Class', 'Sedan', [2000, 3000], ['Petrol', 'Diesel'], 13_000_000, 2003, 'Imported'],
  ]],
  ['Changan', 0.7, [
    ['Alsvin', 'Sedan', [1300, 1500], ['Petrol'], 3_500_000, 2021, 'Local'],
    ['Karvaan', 'Mini Van', [1000], ['Petrol'], 2_100_000, 2019, 'Local'],
  ]],
  ['Audi', 0.3, [
    ['A4', 'Sedan', [1800, 2000], ['Petrol'], 8_000_000, 2008, 'Imported'],
    ['Q7', 'SUV', [3000], ['Petrol', 'Diesel'], 18_000_000, 2010, 'Imported'],
  ]],
  ['BMW', 0.3, [
    ['3 Series', 'Sedan', [2000], ['Petrol'], 8_500_000, 2006, 'Imported'],
    ['X5 Series', 'SUV', [3000], ['Petrol', 'Diesel'], 17_000_000, 2008, 'Imported'],
  ]],
  ['Mazda', 0.2, [['Axela', 'Hatchback', [1500], ['Petrol'], 3_000_000, 2010, 'Imported']]],
  ['Lexus', 0.2, [['RX Series', 'SUV', [3500], ['Petrol', 'Hybrid'], 15_000_000, 2008, 'Imported']]],
  ['Jeep', 0.15, [['Wrangler', 'SUV', [3600], ['Petrol'], 12_000_000, 2008, 'Imported']]],
  ['Subaru', 0.15, [['Impreza', 'Hatchback', [1500, 2000], ['Petrol'], 3_100_000, 2008, 'Imported']]],
];
const BRAND_WEIGHTS = BRANDS.map((b) => [b, b[1]]);

const LOCATIONS = [
  ['Lahore', 'Punjab', 14], ['Karachi', 'Sindh', 12], ['Islamabad', 'Islamabad', 10],
  ['Rawalpindi', 'Punjab', 6], ['Peshawar', 'KPK', 5], ['Faisalabad', 'Punjab', 4],
  ['Multan', 'Punjab', 3], ['Gujranwala', 'Punjab', 2], ['Sialkot', 'Punjab', 2],
  ['Hyderabad', 'Sindh', 2], ['Quetta', 'Balochistan', 1.5], ['Abbottabad', 'KPK', 1.5],
  ['Sargodha', 'Punjab', 1], ['Bahawalpur', 'Punjab', 1], ['Sukkur', 'Sindh', 1],
  ['Mardan', 'KPK', 1], ['Gujrat', 'Punjab', 1], ['Sahiwal', 'Punjab', 0.8],
];
const LOCATION_WEIGHTS = LOCATIONS.map((l) => [l, l[2]]);
const AREAS = ['', '', '', 'Model Town, ', 'Cantt, ', 'Gulberg, ', 'Saddar, ', 'Satellite Town, ', 'University Road, '];

const COLOURS = [
  ['White', 40], ['Silver', 16], ['Black', 14], ['Grey', 10], ['Blue', 4], ['Green', 2],
  ['Red', 2], ['Maroon', 2], ['Gold', 2], ['Beige', 1], ['Brown', 1], ['Burgundy', 0.6],
  ['Turquoise', 0.5], ['Bronze', 0.5], ['Navy', 0.4], ['Pearl White', 0.4], ['Indigo', 0.2],
];
const FEATURES = [
  ['Air Conditioning', 85], ['AM/FM Radio', 84], ['Power Steering', 72], ['Power Locks', 68],
  ['Power Windows', 66], ['Power Mirrors', 63], ['CD Player', 58], ['ABS', 57],
  ['Keyless Entry', 56], ['Immobilizer Key', 54], ['Alloy Rims', 47], ['Air Bags', 45],
  ['DVD Player', 37], ['Navigation System', 27], ['Cruise Control', 19], ['Sun Roof', 14],
  ['Cassette Player', 14], ['CoolBox', 5], ['Front Speakers', 5], ['USB and Auxillary Cable', 4],
  ['Rear Speakers', 3], ['Rear Camera', 3], ['Steering Switches', 2], ['Climate Control', 2],
  ['Rear AC Vents', 1], ['Front Camera', 1], ['Heated Seats', 0.5], ['Rear Seat Entertainment', 0.3],
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Description sentences. No digits next to each other across sentences, no contact wording.
const OPENERS = [
  'Well kept {model} in {colour}.',
  'Clean {brand} {model}, first owner.',
  'Selling my {model} as I am moving to a bigger car.',
  'Family used {brand} {model} in good shape.',
  'Neat and tidy {model} with a smooth engine.',
  'Genuine condition {model}, maintained on schedule.',
  '{colour} {brand} {model} up for sale.',
];
const BODY = [
  'Engine and gearbox work without any issue.',
  'Suspension is solid and the ride is quiet.',
  'Interior is clean and the seats have covers since day one.',
  'Tyres were changed last season.',
  'Service done at an authorised workshop with records available.',
  'Air conditioning cools well even in summer.',
  'Never been in an accident.',
  'A few touch ups on the bumpers, the rest is original paint.',
  'Battery is new and the car starts on the first try.',
  'All documents are complete and taxes are paid.',
  'Fuel average is good for daily city use.',
  'Driven mostly on the motorway.',
  'Brakes and clutch plates were replaced recently.',
  'Body is rust free and the underside is clean.',
  'Original keys and manual book are with the car.',
  'Spare wheel and tool kit are included.',
];
const CLOSERS = [
  'Price is slightly negotiable for serious buyers.',
  'Inspection is welcome at any time.',
  'Test drive can be arranged on weekends.',
  'Genuine buyers only, please.',
  'Ready to drive, nothing needs to be done.',
  'Selling because of a move abroad.',
];
const fill = (s, ctx) => s.replace(/\{(\w+)\}/g, (_, k) => ctx[k]);

function roundTo(n, step) {
  return Math.max(step, Math.round(n / step) * step);
}

function makeCar(index) {
  const [brand, , models] = weighted(BRAND_WEIGHTS);
  const [model, bodyType, engines, fuels, basePrice, firstYear, assembly] = pick(models);
  // Newer years are more common.
  const year = Math.max(firstYear, 2021 - Math.floor(Math.pow(rand(), 1.6) * (2021 - firstYear + 1)));
  const age = 2026 - year;
  const engine = pick(engines);
  const fuel = pick(fuels);
  const colour = weighted(COLOURS);
  const transmission = engine >= 1800 || fuel === 'Hybrid' || fuel === 'Electric' || chance(0.35) ? 'Automatic' : 'Manual';
  const [city, province] = weighted(LOCATION_WEIGHTS);
  const area = pick(AREAS);
  const mileage = age === 0 && chance(0.3) ? int(1, 900) : roundTo(int(4_000, 22_000) * Math.max(1, age) * (0.6 + rand() * 0.6), 500);
  const kms = Math.min(mileage, 999_000);
  const price = roundTo(basePrice * Math.pow(0.93, age) * (0.85 + rand() * 0.3), 5_000);
  const nFeatures = chance(0.08) ? 0 : int(1, 20);
  const features = sample(FEATURES.filter(([, w]) => chance(Math.min(1, w / 60 + 0.05))).map(([f]) => f), nFeatures);
  const month = int(0, 11);
  const day = String(int(1, 28)).padStart(2, '0');
  const updated = `${MONTHS[month]} ${day}, ${pick([2025, 2026])}`;
  const registeredIn = chance(0.1) ? 'Un-Registered' : chance(0.75) ? city : pick(LOCATIONS)[0];
  const ctx = { brand, model, colour: colour.toLowerCase() };
  const description = [
    fill(pick(OPENERS), { ...ctx, colour }).replace(/^./, (c) => c.toUpperCase()),
    ...sample(BODY, int(2, 5)),
    pick(CLOSERS),
  ].join(' ');
  const lower = `${brand} ${model}`.toLowerCase();
  const extraFeatures = {
    RegisteredIn: registeredIn,
    Color: colour,
    Assembly: assembly,
    EngineCapacity: `${engine} cc`,
    BodyType: bodyType,
    'LastUpdated:': updated,
    'AdRef#': String(100_000 + index * 31 + int(0, 30)).slice(-6),
  };
  return {
    '@type': 'Car',
    brand: { '@type': 'Brand', name: brand },
    model,
    description,
    itemCondition: 'used',
    modelDate: year,
    manufacturer: brand,
    fuelType: fuel,
    name: `${brand} ${model} ${year} for sale in ${city}`,
    image: chance(0.03) ? null : `/images/placeholder-${bodyType.toLowerCase().replace(/\s+/g, '-')}.png`,
    vehicleTransmission: transmission,
    color: colour,
    bodyType,
    vehicleEngine: { '@type': 'EngineSpecification', engineDisplacement: `${engine}cc` },
    mileageFromOdometer: `${kms.toLocaleString('en-US')} km`,
    sellerLocation: `${area}${city} ${province}`,
    postedFrom: chance(0.78) ? 'Added via App' : 'Added via Website',
    keywords: `${lower} ${year} for sale, ${lower} ${year}, ${lower} ${year} ${city.toLowerCase()}, used ${lower}`,
    extraFeatures,
    features,
    adLastUpdated: updated,
    price,
    priceCurrency: 'PKR',
  };
}

const cars = Array.from({ length: COUNT }, (_, i) => makeCar(i));
writeFileSync(new URL('../public/cars.json', import.meta.url), JSON.stringify({ cars }, null, 2) + '\n');
console.log(`cars.json: ${cars.length} generated cars (seed ${SEED})`);
