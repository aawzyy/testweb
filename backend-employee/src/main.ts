import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.connectMicroservice<MicroserviceOptions>({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    transport: Transport.RMQ,
    options: {
      // PASTIKAN URL INI SAMA DENGAN DI APP.MODULE.TS
      urls: [
        'amqps://ujmymyox:LjWqyjbTDUMLpcJnGBaKPpsTPV0wAgjV@armadillo.rmq.cloudamqp.com/ujmymyox',
      ],
      queue: 'employee_queue',
      queueOptions: {
        durable: false,
      },
    },
  });
  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
  console.log('🚀 Server & Microservice is running...');
}
bootstrap();
