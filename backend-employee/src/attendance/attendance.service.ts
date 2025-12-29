import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Attendance } from './entities/attendance.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepo: Repository<Attendance>,
  ) {}

  // Helper untuk mendapatkan tanggal hari ini (YYYY-MM-DD)
  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  // Helper untuk mendapatkan jam sekarang (HH:mm:ss)
  private getCurrentTime(): string {
    return new Date().toTimeString().split(' ')[0];
  }

  // LOGIC 1: ABSEN MASUK
  async clockIn(userId: number) {
    const today = this.getTodayDate();

    // Cek apakah sudah absen hari ini?
    const existing = await this.attendanceRepo.findOne({
      where: { userId, date: today },
    });

    if (existing) {
      throw new BadRequestException('Anda sudah absen masuk hari ini.');
    }

    // Buat data baru
    const attendance = this.attendanceRepo.create({
      userId,
      date: today,
      time_in: this.getCurrentTime(),
      status: 'Masuk',
    });

    return this.attendanceRepo.save(attendance);
  }

  // LOGIC 2: ABSEN PULANG
  async clockOut(userId: number) {
    const today = this.getTodayDate();

    // Cari data absen hari ini
    const attendance = await this.attendanceRepo.findOne({
      where: { userId, date: today },
    });

    if (!attendance) {
      throw new BadRequestException('Anda belum absen masuk hari ini!');
    }

    if (attendance.time_out) {
      throw new BadRequestException('Anda sudah absen pulang hari ini.');
    }

    // Update jam pulang
    attendance.time_out = this.getCurrentTime();
    attendance.status = 'Pulang';

    return this.attendanceRepo.save(attendance);
  }

  // LOGIC 3: LIHAT STATUS HARI INI (Untuk Frontend)
  async getTodayStatus(userId: number) {
    const today = this.getTodayDate();
    return this.attendanceRepo.findOne({
      where: { userId, date: today },
    });
  }

  // LOGIC 4: LIHAT HISTORY (Dengan Filter)
  async getHistory(userId: number, startDate: string, endDate: string) {
    // Jika user tidak kirim tanggal, pakai default (Awal bulan s/d Hari ini)
    if (!startDate || !endDate) {
      const now = new Date();
      // Tanggal 1 bulan ini
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split('T')[0];
      // Hari ini
      endDate = now.toISOString().split('T')[0];
    }

    return this.attendanceRepo.find({
      where: {
        userId,
        date: Between(startDate, endDate), // Fitur TypeORM untuk range tanggal
      },
      order: { date: 'DESC' },
    });
  }

  async findAllLog() {
    // Kita join dengan tabel user biar kelihatan namanya siapa
    // Karena kita pakai raw query simple di TypeORM (atau query builder)
    // Untuk simpelnya di tes ini, kita ambil data absen saja,
    // idealnya pakai 'relations' tapi perlu setup Entity Relation.
    // Kita pakai cara cepat:
    return this.attendanceRepo.find({
      order: { date: 'DESC', time_in: 'DESC' },
    });
  }
}
