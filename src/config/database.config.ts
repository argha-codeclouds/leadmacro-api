import { ConfigService } from '@nestjs/config';
import * as sql from 'mssql';

// Enum matching SqlHelper ConnectionString enum
export enum ConnectionString {
  db = 'db',
  whse = 'whse',
  cdb = 'cdb',
}

export class DatabaseConfig {
  private static pools: Map<ConnectionString, sql.ConnectionPool> = new Map();

  static getConfig(
    connStr: ConnectionString,
    configService: ConfigService,
  ): sql.config {
    const configs = {
      [ConnectionString.db]: {
        server: configService.get<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT')),
        database: configService.get<string>('DB_LEADDB'),
        user: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        options: {
          encrypt: true,
          trustServerCertificate: true,
          enableArithAbort: true,
          connectTimeout: parseInt(configService.get<string>('DB_TIMEOUT')),
        },
        pool: {
          max: parseInt(configService.get<string>('DB_POOL_MAX')),
          min: 0,
          idleTimeoutMillis: 30000,
        },
      },
      [ConnectionString.whse]: {
        server: configService.get<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT')),
        database: configService.get<string>('DB_LEADWHSE'),
        user: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        options: {
          encrypt: true,
          trustServerCertificate: true,
          enableArithAbort: true,
          connectTimeout: parseInt(configService.get<string>('DB_TIMEOUT')),
        },
        pool: {
          max: parseInt(configService.get<string>('DB_POOL_MAX')),
          min: 0,
          idleTimeoutMillis: 30000,
        },
      },
      [ConnectionString.cdb]: {
        server: configService.get<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT')),
        database: configService.get<string>('DB_CLICKDB'),
        user: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        options: {
          encrypt: true,
          trustServerCertificate: true,
          enableArithAbort: true,
          connectTimeout: parseInt(configService.get<string>('DB_TIMEOUT')),
        },
        pool: {
          max: parseInt(configService.get<string>('DB_POOL_MAX')),
          min: 0,
          idleTimeoutMillis: 30000,
        },
      },
    };

    return configs[connStr];
  }

  static async getPool(
    connStr: ConnectionString,
    configService: ConfigService,
  ): Promise<sql.ConnectionPool> {
    if (!this.pools.has(connStr)) {
      const config = this.getConfig(connStr, configService);
      const pool = new sql.ConnectionPool(config);
      await pool.connect();
      this.pools.set(connStr, pool);
    }
    return this.pools.get(connStr);
  }

  static async closeAll(): Promise<void> {
    for (const pool of this.pools.values()) {
      await pool.close();
    }
    this.pools.clear();
  }
}