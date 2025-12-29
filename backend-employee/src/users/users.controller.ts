import {
  Controller,
  Put,
  Body,
  UseGuards,
  Request,
  Get,
  Post,
  ForbiddenException,
  UseInterceptors,
  UploadedFile,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express'; // Import wajib untuk upload
import { diskStorage } from 'multer'; // Import logic penyimpanan file
import { extname } from 'path'; // Import untuk ambil ekstensi file (.jpg/.png)
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ==================================================
  // 1. ENDPOINT UPDATE PROFILE (User Biasa)
  // ==================================================
  @UseGuards(AuthGuard)
  @Put('profile')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads', // Pastikan folder ini ada di root project
        filename: (req, file, cb) => {
          // Generate nama file unik (random string + ekstensi asli)
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async updateProfile(
    @Request() req,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userId = req.user.sub;

    // PERBAIKAN: Inisialisasi object updateData agar tidak undefined
    // Kita gunakan { ...body } agar jika body undefined, dia jadi object kosong {}
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const updateData: any = { ...body };

    // Jika ada file yang diupload, buat URL-nya dan masukkan ke updateData
    if (file) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.photo_url = `http://localhost:3000/uploads/${file.filename}`;
    }

    // Debugging: Cek di terminal (Opsional, bisa dihapus nanti)
    console.log('User ID:', userId);
    console.log('File:', file ? file.filename : 'Tidak ada file');
    console.log('Body Data:', updateData);

    return this.usersService.updateProfile(userId, updateData);
  }

  // ==================================================
  // 2. ENDPOINT LIHAT SEMUA USER (Khusus Admin)
  // ==================================================
  @UseGuards(AuthGuard)
  @Get()
  async findAll(@Request() req) {
    // Cek Role, tolak jika bukan admin
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Akses ditolak. Khusus Admin.');
    }

    return this.usersService.findAll();
  }

  // ==================================================
  // 3. ENDPOINT TAMBAH USER BARU (Khusus Admin)
  // ==================================================
  @UseGuards(AuthGuard)
  @Post()
  async create(@Request() req, @Body() body: any) {
    // Cek Role, tolak jika bukan admin
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Akses ditolak. Khusus Admin.');
    }

    return this.usersService.create(body);
  }

  @UseGuards(AuthGuard)
  @Put(':id') // PUT /users/5
  async adminUpdateUser(
    @Request() req,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    // Cek apakah yang request adalah ADMIN
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Hanya Admin yang boleh edit user lain.');
    }

    // Panggil service update yang sudah kita perbaiki tadi
    return this.usersService.updateProfile(+id, body);
  }
}
