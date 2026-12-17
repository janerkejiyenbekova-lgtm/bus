import { buildRouteGeometry, GeometryStop, RouteGeometry } from '../geometry/route-geometry';
import { effectiveSpeedKmh, estimateEta, firstStopAhead, rideEstimate } from './eta';

/** 4 ta bekat, taxminan har 1112 m (0.01° kenglik), 20 km/soat, 25 s to'xtash */
function makeRoute(): RouteGeometry {
  const stops: GeometryStop[] = [0, 1, 2, 3].map((i) => ({
    id: `s${i}`,
    name: `Stop ${i}`,
    code: `S-${i}`,
    lat: 41 + i * 0.01,
    lng: 69,
  }));
  return buildRouteGeometry(
    { id: 'r1', code: '1', name: 'Test', avgSpeedKmh: 20, dwellSeconds: 25 },
    stops,
  );
}

describe('ETA hisoblash', () => {
  const geom = makeRoute();
  const step = geom.cumulative[1];

  it('firstStopAhead: bekat ustida bo\'lsa, keyingi bekat', () => {
    const d = geom.cumulative.slice(0, 4);
    expect(firstStopAhead(d, 0)).toBe(1);
    expect(firstStopAhead(d, step * 1.5)).toBe(2);
    expect(firstStopAhead(d, geom.lengthM - 10)).toBe(0); // aylana oxiri
  });

  it('bekatda turgan avtobus uchun ETA 0', () => {
    const e = estimateEta(geom, step * 2, 20, 2);
    expect(e.seconds).toBe(0);
    expect(e.distanceM).toBe(0);
  });

  it('2 ta segment oldinda: masofa / tezlik + 1 ta to\'xtash', () => {
    // avtobus 0-bekatda, 2-bekatgacha: 2 segment, oraliqda 1 ta bekat (1-bekat)
    const e = estimateEta(geom, 0, 20, 2); // bus = route avg = 20 km/h
    expect(e.stopsBefore).toBe(1);
    const expected = (2 * step) / (20 * 1000 / 3600) + 25;
    expect(e.seconds).toBeCloseTo(expected, -1);
  });

  it('avtobus tezligi 0 bo\'lsa — yo\'nalishning o\'rtacha tezligi ishlatiladi', () => {
    const withSpeed = estimateEta(geom, 0, 40, 1);
    const withoutSpeed = estimateEta(geom, 0, 0, 1);
    expect(withoutSpeed.seconds).toBeGreaterThan(withSpeed.seconds);
  });

  it('bekatdan o\'tib ketgan avtobus — aylana bo\'ylab qaytadi', () => {
    // avtobus 1-bekatdan 100 m o'tgan; 0-bekatgacha aylana bo'ylab
    const pos = step + 100;
    const e = estimateEta(geom, pos, 20, 0);
    expect(e.distanceM).toBeCloseTo(geom.lengthM - pos, -1);
    expect(e.stopsBefore).toBe(2); // bekat 2 va 3 oraliqda
  });

  it('effectiveSpeedKmh: GPS tezligi o\'rtacha bilan aralashtiriladi', () => {
    expect(effectiveSpeedKmh(0, 20)).toBe(20);
    expect(effectiveSpeedKmh(30, 20)).toBeCloseTo(26, 5);
  });

  it('yo\'lovchi: 0 -> 2 bekat, 1 ta oraliq bekat', () => {
    const r = rideEstimate(geom, 0, 2);
    expect(r.stopsBetween).toBe(1);
    expect(r.seconds).toBeGreaterThan(0);
    const same = rideEstimate(geom, 0, 1);
    expect(same.stopsBetween).toBe(0);
  });
});
