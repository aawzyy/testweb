/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Controller,
  Post,
  Get,
  UseGuards,
  Request,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AuthGuard } from '../auth/auth.guard'; // Import Satpam

@UseGuards(AuthGuard) // Kunci semua pintu controller ini
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('in')
  clockIn(@Request() req) {
    return this.attendanceService.clockIn(req.user.sub);
  }

  @Post('out')
  clockOut(@Request() req) {
    return this.attendanceService.clockOut(req.user.sub);
  }

  @Get('today')
  checkToday(@Request() req) {
    return this.attendanceService.getTodayStatus(req.user.sub);
  }

  @Get('history')
  getHistory(
    @Request() req,
    @Query('from') from: string, // ?from=2025-01-01
    @Query('to') to: string, // &to=2025-01-31
  ) {
    return this.attendanceService.getHistory(req.user.sub, from, to);
  }

  @Get('all') // GET /attendance/all
  getAll(@Request() req) {
    if (req.user.role !== 'admin') throw new ForbiddenException('Khusus Admin');
    return this.attendanceService.findAllLog();
  }
}
