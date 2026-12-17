import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

const DEFAULT_DB_NAME = 'bus_navigator';

/** URI da baza nomi bormi (…mongodb.net/bus_navigator?…) */
function uriHasDbName(uri: string): boolean {
  try {
    return new URL(uri).pathname.replace(/^\//, '').length > 0;
  } catch {
    // Bir nechta host'li URI ni URL tahlil qila olmaydi — o'zgartirmaymiz
    return true;
  }
}

/**
 * MongoDB ulanishi. URI faqat .env faylidagi MONGODB_URI orqali olinadi.
 * Baza nomi: MONGODB_DB_NAME > URI dagi nom > "bus_navigator"
 * (URI da nom bo'lmasa MongoDB "test" bazasiga yozib yuborardi).
 */
export const mongooseRootModule = MongooseModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const uri = config.getOrThrow<string>('MONGODB_URI');
    const dbName = config.get<string>('MONGODB_DB_NAME');
    if (dbName) return { uri, dbName };
    return uriHasDbName(uri) ? { uri } : { uri, dbName: DEFAULT_DB_NAME };
  },
});
