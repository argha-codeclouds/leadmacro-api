import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
  }));

  // Set global prefix matching .NET structure
  app.setGlobalPrefix('');

  const port = process.env.PORT || 3500;
  await app.listen(port);
  
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Test AddPet: http://localhost:${port}/esa/helper.ashx?method=AddPet&key=C1uWdIf5Na6f54WJ&pettype=Dog&petname=TestPet&petbreed=TestBreed&petweight=10lbs&patientid=1`);
}
bootstrap();