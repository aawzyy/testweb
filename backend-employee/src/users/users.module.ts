import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './user.entity';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),

    // PERBAIKAN DISINI:
    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE', // <--- HARUS SAMA dengan di UsersService
        transport: Transport.RMQ,
        options: {
          // URL DARI MAIN.TS KAMU
          urls: [
            'amqps://ujmymyox:LjWqyjbTDUMLpcJnGBaKPpsTPV0wAgjV@armadillo.rmq.cloudamqp.com/ujmymyox',
          ],
          queue: 'employee_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
