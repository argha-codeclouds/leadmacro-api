import { Injectable } from '@nestjs/common';
import { SqlHelper } from './sql.helper';
import * as sql from 'mssql';

@Injectable()
export class BaseHelper {
  constructor(private sqlHelper: SqlHelper) {}

  // Matching BaseHelper.LogError
  async logError(
    source: string,
    message: string,
    stackTrace: string,
    leadID: number = -1,
  ): Promise<void> {
    try {
      const params = [
        { name: 'Source', type: sql.VarChar, value: source.replace('www.', '') },
        { name: 'Message', type: sql.VarChar, value: message },
        { name: 'StackTrace', type: sql.VarChar, value: stackTrace },
        { name: 'LeadID', type: sql.Int, value: leadID },
      ];

      await this.sqlHelper.executeNonQuery(
        'stpLogError',
        'storedProcedure',
        params,
      );
    } catch (ex) {
      // Silently fail to avoid infinite loop
      console.error('Failed to log error:', ex);
    }
  }

  // Matching BaseHelper.GetXMLFromObject
  getXMLFromObject(obj: any): string {
    // Simple XML serialization for doctor object
    let xml = '<?xml version="1.0" encoding="utf-8"?>\n';
    xml += '<doctor>\n';
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        xml += `  <${key}>${this.escapeXml(obj[key])}</${key}>\n`;
      }
    }
    
    xml += '</doctor>';
    return xml;
  }

  private escapeXml(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}