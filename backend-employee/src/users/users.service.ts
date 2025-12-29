/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { ClientProxy } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    // Jika nanti error RabbitMQ, baris @Inject ini bisa di-comment dulu
    @Inject('RABBITMQ_SERVICE') private client: ClientProxy,
  ) {}

  // PERBAIKAN 1: Return type jadi 'User | null' (bukan undefined)
  async findOne(email: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { email } });
  }

  // PERBAIKAN 2: Return type juga 'User | null'
  async findById(id: number): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }

  // Logic Update
  async updateProfile(id: number, data: Partial<User>) {
    if (!data) data = {};
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    if (data.name) user.name = data.name; // Admin mungkin mau ganti nama
    if (data.email) user.email = data.email;
    if (data.phone) user.phone = data.phone;
    if (data.position) user.position = data.position;
    if (data.role) user.role = data.role; // Admin mau ganti role
    if (data.photo_url) user.photo_url = data.photo_url;

    // KHUSUS PASSWORD: Jika diisi, harus di-hash dulu
    if (data.password && data.password.trim() !== '') {
      const salt = await bcrypt.genSalt();
      user.password = await bcrypt.hash(data.password, salt);
    }

    await this.usersRepo.save(user);

    // Kirim notifikasi RabbitMQ (Hanya jika update dilakukan user sendiri/bukan bulk admin)
    // Biar aman, kita wrap try-catch
    try {
      this.client.emit('user_updated', {
        userId: id,
        name: user.name,
        action: 'Update Data',
        timestamp: new Date(),
      });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-empty
    } catch (e) {}

    return user;
  }

  // 1. ADMIN: Lihat Semua User
  async findAll(): Promise<User[]> {
    return this.usersRepo.find();
  }

  // 2. ADMIN: Tambah User Baru
  async create(data: Partial<User>): Promise<User> {
    // VALIDASI: Password wajib ada saat buat user baru
    if (!data.password) {
      throw new BadRequestException('Password wajib diisi untuk user baru');
    }

    // Sekarang TypeScript tahu data.password PASTI string (bukan undefined)
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(data.password, salt);

    // Kita buat object manual agar tipenya aman
    const newUser = this.usersRepo.create({
      name: data.name,
      email: data.email,
      password: hash, // Masukkan hash yang sudah jadi string
      role: data.role || 'employee',
      phone: data.phone,
      photo_url: data.photo_url,
    });

    return this.usersRepo.save(newUser);
  }
}
