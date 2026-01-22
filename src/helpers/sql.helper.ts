import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sql from 'mssql';
import { ConnectionString, DatabaseConfig } from '../config/database.config';

@Injectable()
export class SqlHelper {
  constructor(private configService: ConfigService) {}

  //Argha - Matching SqlHelper.ExecuteNonQuery from .NET project
  async executeNonQuery(
    cmdText: string,
    cmdType: 'text' | 'storedProcedure',
    params: sql.IProcedureInput<any>[] = null,
    connStr: ConnectionString = ConnectionString.db,
  ): Promise<void> {
    let pool: sql.ConnectionPool = null;

    try {
      pool = await DatabaseConfig.getPool(connStr, this.configService);
      const request = pool.request();

      //Argha - Set command timeout to 240 seconds (4 min) matching .NET
      request.timeout = 240000;

      // Add parameters 
      if (params) {
        params.forEach((param) => {
          request.input(param.name, param.type, param.value);
        });
      }

      if (cmdType === 'storedProcedure') {
        await request.execute(cmdText);
      } else {
        await request.query(cmdText);
      }
    } catch (ex) {
      throw ex;
    }
  }

  //Argha - Matching SqlHelper.ExecuteScalar from .NET project
  async executeScalar(
    cmdText: string,
    cmdType: 'text' | 'storedProcedure',
    params: sql.IProcedureInput<any>[] = null,
    connStr: ConnectionString = ConnectionString.db,
  ): Promise<any> {
    let pool: sql.ConnectionPool = null;

    try {
      pool = await DatabaseConfig.getPool(connStr, this.configService);
      const request = pool.request();

      // Set command timeout to 60 seconds (1 min) matching .NET
      request.timeout = 60000;

      // Add parameters if provided
      if (params) {
        params.forEach((param) => {
          request.input(param.name, param.type, param.value);
        });
      }

      let result: any;

      if (cmdType === 'storedProcedure') {
        result = await request.execute(cmdText);
        // Return first column of first row from recordset
        if (result.recordset && result.recordset.length > 0) {
          const firstRow = result.recordset[0];
          return firstRow[Object.keys(firstRow)[0]];
        }
        return null;
      } else {
        result = await request.query(cmdText);
        // Return first column of first row
        if (result.recordset && result.recordset.length > 0) {
          const firstRow = result.recordset[0];
          return firstRow[Object.keys(firstRow)[0]];
        }
        return null;
      }
    } catch (ex) {
      throw ex;
    }
  }

   //Argha - Matching SqlHelper.GetDataTable from .NET project
  async getDataTable(
    cmdText: string,
    cmdType: 'text' | 'storedProcedure',
    params: sql.IProcedureInput<any>[] = null,
    connStr: ConnectionString = ConnectionString.db,
  ): Promise<any[]> {
    let pool: sql.ConnectionPool = null;

    try {
      pool = await DatabaseConfig.getPool(connStr, this.configService);
      const request = pool.request();

      // Set command timeout to 240 seconds (4 min) matching .NET
      request.timeout = 240000;

      // Add parameters if provided
      if (params) {
        params.forEach((param) => {
          request.input(param.name, param.type, param.value);
        });
      }

      let result: any;

      if (cmdType === 'storedProcedure') {
        result = await request.execute(cmdText);
        return result.recordset || [];
      } else {
        result = await request.query(cmdText);
        return result.recordset || [];
      }
    } catch (ex) {
      throw ex;
    }
  }
}