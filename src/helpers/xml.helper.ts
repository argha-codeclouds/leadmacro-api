export class XmlHelper {
  // Helper to build XML responses matching .NET String.Format patterns
  static buildXmlResponse(data: any): string {
    let xml = '<?xml version="1.0" encoding="utf-8"?>\n';
    xml += this.objectToXml('result', data);
    return xml;
  }

  private static objectToXml(rootName: string, obj: any): string {
    let xml = `<${rootName}>`;

    if (typeof obj === 'object' && !Array.isArray(obj)) {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          
          if (Array.isArray(value)) {
            value.forEach(item => {
              xml += this.objectToXml(key, item);
            });
          } else if (typeof value === 'object' && value !== null) {
            xml += this.objectToXml(key, value);
          } else {
            xml += `<${key}>${this.escapeXml(value)}</${key}>`;
          }
        }
      }
    } else {
      xml += this.escapeXml(obj);
    }

    xml += `</${rootName}>`;
    return xml;
  }

  private static escapeXml(value: any): string {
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