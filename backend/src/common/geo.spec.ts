import {
  buildPolylineMetrics,
  haversineMeters,
  pointAtDistance,
  snapToPolyline,
} from './geo';

describe('geo', () => {
  const square = [
    { lat: 41.0, lng: 69.0 },
    { lat: 41.0, lng: 69.01 },
    { lat: 41.01, lng: 69.01 },
  ];

  it('haversine: bir daraja kenglik taxminan 111 km', () => {
    const d = haversineMeters(
      { lat: 41, lng: 69 },
      { lat: 42, lng: 69 },
    );
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });

  it('haversine: bir xil nuqta 0 metr', () => {
    expect(haversineMeters({ lat: 41, lng: 69 }, { lat: 41, lng: 69 })).toBe(0);
  });

  it('buildPolylineMetrics: kumulyativ masofalar o\'sib boradi', () => {
    const { cumulative, lengthM } = buildPolylineMetrics(square);
    expect(cumulative[0]).toBe(0);
    expect(cumulative[1]).toBeGreaterThan(0);
    expect(cumulative[2]).toBeGreaterThan(cumulative[1]);
    expect(lengthM).toBe(cumulative[2]);
  });

  it('pointAtDistance: 0 da birinchi nuqta, oxiriga yaqin — oxirgi nuqta', () => {
    const { cumulative, lengthM } = buildPolylineMetrics(square);
    const start = pointAtDistance(square, cumulative, 0);
    expect(start.lat).toBeCloseTo(41.0, 6);
    expect(start.lng).toBeCloseTo(69.0, 6);

    const nearEnd = pointAtDistance(square, cumulative, lengthM - 0.01);
    expect(nearEnd.lat).toBeCloseTo(41.01, 5);
    expect(nearEnd.lng).toBeCloseTo(69.01, 5);

    // To'liq uzunlik aylana bo'yicha boshlang'ich nuqtaga qaytadi
    const wrapped = pointAtDistance(square, cumulative, lengthM);
    expect(wrapped.lat).toBeCloseTo(41.0, 6);
  });

  it('pointAtDistance: uzunlikdan oshsa aylana bo\'yicha qayta boshlanadi', () => {
    const { cumulative, lengthM } = buildPolylineMetrics(square);
    const p = pointAtDistance(square, cumulative, lengthM + 1);
    const q = pointAtDistance(square, cumulative, 1);
    expect(p.lat).toBeCloseTo(q.lat, 6);
    expect(p.lng).toBeCloseTo(q.lng, 6);
  });

  it('snapToPolyline: birinchi segment o\'rtasidagi nuqta — uzunlikning yarmi', () => {
    const { cumulative } = buildPolylineMetrics(square);
    const mid = { lat: 41.0, lng: 69.005 };
    const r = snapToPolyline(square, cumulative, mid);
    expect(r.offsetM).toBeLessThan(1);
    expect(r.distanceAlongM).toBeCloseTo(cumulative[1] / 2, -1);
  });

  it('snapToPolyline: borib-qaytish ko\'chasida oldingi joydan oldinga tanlaydi', () => {
    // A -> B -> A: ikkala segment ustma-ust
    const outAndBack = [
      { lat: 41.0, lng: 69.0 },
      { lat: 41.01, lng: 69.0 },
      { lat: 41.0, lng: 69.0 },
    ];
    const { cumulative, lengthM } = buildPolylineMetrics(outAndBack);
    const p = { lat: 41.005, lng: 69.0 };

    // Avtobus boshida edi — borish yo'lida (yarmi)
    const going = snapToPolyline(outAndBack, cumulative, p, 0);
    expect(going.distanceAlongM).toBeCloseTo(lengthM / 4, -1);

    // Avtobus B dan o'tgan edi — qaytish yo'lida (3/4)
    const returning = snapToPolyline(outAndBack, cumulative, p, cumulative[1] + 10);
    expect(returning.distanceAlongM).toBeCloseTo((lengthM * 3) / 4, -1);
  });

  it('snapToPolyline: marshrutdan uzoqdagi nuqta katta offset beradi', () => {
    const { cumulative } = buildPolylineMetrics(square);
    const far = { lat: 41.1, lng: 69.0 };
    const r = snapToPolyline(square, cumulative, far);
    expect(r.offsetM).toBeGreaterThan(5_000);
  });
});
