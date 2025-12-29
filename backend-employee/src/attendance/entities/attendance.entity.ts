import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number; // ID Karyawan

  @Column({ type: 'date' })
  date: string; // Format: 2025-12-28 (Untuk membedakan hari)

  @Column({ type: 'time' })
  time_in: string; // Jam Masuk

  @Column({ type: 'time', nullable: true })
  time_out: string; // Jam Pulang (Boleh kosong dulu)

  @Column({ default: 'Hadir' })
  status: string;
}
