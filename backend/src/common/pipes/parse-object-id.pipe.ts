import {
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

/** URL parametrdagi ID to'g'ri MongoDB ObjectId formatida ekanini tekshiradi. */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!OBJECT_ID_REGEX.test(value)) {
      throw new BadRequestException(`Noto'g'ri ID formati: ${value}`);
    }
    return value;
  }
}
