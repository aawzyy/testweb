import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AttendanceModule } from './attendance/attendance.module';
import { User } from './users/user.entity';
import { Attendance } from './attendance/entities/attendance.entity';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { LogConsumer } from './log.consumer';
import { NotificationGateway } from './notification.gateway';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root', // Sesuaikan user db kamu
      password: '', // Sesuaikan password db kamu
      database: 'db_employee',
      entities: [User, Attendance],
      synchronize: true, // Auto create table (Hanya untuk dev)
    }),
    UsersModule,
    AuthModule,
    AttendanceModule,
    ServeStaticModule.forRoot({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE', // Nama token injeksi
        transport: Transport.RMQ,
        options: {
          // GANTI URL INI DENGAN URL RABBITMQ KAMU
          // Kalau local: 'amqp://guest:guest@localhost:5672'
          // Kalau CloudAMQP: 'amqps://xyz:pass@lemur.rmq.cloudamqp.com/...'
          urls: [
            'amqps://ujmymyox:LjWqyjbTDUMLpcJnGBaKPpsTPV0wAgjV@armadillo.rmq.cloudamqp.com/ujmymyox',
          ],
          queue: 'employee_queue',
          queueOptions: {
            durable: false,
          },
        },
      },
    ]),
  ],
  controllers: [LogConsumer],
  providers: [NotificationGateway],
})
export class AppModule {}
