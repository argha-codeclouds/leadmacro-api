import { Module } from '@nestjs/common';
import { EsaController } from './esa.controller';
import { EsaService } from './esa.service';
import { SqlHelper } from '../../helpers/sql.helper';
import { BaseHelper } from '../../helpers/base.helper';

@Module({
  controllers: [EsaController],
  providers: [EsaService, SqlHelper, BaseHelper],
  exports: [EsaService],
})
export class EsaModule {}