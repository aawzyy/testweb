import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { DataSource } from 'typeorm';
import { NotificationGateway } from './notification.gateway';

@Controller()
export class LogConsumer {
  constructor(
    private dataSource: DataSource, // Untuk akses database log
    private notifGateway: NotificationGateway, // Untuk kirim notif ke admin
  ) {}

  // Dengarkan event 'user_updated' dari RabbitMQ
  @EventPattern('user_updated')
  async handleUserUpdate(@Payload() data: any) {
    console.log('⚡ RABBITMQ MENERIMA PESAN:', data);

    // 1. SIMPAN KE DATABASE LOGS (db_logs)
    // Kita gunakan QueryRunner agar bisa insert ke database yang berbeda (db_logs)
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      // Pastikan database db_logs dan tabel logs sudah dibuat di MySQL sebelumnya!
      await queryRunner.query(
        `INSERT INTO db_logs.logs (event_type, message) VALUES (?, ?)`,
        // eslint-disable-next-line prettier/prettier, @typescript-eslint/no-unsafe-member-access
        ['UPDATE_PROFIL', `User ID ${data.userId} (${data.name}) update profil.`],
      );
      console.log('✅ Log tersimpan di db_logs');
    } catch (err) {
      console.error('Gagal simpan log (Cek apakah db_logs ada?):', err);
    } finally {
      await queryRunner.release();
    }

    // 2. KIRIM NOTIFIKASI REALTIME KE ADMIN
    this.notifGateway.sendNotification(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      `User ${data.name} baru saja memperbarui profilnya!`,
    );
  }
}
