import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EsaModule } from './modules/esa/esa.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EsaModule,
  ],
})
export class AppModule {}