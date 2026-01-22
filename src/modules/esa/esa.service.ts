import { Injectable } from '@nestjs/common';
import { SqlHelper } from '../../helpers/sql.helper';
import { BaseHelper } from '../../helpers/base.helper';
import * as sql from 'mssql';

@Injectable()
export class EsaService {
  private readonly apiKey = 'C1uWdIf5Na6f54WJ';

  constructor(
    private sqlHelper: SqlHelper,
    private baseHelper: BaseHelper,
  ) {}

  //Argha - EsaHelper.AddPet matching .NET logic
  async addPet(
    leadID: number,
    type: string,
    breed: string,
    name: string,
    weight: string,
    esaLeadID: number = -1,
  ): Promise<number> {
    let id: number = -1;

    try {
      if (esaLeadID > 0) {
        // Path A: Use stpEsaPetAdd when EsaLeadID(patientid) is provided
        const params = [
          { name: 'EsaLeadID', type: sql.Int, value: esaLeadID },
          { name: 'PetType', type: sql.VarChar, value: type },
          { name: 'Breed', type: sql.VarChar, value: breed },
          { name: 'PetName', type: sql.VarChar, value: name },
          { name: 'PetWeight', type: sql.VarChar, value: weight },
        ];

        id = await this.sqlHelper.executeScalar(
          'stpEsaPetAdd',
          'storedProcedure',
          params,
        );
      } else {
        // Path B: Use stpEsaPetAdd2 when only LeadID is provided
        const params = [
          { name: 'LeadID', type: sql.Int, value: leadID },
          { name: 'PetType', type: sql.VarChar, value: type },
          { name: 'Breed', type: sql.VarChar, value: breed },
          { name: 'PetName', type: sql.VarChar, value: name },
          { name: 'PetWeight', type: sql.VarChar, value: weight },
        ];

        id = await this.sqlHelper.executeScalar(
          'stpEsaPetAdd2',
          'storedProcedure',
          params,
        );
      }
    } catch (ex) {
      await this.baseHelper.logError(
        'EsaHelper.AddPet',
        ex.message,
        ex.stack,
        leadID,
      );
    }

    // Log API call
    await this.logApi(leadID, 'AddPet', id.toString(), name);

    return id;
  }

  //Argha - Matching EsaHelper.LogApi method
  async logApi(
    leadID: number,
    method: string,
    request: string,
    response: string,
  ): Promise<void> {
    try {
      //Argha - remove single quotes and limit to 3000 chars matching .NET logic
      request = request.replace(/'/g, '');
      response = response.replace(/'/g, '');
      request = request.substring(0, 3000);
      response = response.substring(0, 3000);

      //Argha - Direct SQL insert matching the .NET code
      const sql = `insert tblApiLog (LeadID,Method,Request,Response) values (${leadID},'${method}','${request}','${response}')`;

      await this.sqlHelper.executeNonQuery(sql, 'text');
    } catch (ex) {
      await this.baseHelper.logError(
        'EsaHelper.LogApi',
        ex.message,
        ex.stack,
        leadID,
      );
    }
  }
}