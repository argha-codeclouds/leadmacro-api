import {
  Injectable,
  CanActivate,
  ExecutionContext, 
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.query.key || request.body.key;
    const validApiKey = this.configService.get<string>('ESA_API_KEY');

    // In VB.NET, String.Compare returns -1, 0, or 1
    // <> -1 means "not equal to -1", so it's checking if strings are equal or key comes after
    // This is essentially checking if key matches or is greater
    if (!apiKey || apiKey !== validApiKey) {
      throw new UnauthorizedException('Invalid key');
    }

    return true;
  }
}