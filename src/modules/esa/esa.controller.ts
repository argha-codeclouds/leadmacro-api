import { Controller, Get, Post, Query, Body, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { EsaService } from './esa.service';
import { ApiKeyGuard } from '../../guards/api-key.guard';
import { XmlHelper } from '../../helpers/xml.helper';

@Controller('esa')
export class EsaController {
  constructor(private readonly esaService: EsaService) {}

  //Argha - Matching helper.ashx - accepts both GET and POST
  @Get('helper.ashx')
  @Post('helper.ashx')
  @UseGuards(ApiKeyGuard)
  async processRequest(
    @Query() query: any,
    @Body() body: any,
    @Res() res: Response,
  ) {
    let xml: string;
    let method: string = '';
    
    //Argha - Extract parameters from either query string or form body (.NET logic)
    const params = Object.keys(query).length > 0 ? query : body;

    const key = params.key || '';
    method = params.method || '';
    const leadID = params.leadid ? parseInt(params.leadid) : 0;
    const esaLeadID = params.patientid ? parseInt(params.patientid) : -1;
    const petType = params.pettype || '';
    const petName = params.petname || '';
    const petBreed = params.petbreed || params.breed || '';
    const petWeight = params.petweight || '';

    //Argha - Route based on method (matching Select Case in helper.ashx)
    try {
      switch (method) {
        case 'AddPet':
          const esaPetID = await this.esaService.addPet(
            leadID,
            petType,
            petBreed,
            petName,
            petWeight,
            esaLeadID,
          );
          xml = `<result><petid>${esaPetID}</petid><msg>Success</msg></result>`;
          break;

        default:
          xml = '<result><msg>Method not found</msg></result>';
          break;
      }
    } catch (error) {
      xml = `<result><msg>Error: ${error.message}</msg></result>`;
    }

    // Return XML response
    res.set('Content-Type', 'text/xml');
    res.send(xml);
  }
}